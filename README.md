# GreenBasket – Smart Grocery Marketplace & Delivery System (Client)

## Purpose
GreenBasket is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers can browse fresh groceries, filter by category, search products, manage their shopping cart, pay via Cash on Delivery or Stripe Checkout, and track orders in real time. Store Managers manage their assigned store's inventory and incoming orders, while Admins monitor platform analytics, store manager accounts, and payment transactions.

## Live URL
- **Live Website:** `https://your-client-url.vercel.app` *(Update after deploying to Vercel)*
- **Server API:** Configured via `NEXT_PUBLIC_API_URL` in `.env.local`

## Key Features
- **Responsive Storefront & Animations:** 3-slide animated hero carousel, featured products, special discount offers, why-choose-us highlights, how-it-works guide, and customer testimonials powered by Framer Motion.
- **Advanced Shop & Auth-Gated Details:** Category filters, search, sale filter, backend pagination, and protected product detail pages with post-login redirect.
- **Authentication & Role-Based Access:** Custom JWT + Google Social Login, password strength validation, Forgot Password flow, and persistent login across page reloads.
- **Shopping Cart & Stripe / COD Checkout:** Dynamic cart badge, quantity controls, delivery address form, Cash on Delivery, Stripe Checkout, and `/payment/success`, `/payment/cancel`, `/payment/fail` callback pages.
- **Role-Based Dashboards:**
  - **Admin Dashboard:** Dynamic KPIs, Recharts analytics, Store Manager activation/deactivation, role management, and filterable payment transactions.
  - **Store Manager Dashboard:** Store-scoped inventory KPIs, product CRUD modal, and order status updates.
  - **Customer Dashboard:** Order statistics, order history, order cancellation, and pending Stripe payment retry.
- **AI Grocery Shopping Assistant:** Floating Gemini-powered chat assistant for meal ideas, recipes, and product recommendations.

## Environment Variables
Create a `.env.local` file in `greenbasket-client/`:
```env
NEXT_PUBLIC_API_URL=https://your-server-url.vercel.app/api
```

## NPM Packages Used
- `next` (v16.5.3), `react` (v19.3.1), `react-dom` (v19.3.1)
- `axios` — HTTP client with JWT interceptor
- `framer-motion` — Viewport & hover animations
- `lucide-react` — Crisp UI icons
- `react-hot-toast` — Toast notifications
- `recharts` — Dashboard analytics charts
- `tailwindcss` — Utility-first responsive styling
