// Only these local storefront destinations may be used after sign-in.
export type ShoppingReason = "cart" | "wishlist" | "checkout";
export type CustomerAuthMode = "login" | "register";

export function parseShoppingReason(value: string | null): ShoppingReason | null {
  return value === "cart" || value === "wishlist" || value === "checkout" ? value : null;
}

export function safeShoppingNext(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return null;
  try {
    const url = new URL(value, "https://store.invalid");
    if (url.origin !== "https://store.invalid" || url.username || url.password) return null;
    if (["/cart", "/wishlist", "/checkout", "/collections"].includes(url.pathname) ||
        /^\/products\/[a-zA-Z0-9_-]+$/.test(url.pathname)) {
      // Do not forward arbitrary query parameters or fragments to protected pages.
      return url.pathname;
    }
  } catch { /* malformed or external URL */ }
  return null;
}

export function shoppingAuthHref(reason: ShoppingReason, next?: string, mode: CustomerAuthMode = "login") {
  const params = new URLSearchParams({ reason });
  const destination = safeShoppingNext(next);
  if (destination) params.set("next", destination);
  return `/${mode}?${params.toString()}`;
}

export function readShoppingIntent(search: Pick<URLSearchParams, "get">) {
  const reason = parseShoppingReason(search.get("reason"));
  return { reason, next: reason ? safeShoppingNext(search.get("next")) : null };
}

export function authModeHref(mode: CustomerAuthMode, search: Pick<URLSearchParams, "get">) {
  const { reason, next } = readShoppingIntent(search);
  return reason ? shoppingAuthHref(reason, next ?? undefined, mode) : `/${mode}`;
}

export function authSuccessHref(search: Pick<URLSearchParams, "get">) {
  return readShoppingIntent(search).next ?? "/account";
}

export function guestStoreHref(search: Pick<URLSearchParams, "get">) {
  const { reason, next } = readShoppingIntent(search);
  if (next?.startsWith("/products/")) return next;
  return reason ? "/collections" : "/";
}

export const shoppingMessages: Record<ShoppingReason, string> = {
  cart: "Make it yours. Sign in or create an account to add sarees to your bag and place an order.",
  wishlist: "Keep your favourites close. Sign in or create an account to save the sarees you love.",
  checkout: "Your silk journey awaits. Sign in or create an account to continue to checkout and place your order.",
};
