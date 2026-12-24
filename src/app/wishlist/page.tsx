import { WishlistClient } from "@/components/catalog/WishlistClient";
import { getProducts } from "@/lib/catalog";

export default async function WishlistPage() {
  const { products } = await getProducts({ pageSize: 500 });
  return <WishlistClient products={products} />;
}
