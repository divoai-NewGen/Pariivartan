import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient, getIntegrationDiagnostics } from "@/lib/supabase/admin";
import { ALL_CATEGORIES, PRODUCTS } from "@/data/catalog";
import type { AdminAnalyticsPayload, RevenueSeriesPoint } from "@/types";

function toFiniteNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const istDateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const istLabelFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
});

function buildSevenDayBuckets(): Map<string, RevenueSeriesPoint> {
  const daysMap = new Map<string, RevenueSeriesPoint>();
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = istDateKeyFormatter.format(d);
    const label = istLabelFormatter.format(d);
    daysMap.set(key, { date: key, label, revenue: 0, orders: 0 });
  }
  return daysMap;
}

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session.authorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const diagnostics = getIntegrationDiagnostics();
    const supabase = createSupabaseAdminClient();

    if (!supabase) {
      const categoryBreakdown = ALL_CATEGORIES.map((cat) => {
        const catProducts = PRODUCTS.filter((p) => p.categorySlug === cat.slug);
        return {
          name: cat.name,
          slug: cat.slug,
          productCount: catProducts.length,
          stockUnits: catProducts.reduce((s, p) => s + toFiniteNumber(p.stock), 0),
        };
      });

      const lowStockProducts = PRODUCTS.filter((p) => toFiniteNumber(p.stock) <= 7)
        .sort((a, b) => toFiniteNumber(a.stock) - toFiniteNumber(b.stock))
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          stock: toFiniteNumber(p.stock),
          price: toFiniteNumber(p.price),
          categoryName: p.categoryName || "Uncategorized",
        }));

      const previewPayload: AdminAnalyticsPayload = {
        databaseConnected: false,
        diagnostics,
        kpis: {
          totalRevenue: 0,
          totalOrders: 0,
          averageOrderValue: 0,
          pendingOrders: 0,
          totalProducts: PRODUCTS.length,
          lowStockCount: lowStockProducts.length,
          subscriberCount: 0,
          customerCount: 0,
        },
        revenueSeries: [],
        categoryBreakdown,
        lowStockProducts,
        recentOrders: [],
      };

      return NextResponse.json(previewPayload);
    }

    const [
      ordersRes,
      productsRes,
      categoriesRes,
      subscribersRes,
      profilesRes,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_number, customer_email, total_amount, order_status, payment_status, payment_method, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("products")
        .select("id, slug, name, stock, price, is_active, category_id"),
      supabase
        .from("categories")
        .select("id, name, slug")
        .order("display_order", { ascending: true }),
      supabase
        .from("newsletter_subscribers")
        .select("id", { count: "exact", head: true }),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
    ]);

    const queryErrors = [
      ordersRes.error && `orders: ${ordersRes.error.message}`,
      productsRes.error && `products: ${productsRes.error.message}`,
      categoriesRes.error && `categories: ${categoriesRes.error.message}`,
      subscribersRes.error &&
        `newsletter_subscribers: ${subscribersRes.error.message}`,
      profilesRes.error && `profiles: ${profilesRes.error.message}`,
    ].filter(Boolean);

    if (queryErrors.length > 0) {
      console.error("Admin analytics query failed:", queryErrors);
      return NextResponse.json(
        {
          error: `Unable to query store analytics (${queryErrors[0]}).`,
        },
        { status: 500 }
      );
    }

    const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
    const products = Array.isArray(productsRes.data) ? productsRes.data : [];
    const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];

    const nonCancelledOrders = orders.filter((o) => o.order_status !== "cancelled");
    const totalRevenue = nonCancelledOrders.reduce(
      (sum, o) => sum + toFiniteNumber(o.total_amount),
      0
    );
    const totalOrders = orders.length;
    const averageOrderValue =
      nonCancelledOrders.length > 0
        ? Math.round(totalRevenue / nonCancelledOrders.length)
        : 0;
    const pendingOrders = orders.filter(
      (o) =>
        o.order_status === "pending_payment" ||
        o.order_status === "confirmed" ||
        o.order_status === "weaving_qc"
    ).length;

    const daysMap = buildSevenDayBuckets();
    for (const ord of nonCancelledOrders) {
      if (!ord.created_at) continue;
      const parsedDate = new Date(ord.created_at);
      if (Number.isNaN(parsedDate.getTime())) continue;

      const key = istDateKeyFormatter.format(parsedDate);
      const bucket = daysMap.get(key);
      if (bucket) {
        bucket.revenue += toFiniteNumber(ord.total_amount);
        bucket.orders += 1;
      }
    }

    const categoryIds = new Set(categories.map((c) => c.id));
    const categoryBreakdown = categories.map((cat) => {
      const catProducts = products.filter((p) => p.category_id === cat.id);
      return {
        name: cat.name,
        slug: cat.slug,
        productCount: catProducts.length,
        stockUnits: catProducts.reduce((s, p) => s + toFiniteNumber(p.stock), 0),
      };
    });

    const uncategorizedProducts = products.filter(
      (p) => !p.category_id || !categoryIds.has(p.category_id)
    );
    if (uncategorizedProducts.length > 0) {
      categoryBreakdown.push({
        name: "Uncategorized",
        slug: "uncategorized",
        productCount: uncategorizedProducts.length,
        stockUnits: uncategorizedProducts.reduce(
          (s, p) => s + toFiniteNumber(p.stock),
          0
        ),
      });
    }

    const catLookup = new Map(categories.map((c) => [c.id, c.name]));
    const lowStockProducts = products
      .filter((p) => toFiniteNumber(p.stock) <= 7)
      .sort((a, b) => toFiniteNumber(a.stock) - toFiniteNumber(b.stock))
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        stock: toFiniteNumber(p.stock),
        price: toFiniteNumber(p.price),
        categoryName:
          (p.category_id && catLookup.get(p.category_id)) || "Uncategorized",
      }));

    const recentOrders = orders.slice(0, 6).map((ord) => ({
      id: ord.id,
      order_number: ord.order_number || "",
      customer_email: ord.customer_email || "",
      total_amount: toFiniteNumber(ord.total_amount),
      order_status: ord.order_status || "pending_payment",
      payment_status: ord.payment_status || "pending",
      created_at: ord.created_at || "",
    }));

    const payload: AdminAnalyticsPayload = {
      databaseConnected: true,
      diagnostics,
      kpis: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        pendingOrders,
        totalProducts: products.length,
        lowStockCount: lowStockProducts.length,
        subscriberCount: toFiniteNumber(subscribersRes.count),
        customerCount: toFiniteNumber(profilesRes.count),
      },
      revenueSeries: Array.from(daysMap.values()),
      categoryBreakdown,
      lowStockProducts,
      recentOrders,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Admin analytics unexpected error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unexpected error while loading admin analytics.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
