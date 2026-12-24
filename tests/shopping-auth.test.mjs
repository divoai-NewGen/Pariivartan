import { test } from "node:test";
import assert from "node:assert/strict";
import {
  authModeHref, authSuccessHref, guestStoreHref, readShoppingIntent, safeShoppingNext, shoppingAuthHref,
} from "../src/lib/shopping-auth.ts";

const product = "/products/royal-banarasi-saree";

test("guest action creates contextual login link and survives the signup switch", () => {
  for (const reason of ["cart", "wishlist", "checkout"]) {
    const login = new URL(shoppingAuthHref(reason, product), "https://store.example");
    assert.equal(login.pathname, "/login");
    assert.deepEqual(readShoppingIntent(login.searchParams), { reason, next: product });
    const signup = new URL(authModeHref("register", login.searchParams), login.origin);
    assert.equal(signup.pathname, "/register");
    assert.equal(authSuccessHref(signup.searchParams), product);
    assert.equal(authModeHref("login", signup.searchParams), login.pathname + login.search);
    assert.equal(guestStoreHref(signup.searchParams), product);
  }
});

test("a direct cart/wishlist/checkout redirect returns there only after authentication", () => {
  for (const route of ["cart", "wishlist", "checkout"]) {
    const query = new URLSearchParams({reason: route, next: "/" + route});
    assert.equal(authSuccessHref(query), "/" + route);
    assert.equal(guestStoreHref(query), "/collections");
  }
});

test("normal account login still returns to account; unknown intents cannot set destination", () => {
  for (const params of [new URLSearchParams(), new URLSearchParams({ reason: "unknown", next: product })]) {
    assert.equal(authSuccessHref(params), "/account");
    assert.equal(authModeHref("register", params), "/register");
    assert.equal(guestStoreHref(params), "/");
  }
});

test("blocks external, protocol-relative, control-character and private destinations", () => {
  for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "/admin", "/login", "/products/a%2Fb", "/products/a\\b", "/products/a\n", "/api/orders"]) {
    assert.equal(safeShoppingNext(value), null, value);
  }
  assert.equal(safeShoppingNext(product + "?bad=1#fragment"), product);
});
