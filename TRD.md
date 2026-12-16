# Technical Requirements Document (TRD) — Billzy

## 1. System Architecture
Billzy follows a zero-cost, serverless full-stack architecture:
* **Frontend:** Next.js (App Router) with React and TypeScript.
* **Styling & UI Primitives:** Tailwind CSS + `shadcn/ui` + Lucide Icons (clean SVG icons, zero emojis).
* **Internationalization:** `next-intl` supporting `en` (English), `te` (Telugu), and `hi` (Hindi).
* **Backend, Database & Auth:** Supabase (Managed PostgreSQL + Supabase Auth).
* **Hosting:** Vercel (Free Hobby Tier) connected via Git.

## 2. Database Schema (PostgreSQL)

All tables enforce Row-Level Security (RLS) tied to `auth.uid()`.

### 2.1 `businesses`
* `id` (UUID, Primary Key, references `auth.users.id`)
* `business_name` (Text, Not Null)
* `phone` (Text, Not Null)
* `address` (Text, Nullable)
* `currency_symbol` (Text, Default `'₹'`)
* `created_at` (Timestamptz, Default `now()`)

### 2.2 `products`
* `id` (UUID, Primary Key, Default `gen_random_uuid()`)
* `business_id` (UUID, Foreign Key -> `businesses.id`, On Delete Cascade, Not Null)
* `name` (Text, Not Null)
* `price` (Numeric(10, 2), Not Null, Check `price >= 0`)
* `created_at` (Timestamptz, Default `now()`)

### 2.3 `customers`
* `id` (UUID, Primary Key, Default `gen_random_uuid()`)
* `business_id` (UUID, Foreign Key -> `businesses.id`, On Delete Cascade, Not Null)
* `name` (Text, Not Null)
* `phone` (Text, Not Null)
* `created_at` (Timestamptz, Default `now()`)

### 2.4 `bills`
* `id` (UUID, Primary Key, Default `gen_random_uuid()`)
* `bill_number` (Serial / Readable Sequential Reference per business)
* `business_id` (UUID, Foreign Key -> `businesses.id`, On Delete Cascade, Not Null)
* `customer_id` (UUID, Foreign Key -> `customers.id`, On Delete Set Null, Nullable)
* `customer_name_snapshot` (Text, Not Null)
* `customer_phone_snapshot` (Text, Not Null)
* `total_amount` (Numeric(12, 2), Not Null)
* `created_at` (Timestamptz, Default `now()`)

### 2.5 `bill_items`
* `id` (UUID, Primary Key, Default `gen_random_uuid()`)
* `bill_id` (UUID, Foreign Key -> `bills.id`, On Delete Cascade, Not Null)
* `product_id` (UUID, Foreign Key -> `products.id`, On Delete Set Null, Nullable)
* `product_name_snapshot` (Text, Not Null)
* `quantity` (Numeric(10, 2), Not Null, Check `quantity > 0`)
* `unit_price` (Numeric(10, 2), Not Null, Check `unit_price >= 0`)
* `line_total` (Numeric(12, 2), Not Null)

*Note on Snapshots:* Storing `product_name_snapshot`, `unit_price`, and customer details inside `bills` and `bill_items` guarantees that editing or deleting a product/customer later will never corrupt historical bills.

## 3. Security & Data Isolation
* **Row-Level Security (RLS):** Enabled on all 5 tables. Policies strictly require `business_id = auth.uid()` (and `id = auth.uid()` on `businesses`) for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
* **Environment Variables:** Supabase URL and Anon Key stored in `.env.local` (never committed to Git). No Supabase `service_role` key exposed to the browser.
* **Input Validation:** Strict schema validation using `zod` on all forms and server actions before database insertion.

## 4. Client-Side Sharing Protocols
* **WhatsApp:** `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(formattedReceipt)}`
* **SMS:** `sms:${sanitizedPhone}?body=${encodeURIComponent(formattedReceipt)}`
* **Limitation Disclosure:** Both protocols hand off the prefilled message to the user's installed WhatsApp or default SMS client; neither sends messages silently in the background.

## 5. Standard Folder Structure
```text
billzy/
├── messages/              # Translation JSON files (en.json, te.json, hi.json)
├── src/
│   ├── app/               # Next.js App Router pages & layouts
│   ├── components/        # Reusable UI components (shadcn + Billzy components)
│   ├── lib/               # Supabase clients, Zod schemas, formatting & share utils
│   └── types/             # TypeScript interfaces matching PostgreSQL schema
├── .env.local             # Local environment variables (gitignored)
├── PRD.md                 # Product Requirements Document
└── TRD.md                 # Technical Requirements Document
