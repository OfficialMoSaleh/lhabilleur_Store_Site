# L'Habilleur — Luxury Furniture Store

A single-page e-commerce storefront for a luxury furniture and home-decor brand, with a customer account area and an admin dashboard. Built with Create React App, Redux Toolkit and Firebase (Authentication, Cloud Firestore) and Cloudinary for images. Everything runs on free plans.

**Live demo:** https://lhabilleur-store.vercel.app/

![L'Habilleur preview](Prev_Img.png)

This is a portfolio project. Payments are cash on delivery only, and some parts are front-end only (see [Known limits](#known-limits)).

## Features

**Storefront**
- Home, Shop (category filter, sorting, search), product details, About, Lookbook, Services and Contact pages
- Quick-view and quick-search modals, recently viewed items (stored in the browser)
- Size guide on product pages with a cm / inch toggle
- Product reviews: anyone can read them, signed-in users can post a 1–5 star review
- Cart and wishlist in Redux, saved to the browser and synced to the user's Firestore document when signed in

**Accounts**
- Sign up / sign in with email and password or Google; password reset by email
- Optional avatar upload on sign-up (Cloudinary)
- Profile page: personal details, default shipping address (pre-fills checkout), password change, order stats
- Orders page with a step-by-step order tracker and a printable invoice

**Checkout**
- Shipping form, coupon codes (percentage or fixed, with minimum order and maximum discount), cash on delivery
- Orders are saved to Firestore with status `Pending`

**Admin dashboard** (`/admin`, users with `role: 'admin'` only)
- Orders: filter by status and date range, change status (single or bulk), add courier and tracking number, delete
- Polls for new orders every 12 seconds and plays a short chime (Web Audio API) when one arrives
- Products: create, edit, delete; set price, stock and images (URL or file converted to a Base64 data URL)
- Clients: order count and total spent per user; promote a user to admin or demote them (not yourself)
- Coupons: create, pause/resume, delete
- Store settings: status, delivery toggle, announcement text (saved to Firestore; see Known limits)

## Tech stack

Versions are the ranges in `package.json`.

| Area | Package |
| --- | --- |
| Build tooling | Create React App (`react-scripts` 5.0.1) |
| UI | React ^18.3.1, React-Bootstrap ^2.10.10, Bootstrap ^5.3.8, Remix Icon ^2.5.0 |
| Routing | React Router ^6.30.6 |
| State | Redux Toolkit ^1.9.7, React Redux ^8.1.3 |
| Backend | Firebase JS SDK ^9.16.0 (Auth, Firestore) + Cloudinary (images) |
| Animation / toasts | Framer Motion ^8.5.3, React-Toastify ^9.1.3 |
| Hosting | Vercel (`vercel.json` rewrites all paths to `index.html`) |

`.npmrc` sets `legacy-peer-deps=true` so `npm install` resolves the older peer ranges.

## Getting started

### Prerequisites
- Node.js 18 or later (the production build was checked with Node 22) and npm
- A Firebase project, if you want to run against your own backend

### Install and run

```bash
git clone https://github.com/OfficialMoSaleh/lhabilleur_Store_Site.git
cd lhabilleur_Store_Site
npm install
cp .env.example .env     # PORT, BROWSER, FAST_REFRESH — none of these are secret
npm start                # http://localhost:3001
```

Production build:

```bash
npm run build            # output in build/
```

### Firebase setup

The Firebase web config lives in `src/firebase.config.js`. Firebase web config values are public identifiers, not secrets; access is controlled by the security rules below. To use your own project:

1. Create a Firebase project and a Web app, then paste its config into `src/firebase.config.js`.
2. **Authentication:** enable the Email/Password and Google providers. Add your local and deployed domains under *Authorized domains*.
3. **Firestore:** create a database. The app uses these collections: `products`, `orders`, `users`, `coupons`, `reviews`, `settings`.
4. **Images (Cloudinary, free):** Firebase Storage needs the paid Blaze plan, so product photos and sign-up avatars are uploaded to Cloudinary instead.
   1. Create a free account at cloudinary.com and copy your **Cloud name** from the dashboard.
   2. *Settings → Upload → Upload presets → Add upload preset*: set **Signing mode = Unsigned**, and (recommended) restrict it: folder `lhabilleur`, allowed formats `jpg,png,webp`, max file size 5 MB.
   3. Put both values in `.env` (see `.env.example`) and in Vercel's Environment Variables, then rebuild:
      `REACT_APP_CLOUDINARY_CLOUD_NAME`, `REACT_APP_CLOUDINARY_UPLOAD_PRESET`.
   Without them, admin photo uploads fall back to a compressed image saved inside the Firestore document.
5. **Deploy the security rules** from this repo (requires the [Firebase CLI](https://firebase.google.com/docs/cli)):

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add                       # pick your project
   firebase deploy --only firestore:rules
   ```

The app will not work correctly for admins until the rules are deployed and an admin exists.

### Making a user an admin

Admin access is decided only by the `role` field on the user's Firestore document. There are no built-in admin accounts.

1. Sign up in the app with the account that should be the admin.
2. In the Firebase console, open **Firestore → `users` → {that user's uid}**.
3. Set the field `role` to the string `admin` (add it if it is missing) and save.
4. Sign out and sign in again. The admin link appears in the header and `/admin` opens.

After that, this admin can promote or demote other users from the dashboard's Clients tab. Users can never change their own role.

## Security model

The checks in the React code (`AdminRoute`, the header link, etc.) only hide UI. The real enforcement is in `firestore.rules`:

| Collection | Read | Write |
| --- | --- | --- |
| `products` | anyone | admins |
| `settings` | anyone | admins |
| `messages` | admins | anyone can create a Contact/Consultation message (validated fields); admins change `status` or delete |
| `reviews` | anyone | signed-in users create reviews as themselves (rating 1–5, text up to 2000 chars); admins edit/delete |
| `coupons` | signed-in users (needed for checkout validation) | admins |
| `users/{uid}` | the owner and admins | the owner (any field except `role`); admins change other users' `role` only |
| `orders` | the owner and admins | the owner creates their own order; admins change status / courier / tracking or delete |

Everything else is denied.

Order creation is validated as far as rules can go: allowed and required fields only, `userId` must be the signed-in user, `status` must be `Pending`, payment method must be cash on delivery, there must be 1–100 items, and totals/discount must be non-negative numbers.

## Server-side order pricing (Cloud Function)

`functions/` contains a callable function, `placeOrder`, that prices orders on the server: the client sends only product ids and quantities, and the function reads prices from Firestore `products` (falling back to the bundled `functions/catalog.json`), applies the coupon from Firestore, and writes the order with the Admin SDK. It is off until you deploy it and flip a flag.

Requires the Firebase **Blaze** plan. Steps, in this order:

1. Seed the `coupons` collection in Firestore (the function only reads coupons from Firestore, not the browser defaults).
2. `node scripts/export-catalog.js` (re-run whenever `src/assets/data/products.js` changes), then `cd functions && npm install && npm test`.
3. `firebase deploy --only functions`
4. In Vercel, set `REACT_APP_USE_ORDER_FUNCTION=true` and redeploy. Place a test order and check the totals.
5. Only after that works, remove `allow create` from the `orders` rule in `firestore.rules` and run `firebase deploy --only firestore:rules`. Until then a modified client can still write orders directly.

Pieces created only in one admin's browser (local custom products) have no server price and will be rejected by the function; create them in Firestore instead.

## Known limits

- **Order totals and discounts are calculated in the browser.** The rules check the shape of an order but cannot recompute prices or coupon discounts, so a modified client could submit a wrong `totalAmount` or `discountAmount`. Totals should move to a Cloud Function that reads product prices and coupons and writes the order with the Admin SDK; the client-side order create rule can then be removed.
- Coupon validation also runs in the browser, so any signed-in user can read all coupon codes. This would move into the same Cloud Function.
- Stock is checked and decremented by the `placeOrder` function only for Firestore products that have a `stockQuantity`. Base-catalog products show a deterministic placeholder number and are not limited.
- The base catalog is a static file (`src/assets/data/products.js`); admin-created or edited products are stored in Firestore and cached in `localStorage`.
- Product photos uploaded by admins go to Cloudinary (`lhabilleur/product_images/`); only the image URL is saved in Firestore. Photos saved earlier as Base64 inside the Firestore document can be moved with the one-click button in the Atelier Catalog tab. The unsigned preset means uploads are not tied to admin login, so keep the preset restricted (folder, formats, size). Old photos are not deleted from Cloudinary when a product is removed (that needs the API secret, which must never be in the browser).
- Store settings: the storefront reads the announcement text (first banner slide) and the maintenance status (pauses checkout). Delivery pricing is configurable: a flat `shippingFee` below `freeShippingThreshold` (subtotal before vouchers); fee 0 keeps delivery free. Pausing the delivery fleet blocks checkout. The server recomputes the same rule.
- Contact and Services submissions are saved to the Firestore `messages` collection (admins only). Admins read and manage them in the dashboard's Concierge Inbox tab (new / read / replied, reply by email, delete). Visitors can write without signing in, so enable Firebase App Check to limit spam.
- Customers can cancel an order only while it is `Pending` (Orders page; enforced in `firestore.rules`).
- There are no automated tests.

## Project structure

```
lhabilleur_Store_Site/
├── public/                 # HTML template, favicon, manifest
├── src/
│   ├── assets/             # images and static data (base product catalog)
│   ├── components/
│   │   ├── Footer/
│   │   ├── Header/         # header, announcement bar
│   │   ├── Helmet/         # page titles
│   │   ├── Layout/
│   │   └── Ui/             # ProtectedRoute, AdminRoute, modals, OrderTracker, ProductCard, ...
│   ├── custom-hooks/       # useAuth, useUserSync
│   ├── pages/              # route pages, including AdminDashboard
│   ├── redux/              # store, cart and wishlist slices
│   ├── routers/            # route map
│   ├── services/           # Firestore access: products, orders, coupons, reviews, users, admin
│   ├── styles/             # per-page CSS
│   ├── utils/              # image helper
│   └── firebase.config.js
├── firestore.rules         # Firestore security rules
├── storage.rules           # Firebase Storage rules (unused: images are on Cloudinary)
├── firebase.json           # Firebase CLI config (points to the rules files)
├── .env.example            # non-secret dev settings
└── vercel.json             # SPA rewrites
```

## Author

**Mohamed Saleh** — [Portfolio](https://muhammadsaleh.vercel.app) · [LinkedIn](https://www.linkedin.com/in/muhammadmahfouz/) · [GitHub](https://github.com/OfficialMoSaleh)
