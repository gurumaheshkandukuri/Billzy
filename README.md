# Billzy

**Fast, Mobile-First Billing & Business Management for Small Businesses**

Small shop owners and local merchants often struggle with bloated, expensive accounting software or slow, error-prone paper notebooks. **Billzy** gives them a simple, fast, phone-friendly web application to manage products, customers, and itemized bills—and share digital receipts directly via WhatsApp and SMS at **zero operational cost**.

---

## Key Features

- **Tri-Lingual Welcome & Interface:** Animated welcome experience and full UI support in **English (`en`)**, **Telugu (`te` — తెలుగు)**, and **Hindi (`hi` — हिन्दी)** powered by `next-intl`.
- **Fast Itemized Billing Engine:** Pick an existing customer or quick-add a new one on the fly, add products from your catalog with live quantity and unit-price adjustments, calculate line totals (`quantity × price`) and final totals in real time (`₹`), and generate sequential per-business bill numbers (`#1`, `#2`, `#3`...).
- **Zero-Cost Digital Receipt Sharing:** One-tap receipt sharing via **WhatsApp** (`https://wa.me/<phone>?text=...` click-to-chat) and native **SMS** (`sms:<phone>?body=...` URI scheme) with clean, prefilled plain-text receipts—requiring zero paid messaging APIs or DLT fees.
- **Product & Customer Management:** Searchable product catalog (`₹`) with full CRUD support, plus a customer directory with per-customer billing history dialogs.
- **Bill History & Live Business Dashboard:** Real-time metrics (Total Revenue, Today's Sales in IST, Total Bills, Total Customers, and Total Products) alongside a searchable, filterable bill history (`All Time`, `Today`, `Last 7 Days`, `This Month`) with immutable historical snapshots.
- **Strict Multi-Tenant Data Isolation:** Built on PostgreSQL Row-Level Security (RLS) tied to `auth.uid()` so every shop owner accesses only their own business data.

---

## Architecture & Zero-Cost Tech Stack

Billzy is designed to run entirely on free tiers and native client-side protocols:

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript | Server Actions, routing, type-safe UI |
| **Styling & UI** | Tailwind CSS v4, `shadcn/ui`, Lucide Icons | Responsive mobile-first SaaS interface |
| **Internationalization** | `next-intl` (`en`, `te`, `hi`) | Locale routing and translated UI strings |
| **Backend, DB & Auth** | Supabase (PostgreSQL + Supabase Auth + RLS) | Multi-tenant persistence and authentication |
| **Validation** | Zod | Strict form and server-action input validation |
| **Deployment** | Vercel | Zero-config serverless hosting |

---

## Project Structure

```text
billzy/
├── messages/                  # Translation files (en.json, te.json, hi.json)
├── src/
│   ├── app/
│   │   ├── [locale]/          # Locale-aware App Router pages
│   │   │   ├── (app)/         # Authenticated workspace (dashboard, billing, bills, products, customers, settings)
│   │   │   ├── login/         # Email/password sign-in
│   │   │   ├── register/      # Account registration
│   │   │   ├── onboarding/    # Business profile setup
│   │   │   └── page.tsx       # Tri-lingual animated welcome screen
│   │   └── globals.css        # Tailwind CSS v4 theme and styles
│   ├── components/            # Modular UI components (billing, bills, customers, dashboard, layout, products, settings, shared, ui)
│   ├── i18n/                  # next-intl routing and request configuration
│   ├── lib/
│   │   ├── actions/           # Next.js Server Actions (auth, billing, bills, customers, dashboard, products, settings)
│   │   ├── supabase/          # Browser, server, and proxy Supabase clients
│   │   ├── formatters.ts      # Currency (₹) and date formatting utilities
│   │   ├── share.ts           # WhatsApp (wa.me) and SMS (sms:) receipt builders
│   │   └── validators.ts      # Zod validation schemas
│   └── types/                 # TypeScript interfaces matching PostgreSQL schema
├── supabase/
│   └── schema.sql             # Idempotent PostgreSQL schema, triggers, indexes, and RLS policies
├── .env.example               # Environment variable template
├── PRD.md                     # Product Requirements Document
└── TRD.md                     # Technical Requirements Document
```

---

## Local Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/gurumaheshkandukuri/Billzy.git
cd Billzy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase database & RLS

1. Create a free project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy and run the contents of [`supabase/schema.sql`](supabase/schema.sql) to create all 5 tables (`businesses`, `products`, `customers`, `bills`, `bill_items`), indexes, the per-business sequential bill number trigger, and strict Row-Level Security policies.

### 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase project credentials (found under **Project Settings → API**):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Note:** Never commit `.env.local` or expose a Supabase `service_role` key to the client.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.

---

## Documentation

- [Product Requirements Document (`PRD.md`)](PRD.md) — Product goals, scope, functional requirements, and UI/UX standards.
- [Technical Requirements Document (`TRD.md`)](TRD.md) — System architecture, PostgreSQL schema, RLS security model, and client-side sharing protocols.
