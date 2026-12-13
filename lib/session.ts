import { randomBytes, createHash } from "node:crypto";
import { prisma } from "./prisma";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");

  const tokenHash = hashToken(token);

  const expirationTime = new Date(
    Date.now() + SESSION_DURATION
  );

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expirationTime
    }
  });

  return {
    token,
    expirationTime
  };
}



export async function validateSession(token: string) {
  const tokenHash = hashToken(token);
  const session = await prisma.session.findUnique({
    where: {
      tokenHash,
    },
    select: {
      id: true,
      expirationTime: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!session) {
    return { session: null, user: null };
  }

  // Check whether session has expired
  if (session.expirationTime <= new Date()) {
    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });

    return { session: null, user: null };
  }

  return {
    session: {
      id: session.id,
      expirationTime: session.expirationTime,
    },
    user: session.user,
  };
}
