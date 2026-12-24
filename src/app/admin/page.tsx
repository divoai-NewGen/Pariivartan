"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Mail,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatINR } from "@/lib/utils";
import type { AdminAnalyticsPayload } from "@/types";

const DEFAULT_DIAGNOSTICS: AdminAnalyticsPayload["diagnostics"] = {
  cloudinaryConfigured: false,
  supabasePublicConfigured: false,
  supabaseAdminConfigured: false,
  razorpayConfigured: false,
  adminGateConfigured: false,
};

const DEFAULT_KPIS: AdminAnalyticsPayload["kpis"] = {
  totalRevenue: 0,
  totalOrders: 0,
  averageOrderValue: 0,
  pendingOrders: 0,
  totalProducts: 0,
  lowStockCount: 0,
  subscriberCount: 0,
  customerCount: 0,
};

function toSafeNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeAnalyticsPayload(raw: unknown): AdminAnalyticsPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.error === "string") {
    return null;
  }

  const rawDiagnostics =
    record.diagnostics && typeof record.diagnostics === "object"
      ? (record.diagnostics as Partial<AdminAnalyticsPayload["diagnostics"]>)
      : {};

  const rawKpis =
    record.kpis && typeof record.kpis === "object"
      ? (record.kpis as Partial<AdminAnalyticsPayload["kpis"]>)
      : {};

  const revenueSeries = Array.isArray(record.revenueSeries)
    ? record.revenueSeries.map((point) => {
        const p = (point && typeof point === "object" ? point : {}) as Record<
          string,
          unknown
        >;
        return {
          date: typeof p.date === "string" ? p.date : undefined,
          label: typeof p.label === "string" ? p.label : "",
          revenue: toSafeNumber(p.revenue),
          orders: toSafeNumber(p.orders),
        };
      })
    : [];

  const categoryBreakdown = Array.isArray(record.categoryBreakdown)
    ? record.categoryBreakdown.map((item) => {
        const c = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          name: typeof c.name === "string" ? c.name : "Uncategorized",
          slug: typeof c.slug === "string" ? c.slug : "uncategorized",
          productCount: toSafeNumber(c.productCount),
          stockUnits: toSafeNumber(c.stockUnits),
        };
      })
    : [];

  const lowStockProducts = Array.isArray(record.lowStockProducts)
    ? record.lowStockProducts.map((item) => {
        const p = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: typeof p.id === "string" ? p.id : "",
          slug: typeof p.slug === "string" ? p.slug : "",
          name: typeof p.name === "string" ? p.name : "Unnamed Saree",
          stock: toSafeNumber(p.stock),
          price: toSafeNumber(p.price),
          categoryName:
            typeof p.categoryName === "string" ? p.categoryName : "Uncategorized",
        };
      })
    : [];

  const recentOrders = Array.isArray(record.recentOrders)
    ? record.recentOrders.map((item) => {
        const o = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: typeof o.id === "string" ? o.id : "",
          order_number:
            typeof o.order_number === "string" ? o.order_number : "—",
          customer_email:
            typeof o.customer_email === "string" ? o.customer_email : "",
          total_amount: toSafeNumber(o.total_amount),
          order_status:
            typeof o.order_status === "string"
              ? o.order_status
              : "pending_payment",
          payment_status:
            typeof o.payment_status === "string" ? o.payment_status : "pending",
          created_at: typeof o.created_at === "string" ? o.created_at : "",
        };
      })
    : [];

  return {
    databaseConnected: Boolean(record.databaseConnected),
    diagnostics: {
      cloudinaryConfigured: Boolean(rawDiagnostics.cloudinaryConfigured),
      supabasePublicConfigured: Boolean(rawDiagnostics.supabasePublicConfigured),
      supabaseAdminConfigured: Boolean(rawDiagnostics.supabaseAdminConfigured),
      razorpayConfigured: Boolean(rawDiagnostics.razorpayConfigured),
      adminGateConfigured: Boolean(rawDiagnostics.adminGateConfigured),
    },
    kpis: {
      totalRevenue: toSafeNumber(rawKpis.totalRevenue),
      totalOrders: toSafeNumber(rawKpis.totalOrders),
      averageOrderValue: toSafeNumber(rawKpis.averageOrderValue),
      pendingOrders: toSafeNumber(rawKpis.pendingOrders),
      totalProducts: toSafeNumber(rawKpis.totalProducts),
      lowStockCount: toSafeNumber(rawKpis.lowStockCount),
      subscriberCount: toSafeNumber(rawKpis.subscriberCount),
      customerCount: toSafeNumber(rawKpis.customerCount),
    },
    revenueSeries,
    categoryBreakdown,
    lowStockProducts,
    recentOrders,
  };
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; status?: number } | null>(
    null
  );
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/admin/analytics", {
          cache: "no-store",
          signal: controller.signal,
        });
        const raw = await res.json().catch(() => null);

        if (controller.signal.aborted) return;

        if (!res.ok) {
          const apiMessage =
            raw &&
            typeof raw === "object" &&
            "error" in raw &&
            typeof raw.error === "string"
              ? raw.error
              : res.status === 401
                ? "Admin session is unauthorized or expired. Please sign in again."
                : `Unable to load dashboard analytics (HTTP ${res.status}).`;

          setData(null);
          setError({ message: apiMessage, status: res.status });
          return;
        }

        const normalized = normalizeAnalyticsPayload(raw);
        if (!normalized) {
          setData(null);
          setError({
            message: "Received an unexpected response format from analytics API.",
          });
          return;
        }

        setData(normalized);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setData(null);
        setError({
          message:
            err instanceof Error
              ? `Network error while loading analytics: ${err.message}`
              : "Network error while loading store analytics.",
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchAnalytics();
    return () => controller.abort();
  }, [reloadKey]);

  const revenueSeries = data?.revenueSeries ?? [];
  const categoryBreakdown = data?.categoryBreakdown ?? [];
  const lowStockProducts = data?.lowStockProducts ?? [];
  const recentOrders = data?.recentOrders ?? [];
  const diagnostics = data?.diagnostics ?? DEFAULT_DIAGNOSTICS;
  const kpis = data?.kpis ?? DEFAULT_KPIS;

  const maxRevenue = revenueSeries.reduce(
    (max, d) => Math.max(max, toSafeNumber(d.revenue)),
    1
  );
  const maxCategoryUnits = categoryBreakdown.reduce(
    (max, c) => Math.max(max, toSafeNumber(c.stockUnits)),
    1
  );
  const hasRevenueData = revenueSeries.some(
    (d) => toSafeNumber(d.revenue) > 0 || toSafeNumber(d.orders) > 0
  );

  return (
    <AdminShell
      title="Atelier Overview & Analytics"
      subtitle="Real-time saree catalog, revenue performance, and fulfillment console"
      actions={
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#500E14] hover:bg-[#3B090E] text-[#FFFBF0] text-xs sm:text-sm font-medium rounded-sm transition-colors"
        >
          <Plus className="w-4 h-4 text-[#CCA888]" />
          Add Saree
        </Link>
      }
    >
      {loading ? (
        <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm py-16 px-6 text-center text-sm text-[#240F07]/70 flex flex-col items-center gap-3">
          <RefreshCw className="w-5 h-5 text-[#500E14] animate-spin" />
          <span>Loading store analytics...</span>
        </div>
      ) : error || !data ? (
        <div className="bg-[#FFFBF0] border border-[#500E14]/35 rounded-sm p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#500E14]/10 text-[#500E14]">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-lg mx-auto">
            <h2 className="font-serif text-xl font-semibold text-[#240F07]">
              Unable to Load Atelier Analytics
            </h2>
            <p className="text-xs sm:text-sm text-[#240F07]/75">
              {error?.message || "Analytics data could not be retrieved."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#500E14] hover:bg-[#3B090E] text-[#FFFBF0] text-xs sm:text-sm font-medium rounded-sm transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-[#CCA888]" />
              Retry
            </button>
            {error?.status === 401 && (
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#CCA888] bg-[#FAEAD9] hover:bg-[#F2E0CC] text-[#240F07] text-xs sm:text-sm font-medium rounded-sm transition-colors"
              >
                Sign In to Admin
                <ArrowRight className="w-4 h-4 text-[#500E14]" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Integration Readiness Strip */}
          <div className="bg-[#FFFBF0] border border-[#CCA888]/55 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {[
                {
                  label: "Cloudinary Upload",
                  ok: diagnostics.cloudinaryConfigured,
                },
                {
                  label: "Supabase Admin DB",
                  ok: diagnostics.supabaseAdminConfigured,
                },
                {
                  label: "Razorpay Payments",
                  ok: diagnostics.razorpayConfigured,
                },
                {
                  label: "Admin Auth Gate",
                  ok: diagnostics.adminGateConfigured,
                },
              ].map((item) => (
                <span
                  key={item.label}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border ${
                    item.ok
                      ? "bg-[#3C6A36]/10 border-[#3C6A36]/30 text-[#3C6A36]"
                      : "bg-[#FAEAD9] border-[#CCA888]/60 text-[#A57554]"
                  }`}
                >
                  {item.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  {item.label}: {item.ok ? "Connected" : "Setup Needed"}
                </span>
              ))}
            </div>
            <Link
              href="/admin/settings"
              className="text-xs font-semibold text-[#500E14] hover:underline inline-flex items-center gap-1"
            >
              Configure Keys
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data.databaseConnected && (
            <div className="p-4 bg-[#FAEAD9] border border-[#CCA888] rounded-sm text-xs sm:text-sm text-[#240F07]">
              <strong>Catalog Preview Mode:</strong> Live orders, revenue, and subscriber metrics will populate once{" "}
              <code className="text-[#500E14]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="text-[#500E14]">SUPABASE_SERVICE_ROLE_KEY</code> are added to{" "}
              <code className="text-[#500E14]">.env.local</code>.
            </div>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-5">
              <div className="flex items-center justify-between text-[#A57554]">
                <span className="text-xs uppercase tracking-wider">Total Revenue</span>
                <IndianRupee className="w-4 h-4" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-[#240F07]">
                {formatINR(kpis.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-[#240F07]/65">
                Avg Order: {formatINR(kpis.averageOrderValue)}
              </p>
            </div>

            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-5">
              <div className="flex items-center justify-between text-[#A57554]">
                <span className="text-xs uppercase tracking-wider">Orders</span>
                <ShoppingBag className="w-4 h-4" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-[#240F07]">
                {kpis.totalOrders}
              </p>
              <p className="mt-1 text-xs text-[#500E14] font-medium">
                {kpis.pendingOrders} awaiting dispatch / QC
              </p>
            </div>

            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-5">
              <div className="flex items-center justify-between text-[#A57554]">
                <span className="text-xs uppercase tracking-wider">Saree Catalog</span>
                <Package className="w-4 h-4" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-[#240F07]">
                {kpis.totalProducts}
              </p>
              <p className="mt-1 text-xs text-[#A57554] font-medium">
                {kpis.lowStockCount} low-stock weaves (≤ 7 units)
              </p>
            </div>

            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-5">
              <div className="flex items-center justify-between text-[#A57554]">
                <span className="text-xs uppercase tracking-wider">Patrons &amp; List</span>
                <Mail className="w-4 h-4" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-[#240F07]">
                {kpis.subscriberCount}
              </p>
              <p className="mt-1 text-xs text-[#240F07]/65">
                {kpis.customerCount} registered accounts
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 7-Day Revenue Trend */}
            <div className="lg:col-span-7 bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#240F07]">
                    7-Day Revenue Trend
                  </h2>
                  <p className="text-xs text-[#240F07]/65">
                    Daily gross order volume (excluding cancelled orders)
                  </p>
                </div>
                <TrendingUp className="w-5 h-5 text-[#500E14]" />
              </div>

              {revenueSeries.length === 0 ? (
                <div className="h-44 flex items-center justify-center border border-dashed border-[#CCA888]/60 rounded-sm text-xs text-[#240F07]/65 px-4 text-center">
                  {data.databaseConnected
                    ? "No revenue or order activity recorded yet."
                    : "Connect Supabase to visualize daily revenue and order trends."}
                </div>
              ) : (
                <div className="space-y-3">
                  {!hasRevenueData && (
                    <div className="px-3 py-2 bg-[#FAEAD9]/60 border border-dashed border-[#CCA888]/70 rounded-sm text-xs text-[#240F07]/70 text-center">
                      No orders recorded in the last 7 days.
                    </div>
                  )}
                  <div className="h-48 flex items-end gap-3 pt-4">
                    {revenueSeries.map((day, idx) => {
                      const dayRevenue = toSafeNumber(day.revenue);
                      const heightPct =
                        dayRevenue <= 0
                          ? 4
                          : Math.max(6, Math.round((dayRevenue / maxRevenue) * 100));
                      return (
                        <div
                          key={day.date ?? `${day.label}-${idx}`}
                          className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                        >
                          <span className="text-[10px] text-[#500E14] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                            {formatINR(dayRevenue)}
                          </span>
                          <div className="w-full max-w-[44px] bg-[#F2E0CC] rounded-t-sm flex items-end h-32 overflow-hidden">
                            <div
                              className="w-full bg-[#500E14] group-hover:bg-[#A57554] transition-all rounded-t-sm"
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-[#240F07]/70">
                            {day.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Category Stock Distribution */}
            <div className="lg:col-span-5 bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-6">
              <h2 className="font-serif text-xl font-semibold text-[#240F07] mb-1">
                Inventory by Category
              </h2>
              <p className="text-xs text-[#240F07]/65 mb-4">
                Active weaves and total units available
              </p>

              {categoryBreakdown.length === 0 ? (
                <div className="h-44 flex items-center justify-center border border-dashed border-[#CCA888]/60 rounded-sm text-xs text-[#240F07]/65 px-4 text-center">
                  No category inventory data available yet.
                </div>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {categoryBreakdown.map((cat) => {
                    const units = toSafeNumber(cat.stockUnits);
                    const pct =
                      units <= 0
                        ? 0
                        : Math.max(4, Math.round((units / maxCategoryUnits) * 100));
                    return (
                      <div key={cat.slug} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#240F07]">{cat.name}</span>
                          <span className="text-[#240F07]/70">
                            {toSafeNumber(cat.productCount)} styles · {units} units
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#F2E0CC] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#500E14] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Tables Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-[#240F07]">
                  Recent Orders
                </h2>
                <Link
                  href="/admin/orders"
                  className="text-xs font-medium text-[#500E14] hover:underline"
                >
                  Manage All
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <p className="text-xs text-[#240F07]/65 py-6 text-center border border-dashed border-[#CCA888]/50 rounded-sm">
                  No orders recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-[#F2E0CC]">
                  {recentOrders.map((ord, idx) => (
                    <div
                      key={ord.id || `${ord.order_number}-${idx}`}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#240F07]">
                          {ord.order_number}
                        </p>
                        <p className="text-[#240F07]/65">{ord.customer_email}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#500E14]">
                          {formatINR(toSafeNumber(ord.total_amount))}
                        </p>
                        <p className="uppercase text-[10px] text-[#A57554]">
                          {(ord.order_status || "pending_payment").replace(/_/g, " ")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low Stock Alerts */}
            <div className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-[#240F07]">
                  Low Stock Alerts
                </h2>
                <Link
                  href="/admin/products"
                  className="text-xs font-medium text-[#500E14] hover:underline"
                >
                  View Catalog
                </Link>
              </div>

              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#3C6A36] py-6 text-center">
                  {kpis.totalProducts === 0
                    ? "No products in catalog yet."
                    : "All sarees have healthy inventory levels."}
                </p>
              ) : (
                <div className="divide-y divide-[#F2E0CC]">
                  {lowStockProducts.map((item, idx) => (
                    <div
                      key={item.id || `${item.slug}-${idx}`}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#240F07]">
                          {item.name}
                        </p>
                        <p className="text-[#240F07]/65">
                          {item.categoryName} · {formatINR(toSafeNumber(item.price))}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-[#500E14]/10 text-[#500E14] font-semibold rounded-sm">
                        {toSafeNumber(item.stock)} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
