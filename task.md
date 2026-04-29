# Smart POS & Customer Engagement System — Project Capstone Tracker

> **Living Document** — Update this file as your team progresses.
> Status: `[ ]` = To Do · `[/]` = In Progress · `[x]` = Done

---

## 📋 Phase 0: Documentation & Planning

- [x] Business Logic Document
- [x] Business Requirements Document (BRD)
- [x] Product Requirements Document (PRD)
- [x] User Stories
- [x] Entity Relationship Diagram (ERD)
- [x] MVP Scope & Roadmap
- [ ] Technical Architecture Document (TAD)
- [ ] API Contract / OpenAPI Spec
- [ ] UI/UX Wireframes (Figma link)
- [ ] Branding & Design System

---

## 🏗️ Phase 1: MVP Development (Sprint 1–6)

### Backend
- [ ] Project scaffolding (Laravel / Node.js)
- [ ] Database schema & migrations (ERD implementation)
- [ ] Authentication & RBAC (Super Admin, Owner, Kasir, Customer)
- [ ] Tenant/Merchant management (multi-tenancy)
- [ ] Menu management API
- [ ] Order management API
- [ ] Transaction & payment API (QRIS, Cash, Transfer)
- [ ] QR Code generation per table
- [ ] Customer OTP login
- [ ] Subscription/plan management API

### Frontend — Merchant Dashboard (Owner)
- [ ] Auth flow (login, register tenant)
- [ ] Dashboard overview (revenue, best sellers)
- [ ] Menu management UI
- [ ] Promotion management UI
- [ ] Sales analytics & reports
- [ ] Customer behavior insights UI

### Frontend — Kasir POS Interface
- [ ] POS order input screen
- [ ] Payment processing screen (QRIS / Cash / Transfer)
- [ ] Receipt print integration (thermal printer)
- [ ] Order queue/status view

### Frontend — Customer Ordering Page (QR Web App)
- [ ] QR scan → menu landing page
- [ ] Menu browsing (photo, price, desc)
- [ ] Cart & order flow
- [ ] OTP login (phone number)
- [ ] QRIS payment page
- [ ] Order status tracking

### Super Admin Dashboard
- [ ] Merchant monitoring
- [ ] Subscription & billing management
- [ ] Platform analytics

---

## 🧪 Phase 2: Testing & QA

- [ ] Unit tests (backend)
- [ ] Integration tests (API)
- [ ] End-to-end tests (customer ordering flow)
- [ ] POS hardware integration testing (printer, QRIS)
- [ ] Performance testing (concurrent orders)
- [ ] Security audit (RBAC, OTP, payment)

---

## 🚀 Phase 3: Launch Preparation

- [ ] Staging environment setup
- [ ] Production environment setup (cloud infra)
- [ ] Payment gateway onboarding (QRIS/Midtrans/Xendit)
- [ ] Merchant onboarding flow
- [ ] Documentation & help center
- [ ] Beta testing with pilot merchant

---

## 📈 Phase 4: Post-Launch

- [ ] Customer behavior analytics engine
- [ ] Personalized promotion engine
- [ ] Mobile app (cashier / owner)
- [ ] Multi-outlet support
- [ ] Loyalty/reward points system
- [ ] Transaction-based pricing (Pay as You Go) billing engine
- [ ] Advanced reporting & BI dashboard
