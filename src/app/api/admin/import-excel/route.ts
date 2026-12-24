import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ALL_CATEGORIES } from "@/data/catalog";
import { EXCEL_PRODUCTS } from "@/data/excel-catalog";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase admin database is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.",
      },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    publishImmediately?: boolean;
  };
  const isActive = Boolean(body.publishImmediately);

  // 1. Upsert all 6 core + 34 Excel categories
  const categoryRows = ALL_CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
    short_name: c.shortName,
    description: c.description,
    display_order: c.displayOrder,
    is_active: true,
  }));

  const { data: upsertedCategories, error: catError } = await supabase
    .from("categories")
    .upsert(categoryRows, { onConflict: "slug" })
    .select("id, slug");

  if (catError) {
    return NextResponse.json(
      { error: `Category import failed: ${catError.message}` },
      { status: 500 }
    );
  }

  const categoryIdBySlug = new Map(
    (upsertedCategories ?? []).map((c) => [c.slug, c.id])
  );

  // 2. Upsert all 167 individual Excel SKUs (price = MRP, qty = stock)
  const productRows = EXCEL_PRODUCTS.map((p) => ({
    item_code: p.itemCode ?? p.slug.toUpperCase(),
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    category_id: categoryIdBySlug.get(p.categorySlug) ?? null,
    fabric: p.fabric,
    occasions: p.occasions,
    price: p.price,
    original_price: p.originalPrice,
    badge: p.badge ?? null,
    saree_length: p.sareeLength,
    blouse_details: p.blouseDetails,
    color_name: p.colorName,
    color_hex: p.colorHex,
    care_instructions: p.careInstructions,
    stock: p.stock,
    is_featured: false,
    is_best_seller: false,
    is_new_arrival: false,
    is_active: isActive,
  }));

  const { error: prodError } = await supabase
    .from("products")
    .upsert(productRows, { onConflict: "slug" });

  if (prodError) {
    return NextResponse.json(
      { error: `Product import failed: ${prodError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    categoriesSynced: categoryRows.length,
    productsSynced: productRows.length,
    publishedLive: isActive,
  });
}
