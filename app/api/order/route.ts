import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/request-origin";
import { computeUnitPrice, fetchCatalogProduct } from "@/lib/catalog-server";
import {
  ACTIVE_ORDER_STATUSES,
  computeOrderTotals,
  resolveInitialOrderState,
  serializeOrderRecord,
} from "@/lib/order-utils";
import { createOrderSchema, orderQuerySchema } from "@/validation/order";

class CartChangedError extends Error {}

export const runtime = "nodejs";

/* ------------------------------ GET ------------------------------ */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const parsed = orderQuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      filter: searchParams.get("filter") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid query parameters" },
        { status: 400 }
      );
    }

    const { limit, filter } = parsed.data;
    const statusWhere =
      filter === "active"
        ? { status: { in: [...ACTIVE_ORDER_STATUSES] } }
        : filter === "delivered"
          ? { status: "DELIVERED" as const }
          : filter === "cancelled"
            ? { status: "CANCELLED" as const }
            : {};

    const where = { userId: user.id, ...statusWhere };

    const [totalItems, totalAll, totalActive, totalDelivered, totalCancelled] =
      await Promise.all([
        prisma.order.count({ where }),
        prisma.order.count({ where: { userId: user.id } }),
        prisma.order.count({
          where: { userId: user.id, status: { in: [...ACTIVE_ORDER_STATUSES] } },
        }),
        prisma.order.count({
          where: { userId: user.id, status: "DELIVERED" },
        }),
        prisma.order.count({
          where: { userId: user.id, status: "CANCELLED" },
        }),
      ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(parsed.data.page, totalPages);

    const rows =
      totalItems === 0
        ? []
        : await prisma.order.findMany({
            where,
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * limit,
            take: limit,
            include: { items: true },
          });

    return NextResponse.json(
      {
        success: true,
        message: "Orders fetched successfully",
        data: rows.map(serializeOrderRecord),
        meta: {
          page,
          limit,
          filter,
          totalItems,
          totalPages,
          counts: {
            all: totalAll,
            active: totalActive,
            delivered: totalDelivered,
            cancelled: totalCancelled,
          },
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET order error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/* ------------------------------ POST ----------------------------- */
export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { success: false, message: "Forbidden origin" },
        { status: 403 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message: firstIssue?.message || "Please check your shipping details",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      select: { id: true, productId: true, quantity: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { success: false, message: "Your shopping bag is empty" },
        { status: 400 }
      );
    }

    const uniqueIds = [...new Set(cartItems.map((item) => item.productId))];
    const settled = await Promise.allSettled(
      uniqueIds.map(async (id) => [id, await fetchCatalogProduct(id)] as const)
    );
    const productMap = new Map<number, Awaited<ReturnType<typeof fetchCatalogProduct>>>();
    const failedIds = new Set<number>();
    settled.forEach((result, index) => {
      if (result.status === "fulfilled") {
        const [id, product] = result.value;
        productMap.set(id, product);
      } else {
        failedIds.add(uniqueIds[index]);
      }
    });

    const orderItemsData: Array<{
      productId: number;
      productName: string;
      productThumbnail: string | null;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }> = [];

    for (const cartItem of cartItems) {
      if (failedIds.has(cartItem.productId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Unable to verify product pricing right now. Please try again.",
          },
          { status: 503 }
        );
      }
      const product = productMap.get(cartItem.productId);
      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: "One or more products in your bag are no longer available.",
          },
          { status: 409 }
        );
      }
      const quantity = Math.max(1, Math.min(99, Math.floor(cartItem.quantity)));
      const unitPrice = computeUnitPrice(product.price, product.discountPercentage);
      const subtotal = Math.round(unitPrice * quantity * 100) / 100;

      orderItemsData.push({
        productId: product.id,
        productName: product.title,
        productThumbnail: product.thumbnail || null,
        quantity,
        unitPrice,
        subtotal,
      });
    }

    const totals = computeOrderTotals(orderItemsData);
    const initialState = resolveInitialOrderState(parsed.data.paymentMethod);

    const createdOrder = await prisma.$transaction(async (tx) => {
      // Claim the cart first, so only one request can turn it into an order.
      const claimed = await tx.cartItem.deleteMany({
        where: {
          userId: user.id,
          OR: cartItems.map(({ id, quantity }) => ({ id, quantity })),
        },
      });

      if (claimed.count !== cartItems.length) {
        throw new CartChangedError();
      }

      const order = await tx.order.create({
        data: {
          userId: user.id,
          totalPrice: totals.totalPrice,
          status: initialState.status,
          paymentStatus: initialState.paymentStatus,
          paymentMethod: parsed.data.paymentMethod,
          shippingName: parsed.data.shippingName,
          shippingPhone: parsed.data.shippingPhone,
          shippingAddress: parsed.data.shippingAddress,
          shippingCity: parsed.data.shippingCity,
          shippingState: parsed.data.shippingState,
          shippingPincode: parsed.data.shippingPincode,
          shippingCountry: parsed.data.shippingCountry,
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      if (parsed.data.saveAddress) {
        const existingAddresses = await tx.address.findMany({
          where: { userId: user.id },
        });
        const duplicate = existingAddresses.some(
          (addr) =>
            addr.address.trim().toLowerCase() === parsed.data.shippingAddress.toLowerCase() &&
            addr.city.trim().toLowerCase() === parsed.data.shippingCity.toLowerCase() &&
            (addr.postalCode ?? "").trim().toLowerCase() ===
              parsed.data.shippingPincode.toLowerCase()
        );
        if (!duplicate) {
          await tx.address.create({
            data: {
              userId: user.id,
              address: parsed.data.shippingAddress,
              city: parsed.data.shippingCity,
              state: parsed.data.shippingState,
              postalCode: parsed.data.shippingPincode,
              country: parsed.data.shippingCountry,
              isDefault: existingAddresses.length === 0,
            },
          });
        }
      }

      return order;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        data: serializeOrderRecord(createdOrder),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof CartChangedError) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your bag changed or the order was already placed. Please check your orders.",
        },
        { status: 409 }
      );
    }
    console.error("POST order error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}