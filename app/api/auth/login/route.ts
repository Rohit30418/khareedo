
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { LoginSchema } from "@/validation/auth";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/session";
import { isHttpsRequest } from "@/lib/request-origin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // 1. Parse request body
    const body = await request.json().catch(() => null);

    // 2. Validate credentials
    const result = LoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          error: result.error.issues,
        },
        { status: 400 }
      );
    }

    // 3. Extract credentials
    const { email, password } = result.data;

    // 4. Find user in database
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
      },
    });

    // 5. Check whether user exists
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // 6. Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // 7. Create session in PostgreSQL
    const { token, expirationTime } =
      await createSession(user.id);

    // 8. Prepare successful response
    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );

    // 9. Set HttpOnly authentication cookie
    const isHttps = isHttpsRequest(request);
    response.cookies.set("kh_session", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? "none" : "lax",
      expires: expirationTime,
      path: "/",
    });

    // Prevent caching of authentication response
    response.headers.set("Cache-Control", "no-store");

    // 10. Return response with cookie
    return response;

  } catch (error) {
    console.error("Login failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
