# Product Requirements Document (PRD) — Billzy

## 1. Product Overview
* **Product Name:** Billzy
* **Category:** Small Business Billing and Management Web Application
* **Core Goal:** Provide small business owners with a fast, simple, mobile-first web tool to manage products, record customer details, create bills, track billing history, and share bills via WhatsApp and SMS at zero operational cost.
* **Target Users:** Small shop owners and local merchants using smartphones, tablets, or desktop browsers with active internet connectivity.

## 2. Strict Scope & Constraints
* **Zero-Cost Mandate:** All hosting, database, authentication, and sharing mechanisms must operate on free tiers or native client-side protocols.
* **Out of Scope (Unless Explicitly Approved Later):** GST/tax calculations, discount engines, payment gateways, automated backend SMS/WhatsApp APIs, PDF generation, offline sync, and advanced accounting ledgers.

## 3. Functional Requirements

### 3.1 Welcome Experience & Multilingual Support
* Animated welcome screen displaying greetings in **English**, **Telugu**, and **Hindi**.
* Language selector allowing users to switch the interface between English (default), Telugu, and Hindi.
* Smooth transition from the welcome screen into the authentication flow.

### 3.2 Authentication & Business Isolation
* Email/password user registration, login, and logout.
* Business profile setup capturing Business Name, Contact Phone, and Optional Address.
* Strict multi-tenant isolation: every user accesses only their own business records.

### 3.3 Business Dashboard
* Summary cards displaying real business metrics (Total Sales, Total Bills, Total Customers/Products).
* Quick-action button to create a new bill immediately.
* List of recent bills with quick access to details.

### 3.4 Product Management
* Create, read, update, and delete (CRUD) products.
* Fields: Product Name (required), Unit Price in INR `₹` (required).
* Search/filter products by name.

### 3.5 Customer Management
* Create, read, and update customer profiles.
* Fields: Customer Name (required), Mobile Number (required).
* View individual customer billing history.

### 3.6 Billing System
* Select an existing customer or quick-add a new customer during billing.
* Add multiple products from the saved catalog, specify quantities, and allow unit price entry/adjustment per line item.
* Real-time automatic calculation of item line totals (`quantity × price`) and final bill total.
* Save finalized bill to the database.

### 3.7 Bill History & Digital Sharing
* Searchable and filterable list of all past bills (by customer name, mobile number, or date).
* Detailed view of any individual bill.
* **WhatsApp Sharing:** Opens WhatsApp via `https://wa.me/<phone>?text=<encoded_bill>` with a clean, prefilled text receipt. (User taps send inside WhatsApp).
* **SMS Sharing:** Opens the device's native SMS app via `sms:<phone>?body=<encoded_bill>` with a prefilled text receipt. (User taps send inside their SMS app).
* **Sharing Options:** User can trigger WhatsApp only, SMS only, or both sequentially from the bill detail/confirmation screen.

## 4. UI/UX & Design Standards
* **Visual Identity:** Clean, commercial SaaS aesthetic. High contrast, crisp borders, generous whitespace, and clear typography.
* **Forbidden Elements:** Purple gradients, decorative background gradients, emoji icons, pill-shaped button overuse, fake analytics, or placeholder/mock data presented as real features.
* **States:** Every data view must explicitly handle Loading, Empty, Error, and Success states.