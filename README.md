# BazaarPK

BazaarPK is a full-stack e-commerce web application built for a Pakistan-focused shopping flow. It includes a Firestore-backed product catalog, cart, wishlist, checkout, simulated payment, order tracking, admin product management, admin order management, responsive layouts, and dark/light mode.

The project is designed as a complete portfolio and academic e-commerce store, not a static frontend demo.

## Overview

BazaarPK follows a real online store flow:

```text
Browse products -> Product details -> Cart/Wishlist -> Checkout -> Payment -> Order history -> Order tracking
```

Admins can manage products, stock, order status, payment state, shipping settings, and database seeding from a dedicated admin panel.

## Features

- Firebase Authentication with email/password and Google sign-in
- Firestore database for products, users, cart, wishlist, orders, and settings
- Product catalog with categories, search, filters, sorting, pagination, and stock state
- Product details with image gallery, reviews, related products, wishlist, add-to-cart, and buy-now
- Firestore-backed cart with live quantity updates and stock validation
- Wishlist with product details and latest-stock checks before moving to cart
- Checkout with Pakistani phone validation, province selection, and large Pakistan city list
- Cash on Delivery checkout
- MockPay simulated test-card checkout for project testing
- User order history and order detail pages
- Realistic order timeline: pending, confirmed, shipped, delivered, cancelled
- Tracking ID shown after order is shipped, for example `PK-5646841S`
- Customer cancellation for pending orders
- Admin dashboard with metrics and charts
- Admin products module: add, edit, delete, stock, active/inactive, featured products
- Admin orders module: search, filter, status update, shipment tracking, COD payment state, invoice print
- Admin settings for shipping fee, free-delivery threshold, and product seeding
- Homepage hero image slider with 10 rotating slides
- Continuous professional info ticker for delivery and store messages
- Dark mode and light mode with persistent theme toggle
- Responsive desktop, tablet, and mobile UI
- Mobile bottom navigation with admin access for admins
- Professional About, Contact, and FAQ pages
- Modal-based success, error, warning, info, and confirmation messages
- Firestore security rules included

## Tech Stack

- React
- Vite
- React Router DOM
- Firebase Authentication
- Firebase Firestore
- Firebase Hosting
- Chart.js
- React Icons
- Custom CSS

## Project Structure

```text
.
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/
│   │   ├── auth/
│   │   ├── cart/
│   │   ├── layout/
│   │   ├── order/
│   │   ├── product/
│   │   └── ui/
│   ├── config/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   │   └── admin/
│   ├── services/
│   ├── styles/
│   └── utils/
├── firebase.json
├── firestore.rules
├── package.json
└── vite.config.js
```

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

An `.env.example` file is included as a template.

## Firebase Setup

1. Create a Firebase project.
2. Add a Firebase Web App.
3. Copy the Firebase config values into `.env`.
4. Enable Authentication providers:
   - Email/Password
   - Google
5. Create a Firestore Database.
6. Deploy or test with the included `firestore.rules`.

## Installation

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the Vite local URL shown in the terminal, usually:

```text
http://127.0.0.1:5173/
```

If that port is busy, Vite will automatically use another port such as `5174`.

## Build

```bash
npm run build
```

The production build is generated in `dist/`.

## Lint

```bash
npm run lint
```

## Admin Access

1. Register or sign in.
2. Open Firebase Console.
3. Go to:

```text
Firestore Database -> users -> your user document
```

4. Add or update:

```text
role: admin
```

After this, the Admin link appears in the desktop navbar and mobile bottom navigation.

## Seed Product Data

Product seeding imports product data from DummyJSON, converts prices to PKR, adds stock and store metadata, then saves products in Firestore.

To seed:

1. Sign in as an admin.
2. Open `/admin/settings`.
3. Click **Seed Database**.

After seeding, the product catalog reads from Firestore.

## Payment Testing

BazaarPK supports:

- Cash on Delivery
- MockPay test-card payment

Use this card for MockPay:

```text
Card Number: 4242424242424242
Expiry: 12/30
CVV: 123
```

MockPay is simulated for project testing. It does not charge real money.

## Order Flow

Customer order flow:

```text
pending -> confirmed -> shipped -> delivered
```

Cancellation flow:

```text
pending -> cancelled
```

When an order is shipped, BazaarPK generates a realistic tracking ID such as:

```text
PK-5646841S
```

When an order is delivered, COD payment is marked paid.

## Data Integrity

- Out-of-stock products cannot be added to cart.
- Wishlist items re-check latest product stock before adding to cart.
- Cart quantity updates validate latest Firestore stock.
- Cart items sync with latest stock and remove unavailable products.
- Checkout uses a Firestore transaction to validate stock before placing an order.
- Order placement decrements stock and increments sold count.
- Pending order cancellation restores stock.
- Delivered and cancelled orders cannot be changed back accidentally.

## Firestore Rules

Security rules are included in:

```text
firestore.rules
```

Rules cover:

- Admin-only product writes
- User-owned cart and wishlist access
- User profile ownership
- Order creation by logged-in users
- Admin order status management
- Admin settings writes

## Firebase Hosting

Build and deploy:

```bash
npm run build
firebase login
firebase use <your-project-id>
firebase deploy
```

The current Firebase project ID used during development is:

```text
fitnesstrackerweb-496a0
```

## Manual Test Checklist

Customer:

- Register a new user.
- Sign in with email/password.
- Sign in with Google.
- Browse homepage hero slider and product sections.
- Search products by name, brand, or tags.
- Filter by category, price, rating, and stock.
- Sort by newest, best selling, rating, and price.
- Open product detail.
- Add item to cart.
- Add item to wishlist.
- Try adding out-of-stock wishlist item to cart and verify it is blocked.
- Update cart quantity.
- Remove cart item.
- Place Cash on Delivery order.
- Place MockPay test-card order.
- Open order history.
- Open order details.
- Cancel a pending order.
- Toggle dark/light mode.

Admin:

- Make a user admin in Firestore.
- Open admin dashboard.
- Seed product database.
- Add a product.
- Edit a product.
- Toggle active/inactive state.
- Delete a product.
- Search and filter orders.
- Update order to confirmed.
- Update order to shipped and verify tracking ID.
- Update order to delivered and verify payment status.
- Cancel an allowed order and verify stock restoration.
- Print invoice.
- Update shipping settings.

Responsive:

- Test desktop navbar.
- Test mobile bottom navigation.
- Test mobile admin navigation.
- Test product grid on mobile.
- Test cart and checkout on mobile.
- Test admin pages on mobile.

## Useful Commands

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Cleanup Notes

The following folders are generated locally and can be safely deleted:

- `dist/`
- `node_modules/.vite/`

They are recreated by Vite when needed.

Do not delete `node_modules/` unless you are ready to run `npm install` again.

## Author

Built by Mansoor Ahmad.
