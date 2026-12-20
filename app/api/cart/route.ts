import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { computeCartQuantity } from "@/lib/cart-count";
import { isSameOriginRequest } from "@/lib/request-origin";

export const runtime = "nodejs";

const cartSchema = z.object({
  productId: z.number().int().positive(),
});

const addCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99).optional().default(1),
  mode: z.enum(["increment", "set"]).optional().default("increment"),
});

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(3),
});

const quantitySchema=z.object({
  productId:z.number().int().positive(),
  quantity:z.number().int().min(1).max(99)
})

// Single source of truth for pricing
const getPrice = (price: number, discount: number) =>
  Math.floor(
    Math.floor(Number(price || 0) * 85) * (1 - Number(discount || 0) / 100)
  );

async function fetchProduct(productId: number) {
  const res = await fetch(`https://dummyjson.com/products/${productId}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`Failed to fetch product ${productId}`);
  return res.json();
}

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
    const parsed = querySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid params" },
        { status: 400 }
      );
    }

    const { limit } = parsed.data;

    // Lightweight rows for the whole cart: needed for count + subtotal
    const allItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      select: { productId: true, quantity: true },
    });

    const totalItems = allItems.length;
    const totalQuantity = allItems.reduce(
  (total, item) => total + item.quantity,
  0
);
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(parsed.data.page, totalPages); // clamp

    if (totalItems === 0) {
      return NextResponse.json({
        success: true,
        message: "Cart is empty",
        data: [],
        meta: { page: 1, limit, totalQuantity: 0, totalItems: 0, totalPages: 1, subtotal: 0 },
      });
    }

    // Only this page's rows
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      select: { id: true, productId: true, quantity: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], // stable order
      skip: (page - 1) * limit,
      take: limit,
    });

    // Fetch each distinct product once, reuse for page rows and subtotal
    const uniqueIds = [...new Set(allItems.map((i) => i.productId))];
    const productEntries = await Promise.all(
      uniqueIds.map(async (id) => [id, await fetchProduct(id)] as const)
    );
    const productMap = new Map(productEntries);

    const data = cartItems.map((item) => {
      const product = productMap.get(item.productId);
      return {
        ...product,
        cartItemId: item.id,
        quantity: item.quantity,
        unitPrice: getPrice(product.price, product.discountPercentage),
      };
    });

    const subtotal = allItems.reduce((sum, i) => {
      const p = productMap.get(i.productId);
      return sum + getPrice(p.price, p.discountPercentage) * i.quantity;
    }, 0);

    return NextResponse.json({
      success: true,
      message: "Cart fetched successfully",
      data,
      meta: { page, limit,totalQuantity, totalItems, totalPages, subtotal },
    });
  } catch (error) {
    console.error("GET cart error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/* ----------------------------- DELETE ---------------------------- */
export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const validate = cartSchema.safeParse(body);
    if (!validate.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const { productId } = validate.data;

    // deleteMany doesn't throw if the row is already gone (double click)
    const result = await prisma.cartItem.deleteMany({
      where: { userId: user.id, productId },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Item deleted" });
  } catch (error) {
    console.error("DELETE cart error:", error);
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
    const validate = addCartSchema.safeParse(body);
    if (!validate.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID or quantity" },
        { status: 400 }
      );
    }

    const { productId, quantity, mode } = validate.data;

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });

    const nextQuantity = computeCartQuantity(
      existing?.quantity ?? 0,
      quantity,
      mode,
      99
    );

    const cartItem = await prisma.cartItem.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      create: { userId: user.id, productId, quantity: nextQuantity },
      update: { quantity: nextQuantity },
    });

    return NextResponse.json({
      success: true,
      message: mode === "set" && existing ? "Cart item updated" : "Product added to cart",
      cartItem,
    });
  } catch (error) {
    console.error("Cart API error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}


/* ------------------------------ PATCH ----------------------------- */

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 } // was 400
      );
    }

    const body = await request.json().catch(() => null);
    const validate = quantitySchema.safeParse(body);
    if (!validate.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID or quantity" },
        { status: 400 }
      );
    }

    const { productId, quantity } = validate.data;

    const result = await prisma.cartItem.updateMany({
      where: { userId: user.id, productId },
      data: { quantity },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true, // was false
      message: "Quantity updated",
    });
  } catch (error) {
    console.error("PATCH cart error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}