"use client";

import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { shoppingAuthHref, type ShoppingReason } from "@/lib/shopping-auth";
import type { CartItem, Product } from "@/types";

interface StoreContextValue {
  cart: CartItem[];
  wishlistIds: string[];
  recentlyViewedSlugs: string[];
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  cartCount: number;
  cartSubtotal: number;
  hydrated: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToCart: (product: Product, quantity?: number, variantId?: string, buyNow?: boolean) => Promise<boolean>;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productSlug?: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordRecentlyViewed: (slug: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);
const CART_STORAGE_KEY = "parivartan_cart_v2";
const WISHLIST_STORAGE_KEY = "parivartan_wishlist_v2";
const RECENT_STORAGE_KEY = "parivartan_recent_v1";

type CustomerShop = { owner: string | null; cart: CartItem[]; wishlistIds: string[] };
const emptyShop = (): CustomerShop => ({ owner: null, cart: [], wishlistIds: [] });

function readArray<T>(key: string): T[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved as T[] : [];
  } catch { return []; }
}

function customerShop(owner: string | null): CustomerShop {
  if (!owner) return emptyShop();
  return {
    owner,
    cart: readArray<CartItem>(`${CART_STORAGE_KEY}:${owner}`),
    wishlistIds: readArray<string>(`${WISHLIST_STORAGE_KEY}:${owner}`),
  };
}

function productPath(slug?: string) {
  return slug ? `/products/${encodeURIComponent(slug)}` : "/collections";
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [shop, setShop] = useState<CustomerShop>(emptyShop);
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState<string[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [authReady, setAuthReady] = useState(() => !isSupabaseConfigured());
  const redirecting = useRef(false);
  const { cart, wishlistIds } = shop;
  const hydrated = storageReady && authReady;

  useEffect(() => { redirecting.current = false; }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setRecentlyViewedSlugs(readArray<string>(RECENT_STORAGE_KEY));
      setStorageReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  // INITIAL_SESSION, SIGNED_IN and SIGNED_OUT keep the local shopping data
  // attached to the current customer. Verify with getUser() so stale/revoked
  // cookies never bypass client shopping gates.
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;
        const owner =
          !error && data.user && !data.user.is_anonymous ? data.user.id : null;
        setShop((prev) => (prev.owner === owner ? prev : customerShop(owner)));
        if (!owner) setIsCartDrawerOpen(false);
        setAuthReady(true);
      })
      .catch(() => {
        if (!active) return;
        setShop(emptyShop());
        setIsCartDrawerOpen(false);
        setAuthReady(true);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const owner = session?.user && !session.user.is_anonymous ? session.user.id : null;
      setShop(prev => prev.owner === owner ? prev : customerShop(owner));
      if (!owner) setIsCartDrawerOpen(false);
      setAuthReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!shop.owner) return;
    try {
      localStorage.setItem(`${CART_STORAGE_KEY}:${shop.owner}`, JSON.stringify(shop.cart));
      localStorage.setItem(`${WISHLIST_STORAGE_KEY}:${shop.owner}`, JSON.stringify(shop.wishlistIds));
    } catch { /* private browsing or storage quota */ }
  }, [shop]);

  useEffect(() => {
    if (!storageReady) return;
    try { localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedSlugs)); }
    catch { /* ignore */ }
  }, [recentlyViewedSlugs, storageReady]);

  // UI-only gate. The server independently verifies the Supabase user before
  // rendering checkout or creating any order. Verify with getUser() rather than
  // trusting unverified local getSession() cookies.
  const requireCustomer = useCallback(async (reason: ShoppingReason, next: string) => {
    let owner: string | null = null;
    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (!error && user && !user.is_anonymous) owner = user.id;
      }
    } catch { /* fail closed */ }

    if (owner) {
      setShop(prev => prev.owner === owner ? prev : customerShop(owner));
      return owner;
    }

    setShop(emptyShop());
    setIsCartDrawerOpen(false);
    setQuickViewProduct(null);
    setIsSearchOpen(false);
    if (!redirecting.current) {
      redirecting.current = true;
      window.setTimeout(() => {
        redirecting.current = false;
      }, 1500);
      router.push(shoppingAuthHref(reason, next));
    }
    return null;
  }, [router]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, variantId?: string, buyNow = false) => {
      const owner = await requireCustomer(buyNow ? "checkout" : "cart", productPath(product.slug));
      if (!owner) return false;
      const activeVariant = variantId ? product.variants?.find(v => v.id === variantId) : undefined;
      const item: CartItem = {
        productId: product.id, variantId, slug: product.slug, name: product.name, fabric: product.fabric,
        colorName: activeVariant?.colorName ?? product.colorName,
        colorHex: activeVariant?.colorHex ?? product.colorHex,
        price: activeVariant?.price ?? product.price,
        originalPrice: activeVariant?.originalPrice ?? product.originalPrice,
        quantity, image: activeVariant?.image ?? product.images[0],
      };
      setShop(prev => {
        if (prev.owner !== owner) return prev;
        const existing = prev.cart.findIndex(v => v.productId === product.id && (v.variantId ?? "") === (variantId ?? ""));
        const nextCart = [...prev.cart];
        if (existing >= 0) nextCart[existing] = { ...nextCart[existing], quantity: nextCart[existing].quantity + quantity };
        else nextCart.push(item);
        return { ...prev, cart: nextCart };
      });
      if (buyNow) {
        setIsCartDrawerOpen(false);
        router.push("/checkout");
      } else setIsCartDrawerOpen(true);
      return true;
    }, [requireCustomer, router]
  );

  const removeFromCart = useCallback((productId: string, variantId?: string) => {
    setShop(prev => !prev.owner ? prev : ({
      ...prev,
      cart: prev.cart.filter(item => !(item.productId === productId && (item.variantId ?? "") === (variantId ?? ""))),
    }));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number, variantId?: string) => {
    if (quantity <= 0) { removeFromCart(productId, variantId); return; }
    setShop(prev => !prev.owner ? prev : ({
      ...prev,
      cart: prev.cart.map(item => item.productId === productId && (item.variantId ?? "") === (variantId ?? "")
        ? { ...item, quantity } : item),
    }));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setShop(prev => ({ ...prev, cart: [] })), []);

  const toggleWishlist = useCallback(async (productId: string, productSlug?: string) => {
    const owner = await requireCustomer("wishlist", productPath(productSlug));
    if (!owner) return;
    setShop(prev => prev.owner !== owner ? prev : ({
      ...prev,
      wishlistIds: prev.wishlistIds.includes(productId)
        ? prev.wishlistIds.filter(id => id !== productId) : [...prev.wishlistIds, productId],
    }));
  }, [requireCustomer]);

  const openCartDrawer = useCallback(async () => {
    if (await requireCustomer("cart", "/cart")) setIsCartDrawerOpen(true);
  }, [requireCustomer]);

  const isWishlisted = useCallback((productId: string) => wishlistIds.includes(productId), [wishlistIds]);

  const recordRecentlyViewed = useCallback((slug: string) => {
    setRecentlyViewedSlugs(prev => [slug, ...prev.filter(s => s !== slug)].slice(0, 8));
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  const value: StoreContextValue = {
    cart, wishlistIds, recentlyViewedSlugs, isCartDrawerOpen, isSearchOpen, quickViewProduct,
    cartCount, cartSubtotal, hydrated, openCartDrawer,
    closeCartDrawer: () => setIsCartDrawerOpen(false),
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    openQuickView: p => setQuickViewProduct(p),
    closeQuickView: () => setQuickViewProduct(null),
    addToCart, removeFromCart, updateQuantity, clearCart, toggleWishlist, isWishlisted, recordRecentlyViewed,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
