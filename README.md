# GreenBasket – Smart Grocery Marketplace & Delivery System (Client)

## Purpose
GreenBasket is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers can browse fresh groceries, filter by category, search products, manage their shopping cart, pay via Cash on Delivery or Stripe Checkout, and track orders in real time. Store Managers manage their assigned store's inventory and incoming orders, while Admins monitor platform analytics, store manager accounts, and payment transactions.

## Live URL & Repositories
- **Live Website:** `https://greenbasket-client-vbs7.vercel.app`
- **Server API:** `https://greenbasket-server-omega.vercel.app/api`
- **Client Repository:** `https://github.com/imakashdey/greenbasket-client`
- **Server Repository:** `https://github.com/imakashdey/greenbasket-server`

## Demo Credentials
| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@greenbasket.com` | `Admin123` |
| **Store Manager** | `freshmart.manager@greenbasket.com` | `Manager123` |

## Key Features
- **Responsive Storefront & Animations:** 3-slide animated hero carousel, featured products, special discount offers, why-choose-us highlights, how-it-works guide, and customer testimonials powered by Framer Motion.
- **Advanced Shop & Auth-Gated Details:** Category filters, search, price sorting, sale filter, backend pagination, and protected product detail pages with post-login redirect.
- **Authentication & Role-Based Access:** Custom JWT + Google OAuth Login, password strength validation, Forgot Password flow, photo upload, and persistent login across page reloads.
- **Shopping Cart & Stripe / COD Checkout:** Slide-over Cart Drawer with backdrop blur, dynamic cart badge, quantity controls, delivery address form, Cash on Delivery, Stripe Checkout, and `/payment/success`, `/payment/cancel`, `/payment/fail` callback pages.
- **Role-Based Dashboards:**
  - **Admin Dashboard:** Dynamic KPIs, Recharts analytics, Store Manager activation/deactivation, role management, and filterable payment transactions.
  - **Store Manager Dashboard:** Store-scoped inventory KPIs, product CRUD modal with image upload, and order status updates.
  - **Customer Dashboard:** Order statistics, recent orders, slide-over live order tracking timeline, order cancellation, pending Stripe payment retry, and profile management.
- **AI Grocery Shopping Assistant:** Floating Gemini-powered chat assistant (`Ask AI`) for meal ideas, recipes, and product recommendations.

## Environment Variables
Create a `.env.local` file in `greenbasket-client/`:
```env
NEXT_PUBLIC_API_URL=https://greenbasket-server-omega.vercel.app/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

## NPM Packages Used
- `next` (v16.5.3), `react` (v19.3.1), `react-dom` (v19.3.1)
- `axios` — HTTP client with JWT interceptor
- `framer-motion` — Viewport, drawer, and hover animations
- `lucide-react` — Crisp UI icons
- `react-hot-toast` — Toast notifications
- `recharts` — Dashboard analytics charts
- `tailwindcss` — Utility-first responsive styling & pure black dark mode
