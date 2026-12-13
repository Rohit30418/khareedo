import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export default async function ProfilePage() {
  const currUser = await getCurrentUser();
  
  const user=await prisma.user.findUnique({
    where:{
        id:currUser?.id,
  },select:{
    id: true,
    name: true,
    email: true,
    phone: true,
    gender: true,
    createdAt: true,
    addresses: true,
}})

  if (!user) {
    redirect("/login?callbackUrl=%2Fprofile");
  }

  return (
    <main>
      <h1>My Profile</h1>
      <p>{user.name}</p>
      <p>{user.email}</p>

      {
        user?.addresses.map((address) => (
  <div key={address.id}>
    <p>{address.address}</p>
    <p>{address.city}</p>
    <p>{address.state}</p>
    <p>{address.country}</p>
    <p>{address.postalCode}</p>
  </div>
))
      }
    </main>
  );
}