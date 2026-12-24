"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { NewsletterAndFooter } from "@/components/layout/NewsletterAndFooter";

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  const isCustomerAuthRoute = pathname === "/login" || pathname === "/register";

  // The customer account screens supply their own viewport-sized chrome.
  // All shop, account, admin and checkout routes retain their existing layout.
  if (isAdminRoute || isCustomerAuthRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">{children}</main>
      <NewsletterAndFooter />
      <MobileBottomNav />
      <CartDrawer />
      <SearchOverlay />
      <QuickViewModal />
    </>
  );
}
