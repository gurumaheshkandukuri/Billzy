# Billzy

**Fast, Mobile-First Billing & Business Management for Small Businesses**

Billzy replaces slow paper notebooks and bloated accounting software with a lightweight, zero-cost web application built for local shop owners and merchants. Manage your product catalog, save customer contacts, create itemized bills in seconds, and share clean text receipts directly via WhatsApp or SMS.

---

## Key Features

- **Tri-Lingual Interface (`en`, `te`, `hi`):** Switch seamlessly between **English**, **తెలుగు (Telugu)**, and **हिन्दी (Hindi)** across the welcome screen, authentication, onboarding, billing workspace, and dashboard.
- **Fast Itemized Billing Engine:** Select an existing customer or quick-add a new customer on the fly, pick products from your catalog, adjust quantities and unit prices per line item, and calculate live line totals and grand totals in INR (`₹`).
- **Sequential Per-Business Bill Numbers:** Automatically assigns sequential `#1, #2, #3...` bill numbers per business via a PostgreSQL `BEFORE INSERT` trigger (`assign_business_bill_number`) and stores product/customer snapshots so historical bills never break if catalog items are edited or deleted later.
- **Zero-Cost Digital Receipt Sharing:** Hand off prefilled plain-text receipts directly to **WhatsApp** (`https://wa.me/<phone>?text=...`) and **SMS** (`sms:<phone>?body=...`)—no paid messaging APIs required.
- **Searchable Products & Customers:** Full product CRUD (`₹` pricing) and customer directory with instant search and per-customer billing history modals.
- **Live Business Dashboard (IST):** Displays real-time Total Revenue, Today's Sales (`Asia/Kolkata`), Total Bills, Customer/Product counts, and Recent Bills.
- **Multi-Tenant Security (RLS):** Every table (`businesses`, `products`, `customers`, `bills`, `bill_items`) enforces PostgreSQL Row-Level Security tied to `auth.uid()`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `16.5.2` (App Router, Turbopack) |
| **UI & Language** | React `19.3.1`, TypeScript `5` |
| **Styling & Components** | Tailwind CSS `v4`, `shadcn/ui` (`@base-ui/react`), Framer Motion |
| **Icons** | `@phosphor-icons/react`, `lucide-react` |
| **Internationalization** | `next-intl` (`en`, `te`, `hi`) |
| **Database & Auth** | Supabase (Managed PostgreSQL + Auth + RLS) |
| **Validation** | `zod` |
| **Hosting** | Vercel (Free Hobby Tier) |

---

## Project Structure

```text
billzy/
├── messages/                 # Translation dictionaries (en.json, te.json, hi.json)
├── src/
│   ├── app/
│   │   ├── [locale]/         # Localized App Router pages (welcome, login, register, onboarding)
│   │   │   └── (app)/        # Protected business routes (dashboard, billing, bills, products, customers, settings)
│   │   └── globals.css       # Tailwind v4 theme tokens & base styles
│   ├── components/
│   │   ├── billing/          # Billing workspace & post-bill share dialog
│   │   ├── bills/            # Bill history manager & itemized detail/share dialog
│   │   ├── customers/        # Customer directory, form & billing history dialogs
│   │   ├── dashboard/        # Live KPI overview & recent bills
│   │   ├── layout/           # Responsive sidebar, top header & mobile bottom nav
│   │   ├── products/         # Product catalog manager & CRUD dialogs
│   │   ├── settings/         # Business profile settings form
│   │   ├── shared/           # LanguageSwitcher, EmptyState, LoadingState, ErrorState, Motion
│   │   ├── ui/               # shadcn/ui primitives
│   │   └── welcome/          # Tri-lingual welcome experience
│   ├── i18n/                 # next-intl routing, request config & navigation helpers
│   ├── lib/
│   │   ├── actions/          # Next.js Server Actions (auth, billing, bills, customers, dashboard, products, settings)
│   │   ├── supabase/         # Browser, Server, and Proxy Supabase SSR clients
│   │   ├── formatters.ts     # INR currency, IST/locale date & India phone sanitization
│   │   ├── share.ts          # Plain-text receipt builder & WhatsApp/SMS URL builders
│   │   └── validators.ts     # Shared Zod schemas
│   ├── types/                # TypeScript interfaces matching PostgreSQL schema
│   └── proxy.ts              # Combined next-intl & Supabase session/route protection
├── supabase/
│   └── schema.sql            # Idempotent tables, indexes, bill_number trigger & RLS policies
├── PRD.md                    # Product Requirements Document
└── TRD.md                    # Technical Requirements Document
```

---

## Local Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/gurumaheshkandukuri/Billzy.git
cd Billzy
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Supabase Database
1. Create a free project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase Dashboard.
3. Copy the entire contents of [`supabase/schema.sql`](supabase/schema.sql), paste it into a new query, and click **Run**.
4. *(Optional for instant local signup)* In **Authentication → Providers → Email**, toggle **Confirm email** off or create test users with **Auto Confirm User** enabled.

### 4. Configure Environment Variables
Create a `.env.local` file in the project root (already gitignored via `.env*`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser (or run `npx next dev -H 0.0.0.0` to test on a mobile device over local Wi-Fi).
