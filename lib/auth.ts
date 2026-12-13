
import { cookies } from "next/headers";
import { validateSession } from "@/lib/session";

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const token = cookieStore.get("kh_session")?.value;

  if (!token) {
    return null;
  }

  const { user } = await validateSession(token);

  return user;
}
