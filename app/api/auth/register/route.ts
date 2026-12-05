
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/validation/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // Step 1: Read request body
    const body = await request.json().catch(() => null);

    // Step 2: Validate data
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues
        },
        { status: 400 }
      );
    }

    // Step 3: Extract validated data
    const {
      name,
      email,
      password,
      phone,
      gender,
      address,
      city,
      country,
      consent
    } = result.data;

    // Step 4: Check duplicate email
    const existingUser = await prisma.user.findUnique({
      where: {
        email
      },
      select: {
        id: true
      }
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered"
        },
        { status: 409 }
      );
    }

    // Step 5: Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Step 6: Create user and optional address
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,

        phone: phone || null,
        gender: gender || null,

        termsAcceptedAt: consent ? new Date() : null,

        ...(address && city && country
          ? {
              addresses: {
                create: {
                  address,
                  city,
                  country,
                  isDefault: true
                }
              }
            }
          : {})
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gender: true,
        role: true,
        termsAcceptedAt: true,
        createdAt: true,
        addresses: true
      }
    });

    // Step 7: Send response
    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        user
      },
      { status: 201 }
    );

  } catch (error) {

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered"
        },
        { status: 409 }
      );
    }

    console.error("Registration failed");

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error"
      },
      { status: 500 }
    );
  }
}
