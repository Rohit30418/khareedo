
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/session";
import { isHttpsRequest } from "@/lib/request-origin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kh_session")?.value;

    if (token) {
      const tokenHash = hashToken(token);

      await prisma.session.deleteMany({
        where: {
          tokenHash,
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });

    const isHttps = isHttpsRequest(request);
    response.cookies.set("kh_session", "", {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? "none" : "lax",
      expires: new Date(0),
      path: "/",
    });

    response.headers.set("Cache-Control", "no-store");

    return response;
  } catch (error) {
    console.error("Logout failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
