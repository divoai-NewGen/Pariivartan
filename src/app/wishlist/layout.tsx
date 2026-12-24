import type { ReactNode } from "react";
import { requireShoppingCustomer } from "@/lib/require-shopping-customer";

export default async function ShoppingLayout({ children }: { children: ReactNode }) {
  await requireShoppingCustomer("wishlist", "/wishlist");
  return <>{children}</>;
}
