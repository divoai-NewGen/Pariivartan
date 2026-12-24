import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getVerifiedCustomer } from "@/lib/supabase/customer";
import { shoppingAuthHref, type ShoppingReason } from "@/lib/shopping-auth";

export async function requireShoppingCustomer(reason: ShoppingReason, destination: string) {
  await connection();
  const customer = await getVerifiedCustomer();
  if (!customer) redirect(shoppingAuthHref(reason, destination));
  return customer;
}
