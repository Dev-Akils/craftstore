# Craft Store

Full stack e-commerce for handmade crafts. Single Next.js 15 codebase (App Router): UI, API route handlers and the data layer all live in one project, with no separate Express server.

Theme: pink `#FF8FB7` on cream `#F8F4EC` (see `tailwind.config.ts`).

## Features
- **Storefront**: home, search + category filter, product page, persistent cart
- **Checkout**: Razorpay (UPI/cards) or Cash on Delivery, server-side price/stock validation, signature-verified payments
- **Order management** (admin): list + filters, status updates, cancel, auto stock deduct/restore
- **Shipment tracking**: carrier + tracking number + link, timeline, customer-facing progress bar, status emails
- **Public tracking**: `/track` (order number + phone)
- **User management** (admin): search, promote/demote admin, block/unblock
- **Product management** (admin): CRUD, Cloudinary upload, made-to-order flag, stock
- **Dashboard**: revenue, orders to process, customers, low stock

## Setup
```bash
npm install
cp .env.example .env.local     # fill in MONGODB_URI and AUTH_SECRET at minimum
npm run seed                   # creates admin user + sample products
npm run dev
```
Open http://localhost:3000. Admin login comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local` (default `admin@craftstore.com` / `Admin@123`). Change it after first login.

Generate `AUTH_SECRET` with `openssl rand -base64 32`.

## Notes
- No Razorpay keys? Customers can still check out with Cash on Delivery.
- No SMTP? Emails are printed to the server console instead.
- No Cloudinary? Paste image URLs in the product form.
- Deploy: Vercel + MongoDB Atlas. Add the same env vars in Vercel.
