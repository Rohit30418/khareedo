import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/request-origin";
import type { Product } from "@/types/product";

export const runtime = "nodejs";

const addSingleSchema = z.object({
  productId: z.number().int().positive(),
});

const addBatchSchema = z.object({
  productIds: z.array(z.number().int().positive()).min(1).max(50),
});

const deleteSchema = z.union([
  z.object({ productId: z.number().int().positive() }),
  z.object({ clearAll: z.literal(true) }),
]);

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(50),
});

async function fetchProduct(productId: number): Promise<Product | null> {
  const res = await fetch(`https://dummyjson.com/products/${productId}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as Product | null;
  if (!data || typeof data.id !== "number") return null;
  return data;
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
        { success: false, message: "Invalid query parameters" },
        { status: 400 }
      );
    }

    const { limit } = parsed.data;
    const totalItems = await prisma.wishlistItem.count({
      where: { userId: user.id },
    });

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(parsed.data.page, totalPages);

    if (totalItems === 0) {
      return NextResponse.json(
        {
          success: true,
          message: "Wishlist is empty",
          data: [],
          meta: { page: 1, limit, totalItems: 0, totalPages: 1 },
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const rows = await prisma.wishlistItem.findMany({
      where: { userId: user.id },
      select: { id: true, productId: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    });

    const settled = await Promise.allSettled(
      rows.map(async (row) => {
        const product = await fetchProduct(row.productId);
        if (!product) return null;
        return {
          ...product,
          wishlistItemId: row.id,
          savedAt: row.createdAt,
        };
      })
    );

    const data = settled
      .filter(
        (result): result is PromiseFulfilledResult<(Product & { wishlistItemId: string; savedAt: Date }) | null> =>
          result.status === "fulfilled"
      )
      .map((result) => result.value)
      .filter((item): item is Product & { wishlistItemId: string; savedAt: Date } => item !== null);

    return NextResponse.json(
      {
        success: true,
        message: "Wishlist fetched successfully",
        data,
        meta: { page, limit, totalItems, totalPages },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET wishlist error:", error);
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

    const batchParsed = addBatchSchema.safeParse(body);
    if (batchParsed.success) {
      const uniqueIds = [...new Set(batchParsed.data.productIds)];
      const upserted = await Promise.all(
        uniqueIds.map((productId) =>
          prisma.wishlistItem.upsert({
            where: { userId_productId: { userId: user.id, productId } },
            create: { userId: user.id, productId },
            update: {},
          })
        )
      );

      return NextResponse.json(
        {
          success: true,
          message: "Wishlist synced",
          count: upserted.length,
        },
        { status: 200 }
      );
    }

    const singleParsed = addSingleSchema.safeParse(body);
    if (!singleParsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const { productId } = singleParsed.data;
    const product = await fetchProduct(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });

    const wishlistItem = await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      create: { userId: user.id, productId },
      update: {},
    });

    return NextResponse.json(
      {
        success: true,
        message: existing ? "Already in your wishlist" : "Product added to wishlist",
        saved: true,
        wishlistItem,
        data: {
          ...product,
          wishlistItemId: wishlistItem.id,
          savedAt: wishlistItem.createdAt,
        },
      },
      { status: existing ? 200 : 201 }
    );
  } catch (error) {
    console.error("POST wishlist error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/* ----------------------------- DELETE ---------------------------- */
export async function DELETE(request: Request) {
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
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid request payload" },
        { status: 400 }
      );
    }

    if ("clearAll" in parsed.data) {
      await prisma.wishlistItem.deleteMany({
        where: { userId: user.id },
      });
      return NextResponse.json({
        success: true,
        message: "Wishlist cleared",
        saved: false,
      });
    }

    const { productId } = parsed.data;
    const result = await prisma.wishlistItem.deleteMany({
      where: { userId: user.id, productId },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Item not found in wishlist" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Removed from wishlist",
      saved: false,
    });
  } catch (error) {
    console.error("DELETE wishlist error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
