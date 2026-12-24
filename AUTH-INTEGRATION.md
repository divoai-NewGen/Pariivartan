# Pariivartan — animated customer authentication

This project integrates the approved Private Atelier login/signup design into the supplied Next.js project. It uses the actual existing Supabase authentication, not demo accounts or test submission logic.

## Run locally

1. Extract the archive and open the `Parivartan` folder (the folder that contains `package.json`).
2. Copy your existing project's private `.env.local` into this folder locally. Never commit or share it. The original upload had no environment file, and the returned archive includes no credentials.
3. Run `npm ci` and then `npm run dev`.
4. Open `http://localhost:3000/login` or `http://localhost:3000/register`. On the storefront, the existing account page also links to these routes.
5. Use the Create account and Sign in tabs to test the one-page corner curl. The actual customer authentication uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Test registration with a controlled test account in your own Supabase project.

## What changed

- `src/app/(auth)/layout.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`: a shared layout that retains the page-turn animation across routes. URLs remain /login and /register.
- The previous individual `src/app/login/page.tsx` and `src/app/register/page.tsx` were replaced by the route-group equivalents; do not keep both sets of routes.
- `src/components/auth/`: production form, responsive scoped CSS, typed interface and self-contained Canvas2D page curl. The outgoing content is captured locally in memory; no screenshot is uploaded or saved. Passwords are masked in the fold capture.
- `src/components/layout/StorefrontChrome.tsx`: switches to standalone auth chrome for these two customer routes only. Other routes, including admin login, retain their previous behavior.
- `public/images/auth/`: the same optimized logo and maroon/ivory photos as the approved demo. Original storefront images were not replaced.
- `.env.example`: blank configuration template, not credentials.

## Authentication behavior

The original `signInWithPassword` and `signUp` calls and full_name metadata are preserved. Normal login/signup returns to /account. Shopping-triggered authentication returns to the requested product or protected page; email confirmation still follows the existing Supabase settings. Confirmation password is validated client-side; the existing six-character minimum is preserved. The signup and login forms use the real backend, and error messages and pending states are shown. The standalone demo's sample data and fake reset flow have been removed. Since this supplied repository has no password-recovery endpoint or verified recovery flow, the help link opens the existing contact page instead of pretending to reset a password.

## Important

The supplied ZIP did not contain the cinematic-store intro component or its integration. This archive keeps the homepage exactly as supplied. If your newer local deployment already contains the cinematic intro, merge the changed auth files and the small StorefrontChrome condition into that project; do not replace your newer home page or other components with these older files. Preserve your existing Vercel environment variables.

## Checks

Production Next.js build and TypeScript verification passed. The compiled server routes /login, /register, /account, /admin/login and / returned HTTP 200, and all three added auth images returned HTTP 200. End-to-end real authentication requires the original private Supabase configuration. The local browser environment did not allow a connection to the integrated production server; the page-curl renderer was visually tested in the approved standalone demo, and the integrated browser interaction should be confirmed on your local machine before deploying.

## Guest shopping protection (v2)

- Home, collections, product details, search and quick view remain open to guests. Any Add to Bag, wishlist heart, Buy Now, or shopping-bag button requests an existing Supabase session before changing shopping data. Guest actions redirect to the animated login screen with a warm, action-specific invitation. Switching between Sign in and Create account retains the shopping intent and safe destination.
- After successful authentication the customer returns to the product (or to the originally requested cart/wishlist/checkout page). Product actions are not silently performed while signing in: the customer can make the final selection and click the action again. Continue browsing returns to that product or collections without requiring authentication.
- The cart, wishlist and checkout route layouts check the verified customer on the server. The order-creation and Razorpay API handlers also require a verified, non-anonymous Supabase user. Payment verification is scoped to that user's order. Direct guest API calls return 401; direct guest page requests redirect to the login page.
- Shopping data gets its own per-account local-storage keys. A guest or a second account cannot see the first account's bag/wishlist through the UI. This is still local browser storage, not multi-device wishlist/cart synchronization. Old unscoped v1 cart/wishlist keys are left untouched and are not automatically assigned to any customer, because ownership was never recorded.
- Wishlist uses the same active catalog as Collections. Normal browsing routes and the admin login are not gated by this change.

### Files to merge into a newer cinematic project

If merging into a newer checkout, copy the shared helpers `src/lib/shopping-auth.ts`, `src/lib/require-shopping-customer.ts`, `src/lib/supabase/customer.ts`, `src/context/StoreContext.tsx`, the cart/wishlist/checkout layouts, changes in the three product components, account page, wishlist page and `src/components/catalog/WishlistClient.tsx`, checkout page and the changed order/Razorpay routes. Include the auth route group, auth components and scoped CSS from the original integration. Review differences in your actual payment/authentication code instead of blindly overwriting a newer implementation. Do not replace the cinematic homepage.

### Verification and local acceptance checklist

The production build, TypeScript verification, scoped ESLint and four pure URL/intent tests passed. HTTP smoke tests confirmed public home/collections/product/admin login (200), protected guest pages (307), context-specific notices on both auth routes (200), and guest order/payment APIs (401). The local browser binary was unavailable, so clickable UI, page-curl transition and real authenticated order/payment flows still need acceptance testing using your actual configuration. The supplied schema has RLS read policies for orders/order items but no order write policies; if deploying to a fresh Supabase database, review the existing order persistence and payment update setup before launch. No new database migration or payment integration was performed.

1. In a private browser window, open home, collections, and a product. Verify that no login prompt appears while simply browsing.
2. Click Add to Bag, Wishlist, and Buy Now separately. Verify the correct message plus the login/signup switch.
3. Sign in with a test account. Verify you return to the same product, then add it to the bag and wishlist. Verify that the drawer and wishlist reflect the selection.
4. Sign out, try /cart, /wishlist and /checkout, and verify login is required. Sign in as a different test account; the previous account's bag must not appear.
5. Confirm your authenticated test order and payment sandbox flow with your own configured Supabase and Razorpay accounts. Never test with a real customer or real payment credentials without approval.

To run the included pure intent tests on Node 22.18+:
```bash
node --experimental-strip-types --test tests/shopping-auth.test.mjs
```
