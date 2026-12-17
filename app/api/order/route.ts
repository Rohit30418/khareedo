import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import z from "zod";
export const runtime="nodejs"

const orderSchema=z.object({
 
})

export async function POST(request:Request) {
 try {
   const user=await getCurrentUser(); 
   if (!user) {
    return NextResponse.json({
    success:false,
    message:"unauthorized"
    },{
        status:401
    })
   }


   const res=await request.json().catch(()=>null);

 } catch (error) {
    
 }
}