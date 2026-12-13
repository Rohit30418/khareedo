import { getCurrentUser } from "@/lib/auth";
import Header from "./header";

export default async function HeaderWrapper(){
const user= await getCurrentUser();

 return <Header userInfo={user}></Header>
}