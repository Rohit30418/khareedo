import { getCurrentUser } from "@/lib/auth";
import Header from "./header";

type HeaderUser = Awaited<ReturnType<typeof getCurrentUser>>;

export default async function HeaderWrapper({ userInfo }: { userInfo?: HeaderUser }) {
  const user = userInfo !== undefined ? userInfo : await getCurrentUser();

  return <Header userInfo={user} />;
}