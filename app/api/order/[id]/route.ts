import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/request-origin";
import { getCancelTransition, serializeOrderRecord } from "@/lib/order-utils";
import { orderActionSchema, orderIdSchema } from "@/validation/order";

export const runtime = "nodejs";

/* ------------------------------ GET ------------------------------ */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: rawId } = await context.params;
    const parsedId = orderIdSchema.safeParse(rawId);
    if (!parsedId.success) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: { id: parsedId.data, userId: user.id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Order fetched successfully",
        data: serializeOrderRecord(order),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET order detail error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/* ----------------------------- PATCH ----------------------------- */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id: rawId } = await context.params;
    const parsedId = orderIdSchema.safeParse(rawId);
    if (!parsedId.success) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsedBody = orderActionSchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, message: "Invalid order action" },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findFirst({
      where: { id: parsedId.data, userId: user.id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const transition = getCancelTransition(
      existing.status,
      existing.paymentStatus
    );

    if (!transition.allowed) {
      return NextResponse.json(
        { success: false, message: transition.reason },
        { status: 409 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        status: transition.status,
        paymentStatus: transition.paymentStatus,
      },
      include: { items: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order cancelled",
        data: serializeOrderRecord(updated),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PATCH order error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
