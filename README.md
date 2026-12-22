# ◈ PIXELMART CLIENT

### THE INTERFACE OF A NEW DIGITAL MARKETPLACE

<p align="center">
  <img src="https://img.shields.io/badge/PIXELMART-DIGITAL%20MARKETPLACE-2563EB?style=for-the-badge&labelColor=0B1220" alt="PixelMart"/>
</p>

<p align="center">
  <strong>Discover. Create. Sell. Experience.</strong>
  <br/>
  A modern digital marketplace interface built to connect buyers, creators, and administrators through one unified platform.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.2-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4.3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Better%20Auth-Authentication-111827?style=flat-square" alt="Better Auth"/>
  <img src="https://img.shields.io/badge/License-Private-64748B?style=flat-square" alt="Private"/>
</p>

---

## ◈ 01. PROJECT OVERVIEW

**PixelMart Client** is the frontend application of PixelMart, a digital marketplace designed to make discovering, purchasing, comparing, and selling digital products simple and accessible.

The application provides a unified experience for three primary user roles:

- **BUYER** — Discover products, manage purchases, maintain a wishlist, compare products, and interact with the marketplace.
- **SELLER** — Manage seller activities, access seller tools, submit verification applications, and monitor marketplace performance.
- **ADMIN** — Manage marketplace operations, users, seller applications, seller verification requests, and administrative activities.

The frontend communicates with an independently deployed backend API. It uses Next.js App Router for navigation, React for interactive interfaces, TypeScript for type safety, and reusable components for maintainable development.

### Project Information

| Property | Details |
|---|---|
| Project | PixelMart Client |
| Application Type | Digital Marketplace Frontend |
| Framework | Next.js |
| UI Library | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication | Better Auth |
| Backend | PixelMart Server |
| Deployment | Vercel |
| Repository | PixelMart-Client |

### Live Application

**[Open PixelMart](https://pixel-client-jade.vercel.app)**

---

## ✦ 02. CORE FEATURES

### 2.1 Marketplace Discovery

- Dynamic homepage sections.
- Hero carousel and promotional banners.
- Product search interface.
- Product categories.
- Featured products.
- Trending products.
- Featured creators.
- Special offers.
- Customer reviews.
- Frequently asked questions.
- AI-powered product recommendation interface.

### 2.2 Product Exploration

- Browse marketplace products.
- View individual product details.
- Reusable product cards.
- Product discovery interface.
- Product information and seller details.
- Product comparison functionality.
- Loading states for product pages.

### 2.3 Authentication

- User registration.
- User login.
- Dedicated admin login interface.
- Google authentication button.
- Authentication session hook.
- Guest-only route protection.
- Authenticated route protection.
- Role-aware navigation and dashboard access.

### 2.4 Shopping Experience

- Shopping cart.
- Cart state provider.
- Wishlist management.
- Product comparison.
- Checkout interface.
- Payment success page.
- Payment cancellation page.

### 2.5 Buyer Dashboard

- Buyer dashboard.
- Buyer account profile.
- Purchase-related marketplace functionality.
- Wishlist and cart integration.
- Product comparison access.

### 2.6 Seller Dashboard

- Seller dashboard.
- Seller profile management.
- Become a Seller workflow.
- Seller verification application.
- Verification status display.
- Seller verification resubmission after rejection.

### 2.7 Admin Dashboard

- Admin dashboard.
- User management interface.
- Seller verification management.
- Verification request review.
- Approval and rejection workflows.
- Dashboard statistics and reusable dashboard UI elements.

### 2.8 Seller Verification

PixelMart includes a dedicated seller verification interface.

Supported states:

| Status | Description |
|---|---|
| NOT_SUBMITTED | Seller has not submitted an application |
| PENDING | Application is waiting for admin review |
| APPROVED | Seller verification has been approved |
| REJECTED | Application has been rejected; eligible sellers can reapply |

The public product interface can display a Verified Seller indicator when the backend confirms an approved verification record.

### 2.9 Additional Experience

- AI chat interface.
- Floating AI assistant button.
- Responsive navigation.
- Responsive footer.
- Light and dark theme support.
- Toast notifications.
- Confirmation dialogs.
- Loading screens and skeletons.
- Route transition indicator.
- Custom not-found page.

---

## ◈ 03. TECHNOLOGY STACK

| Technology / Package | Purpose |
|---|---|
| Next.js 16.5.2 | Application framework and routing |
| React 19.3.1 | Component-based UI |
| TypeScript | Static type checking |
| Tailwind CSS 4.3.4 | Utility-first styling |
| Better Auth 1.7.30 | Authentication integration |
| Lucide React | Icons |
| Sonner 2.0.8 | Toast notifications |
| Radix UI Avatar | Accessible avatar primitives |
| Radix UI Dropdown Menu | Dropdown interactions |
| Radix UI Label | Accessible form labels |
| Radix UI Separator | UI separators |
| Radix UI Slot | Component composition |
| Class Variance Authority | Component variant management |
| clsx | Conditional class names |
| tailwind-merge | Tailwind class conflict handling |
| ESLint 10 | Code linting |
| TypeScript 5 | Development type checking |

---

## ◈ 04. COMPLETE PROJECT STRUCTURE

The following structure reflects the supplied `src/` directory.

```text
client/
│
├── public/
│   └── (Static assets, if present)
│
├── src/
│   │
│   ├── app/
│   │   ├── apple-icon.tsx
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   │   │
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   │
│   │   ├── about/
│   │   │   └── page.tsx
│   │   │
│   │   ├── admin/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   │
│   │   ├── become-a-seller/
│   │   │   └── page.tsx
│   │   │
│   │   ├── cart/
│   │   │   ├── loading.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── chat/
│   │   │   └── page.tsx
│   │   │
│   │   ├── checkout/
│   │   │   ├── cancel/
│   │   │   │   └── page.tsx
│   │   │   └── success/
│   │   │       └── page.tsx
│   │   │
│   │   ├── compare/
│   │   │   └── page.tsx
│   │   │
│   │   ├── contact/
│   │   │   └── page.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── loading.tsx
│   │   │   ├── admin/
│   │   │   │   └── page.tsx
│   │   │   ├── buyer/
│   │   │   │   └── page.tsx
│   │   │   ├── profile/
│   │   │   │   └── page.tsx
│   │   │   └── seller/
│   │   │       └── page.tsx
│   │   │
│   │   ├── faq/
│   │   │   └── page.tsx
│   │   │
│   │   ├── privacy/
│   │   │   └── page.tsx
│   │   │
│   │   ├── products/
│   │   │   ├── loading.tsx
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       ├── loading.tsx
│   │   │       └── page.tsx
│   │   │
│   │   ├── terms/
│   │   │   └── page.tsx
│   │   │
│   │   └── wishlist/
│   │       ├── loading.tsx
│   │       └── page.tsx
│   │
│   ├── components/
│   │   │
│   │   ├── ai/
│   │   │   ├── ai-chat.tsx
│   │   │   └── ai-floating-button.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── admin-login-form.tsx
│   │   │   ├── google-auth-button.tsx
│   │   │   ├── guest-only.tsx
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   └── require-auth.tsx
│   │   │
│   │   ├── cart/
│   │   │   ├── cart-page.tsx
│   │   │   └── cart-provider.tsx
│   │   │
│   │   ├── checkout/
│   │   │   └── checkout-success.tsx
│   │   │
│   │   ├── compare/
│   │   │   ├── compare-page.tsx
│   │   │   └── compare-provider.tsx
│   │   │
│   │   ├── contact/
│   │   │   └── contact-form.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── admin-dashboard.tsx
│   │   │   ├── admin-dashboard.tsx.bak
│   │   │   ├── admin-seller-verifications-panel.tsx
│   │   │   ├── buyer-dashboard.tsx
│   │   │   ├── dashboard-ui.tsx
│   │   │   ├── seller-dashboard.tsx
│   │   │   └── seller-verification-panel.tsx
│   │   │
│   │   ├── faq/
│   │   │   └── faq-page-content.tsx
│   │   │
│   │   ├── home/
│   │   │   ├── ai-recommendations.tsx
│   │   │   ├── featured-creators.tsx
│   │   │   ├── hero-carousel.tsx
│   │   │   ├── hero-search.tsx
│   │   │   ├── home-categories.tsx
│   │   │   ├── home-faq.tsx
│   │   │   ├── home-products.tsx
│   │   │   ├── home-reviews.tsx
│   │   │   ├── promotional-banners.tsx
│   │   │   ├── special-offers.tsx
│   │   │   └── trending-products.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── site-footer.tsx
│   │   │   └── site-header.tsx
│   │   │
│   │   ├── products/
│   │   │   ├── product-card.tsx
│   │   │   ├── product-detail.tsx
│   │   │   └── products-explorer.tsx
│   │   │
│   │   ├── profile/
│   │   │   ├── dashboard-profile-menu.tsx
│   │   │   ├── my-profile-page-client.tsx
│   │   │   └── my-profile-panel.tsx
│   │   │
│   │   ├── seller/
│   │   │   ├── become-seller-cta.tsx
│   │   │   └── become-seller-home-cta.tsx
│   │   │
│   │   ├── theme/
│   │   │   ├── app-toaster.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   │
│   │   ├── ui/
│   │   │   ├── alert.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── confirm-dialog.tsx
│   │   │   ├── dashboard-shell.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── initial-loading-screen.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── reveal.tsx
│   │   │   ├── route-transition-indicator.tsx
│   │   │   ├── section-heading.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── sonner.tsx
│   │   │
│   │   └── wishlist/
│   │       ├── wishlist-page.tsx
│   │       └── wishlist-provider.tsx
│   │
│   ├── hooks/
│   │   └── use-auth-session.ts
│   │
│   └── lib/
│       ├── auth-client.ts
│       ├── auth-routes.ts
│       ├── avatar.ts
│       ├── cart.ts
│       ├── compare.ts
│       ├── public-api.ts
│       ├── utils.ts
│       └── wishlist.ts
│
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
└── README.md
```

> **Note:** The supplied tree covers `src/`. Root-level entries such as `next.config.ts`, `eslint.config.mjs`, and `postcss.config.mjs` are shown as common project configuration locations; verify their exact presence in the repository.

---

## ◈ 05. DIRECTORY & FILE RESPONSIBILITIES

### 5.1 `src/app/` — Application Routing

This directory uses the Next.js App Router. Each `page.tsx` defines a route, while layouts and loading files provide shared UI and navigation behavior.

| File / Directory | Responsibility |
|---|---|
| `layout.tsx` | Root application layout and shared providers |
| `page.tsx` | Marketplace homepage |
| `globals.css` | Global styles and design foundation |
| `icon.svg` | Browser favicon |
| `apple-icon.tsx` | Apple touch icon |
| `loading.tsx` | Root loading UI |
| `not-found.tsx` | Custom not-found experience |
| `(auth)/` | Grouped authentication routes |
| `about/` | About page |
| `admin/login/` | Admin login page |
| `become-a-seller/` | Seller onboarding page |
| `cart/` | Shopping cart route |
| `chat/` | AI chat route |
| `checkout/` | Checkout result routes |
| `compare/` | Product comparison route |
| `contact/` | Contact page |
| `dashboard/` | Role-specific dashboards and profile |
| `faq/` | FAQ page |
| `privacy/` | Privacy policy |
| `products/` | Product discovery |
| `products/[id]/` | Dynamic product details |
| `terms/` | Terms and conditions |
| `wishlist/` | Wishlist route |

### 5.2 `src/components/` — Reusable UI

The components directory separates the interface by business feature.

| Directory | Main Responsibility |
|---|---|
| `ai/` | AI chat and floating assistant |
| `auth/` | Login, registration, authentication guards |
| `cart/` | Cart page and shared cart state |
| `checkout/` | Checkout success interface |
| `compare/` | Product comparison and comparison state |
| `contact/` | Contact form |
| `dashboard/` | Buyer, Seller and Admin dashboard interfaces |
| `faq/` | FAQ content |
| `home/` | Homepage sections |
| `layout/` | Site header and footer |
| `products/` | Product cards, details and explorer |
| `profile/` | Profile menu and profile editing interface |
| `seller/` | Seller calls to action |
| `theme/` | Theme provider, theme toggle and toast setup |
| `ui/` | Reusable design-system components |
| `wishlist/` | Wishlist page and shared wishlist state |

### 5.3 `src/components/home/`

| Component | Responsibility |
|---|---|
| `ai-recommendations.tsx` | AI product recommendation interface |
| `featured-creators.tsx` | Featured marketplace creators |
| `hero-carousel.tsx` | Homepage hero carousel |
| `hero-search.tsx` | Homepage product search |
| `home-categories.tsx` | Product category section |
| `home-faq.tsx` | Homepage FAQ section |
| `home-products.tsx` | Homepage product collection |
| `home-reviews.tsx` | Customer review section |
| `promotional-banners.tsx` | Promotional content |
| `special-offers.tsx` | Special offers section |
| `trending-products.tsx` | Trending product section |

### 5.4 `src/components/dashboard/`

| Component | Responsibility |
|---|---|
| `admin-dashboard.tsx` | Admin dashboard interface |
| `admin-seller-verifications-panel.tsx` | Admin seller verification review |
| `buyer-dashboard.tsx` | Buyer dashboard interface |
| `dashboard-ui.tsx` | Shared dashboard UI components |
| `seller-dashboard.tsx` | Seller dashboard interface |
| `seller-verification-panel.tsx` | Seller verification application interface |

### 5.5 `src/components/products/`

| Component | Responsibility |
|---|---|
| `product-card.tsx` | Reusable product card |
| `product-detail.tsx` | Individual product detail interface |
| `products-explorer.tsx` | Product browsing and exploration |

### 5.6 `src/components/ui/`

The UI directory contains reusable interface primitives and shared visual elements.

- `alert.tsx` — Alert components.
- `avatar.tsx` — Avatar UI.
- `badge.tsx` — Status and label badges.
- `button.tsx` — Reusable buttons.
- `card.tsx` — Card layouts.
- `confirm-dialog.tsx` — Confirmation dialogs.
- `dashboard-shell.tsx` — Dashboard layout shell.
- `dropdown-menu.tsx` — Dropdown menus.
- `empty-state.tsx` — Empty-state UI.
- `initial-loading-screen.tsx` — Initial loading screen.
- `input.tsx` — Form input.
- `label.tsx` — Form labels.
- `reveal.tsx` — Reveal-style UI component.
- `route-transition-indicator.tsx` — Navigation transition indicator.
- `section-heading.tsx` — Section headings.
- `separator.tsx` — Visual separators.
- `skeleton.tsx` — Loading placeholders.
- `sonner.tsx` — Toast UI integration.

### 5.7 `src/hooks/`

| File | Responsibility |
|---|---|
| `use-auth-session.ts` | Reusable authentication session hook |

### 5.8 `src/lib/`

| File | Responsibility |
|---|---|
| `auth-client.ts` | Better Auth client integration |
| `auth-routes.ts` | Authentication-related route helpers |
| `avatar.ts` | Avatar utilities |
| `cart.ts` | Cart-related utilities |
| `compare.ts` | Product comparison storage and utilities |
| `public-api.ts` | Public/backend API integration |
| `utils.ts` | Shared utility functions |
| `wishlist.ts` | Wishlist-related utilities |

---

## ◈ 06. APPLICATION ROUTES

The following routes are derived from the supplied App Router structure.

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/login` | User login |
| `/register` | User registration |
| `/admin/login` | Admin login |
| `/about` | About PixelMart |
| `/become-a-seller` | Seller onboarding |
| `/cart` | Shopping cart |
| `/chat` | AI chat |
| `/checkout/success` | Successful checkout result |
| `/checkout/cancel` | Cancelled checkout result |
| `/compare` | Product comparison |
| `/contact` | Contact page |
| `/dashboard/admin` | Admin dashboard |
| `/dashboard/buyer` | Buyer dashboard |
| `/dashboard/seller` | Seller dashboard |
| `/dashboard/profile` | Profile management |
| `/faq` | Frequently asked questions |
| `/privacy` | Privacy policy |
| `/products` | Product exploration |
| `/products/[id]` | Dynamic product details |
| `/terms` | Terms and conditions |
| `/wishlist` | Wishlist |

---

## ◈ 07. PRODUCT COMPARISON

PixelMart provides a product comparison experience that allows buyers to compare up to three products.

### Key Capabilities

- Add products to comparison.
- Remove individual products.
- Prevent duplicate selections.
- Limit comparison to three products.
- Persist selected product IDs in browser local storage.
- Retrieve current product information from the backend.
- Compare product details side by side.
- Handle unavailable products.
- Clear the comparison list.

### Comparison Data

The comparison interface supports fields such as:

- Product image and name.
- Effective and regular price.
- Discount information.
- Category.
- File type and file size.
- Rating and review count.
- Seller information.
- Sales information.
- Short description.

**Comparison route:** `/compare`

---

## ◈ 08. AUTHENTICATION & USER EXPERIENCE

The frontend integrates with Better Auth through a reusable authentication client and session hook.

### Authentication Components

- Login form.
- Registration form.
- Admin login form.
- Google authentication button.
- Guest-only guard.
- Authentication-required guard.
- Authentication session hook.

### Role-aware Experience

| Role | Dashboard |
|---|---|
| BUYER | `/dashboard/buyer` |
| SELLER | `/dashboard/seller` |
| ADMIN | `/dashboard/admin` |

The frontend uses role-aware UI and route flows. Actual access permissions must also be enforced by the backend API.

---

## ◈ 09. STATE & CLIENT-SIDE DATA

Reusable providers and utility modules help manage shared marketplace interactions.

| Feature | Main Files |
|---|---|
| Cart | `cart-provider.tsx`, `cart.ts` |
| Wishlist | `wishlist-provider.tsx`, `wishlist.ts` |
| Comparison | `compare-provider.tsx`, `compare.ts` |
| Authentication | `auth-client.ts`, `use-auth-session.ts` |
| API access | `public-api.ts` |
| Theme | `theme-provider.tsx`, `theme-toggle.tsx` |

---

## ◈ 10. UI DESIGN & RESPONSIVENESS

PixelMart's frontend is organized around reusable interface elements and consistent styling.

### Design Features

- Reusable cards and buttons.
- Shared dashboard components.
- Consistent section headings.
- Reusable badges and alerts.
- Light and dark theme support.
- Responsive navigation.
- Loading skeletons.
- Empty states.
- Confirmation dialogs.
- Toast notifications.
- Route transition feedback.

Tailwind CSS provides utility-based styling, while Radix UI primitives support accessible interface interactions.

---

## ◈ 11. PROJECT INSTALLATION

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- A running PixelMart backend API or the deployed backend

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Atik-Hassan-Abddula/PixelMart-Client.git
```

### Step 2 — Navigate to the Project

```bash
cd PixelMart-Client
```

### Step 3 — Install Dependencies

```bash
npm install
```

### Step 4 — Configure Environment Variables

Create a `.env.local` file in the client project root.

Add the frontend environment variables required by the application.

Example:

```env
NEXT_PUBLIC_API_URL=your_backend_api_url
```

> Check `src/lib/public-api.ts`, `src/lib/auth-client.ts`, and the backend configuration to confirm the exact variable names and required values. The example above is illustrative, not a verified complete environment configuration.

Never put private backend secrets, database credentials, or payment secret keys in frontend environment variables. Variables prefixed with `NEXT_PUBLIC_` can be exposed to browsers.

### Step 5 — Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## ◈ 12. AVAILABLE SCRIPTS

The following scripts are defined in the supplied `package.json`.

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

### Type Checking

TypeScript is installed in the project.

```bash
npx tsc --noEmit
```

---

## ◈ 13. BACKEND INTEGRATION

PixelMart Client communicates with the separate PixelMart Server API.

**Production Backend**

https://pixelmart-server-orpin.vercel.app

The backend is responsible for authoritative operations such as:

- Authentication and session validation.
- User roles and permissions.
- Product data.
- Seller operations.
- Seller verification.
- Order and payment processing.
- Reviews and administrative operations.
- AI recommendation processing.

The frontend displays and interacts with this data. It must not be treated as the authority for security-sensitive decisions.

---

## ◈ 14. DEPLOYMENT

PixelMart Client is deployed independently using Vercel.

**Production Website**

https://pixel-client-jade.vercel.app

### Deployment Checklist

- Configure the correct backend API URL.
- Add required frontend environment variables.
- Confirm authentication configuration and allowed origins.
- Verify backend CORS settings.
- Build the application successfully.
- Test direct route access and page reloads.
- Test authentication and role-aware navigation.
- Verify cart, wishlist and comparison behavior.
- Test responsive layouts on desktop and mobile.

---

## ◈ 15. REPOSITORY LINKS

| Resource | Link |
|---|---|
| Client Repository | [GitHub — PixelMart Client](https://github.com/Atik-Hassan-Abddula/PixelMart-Client) |
| Server Repository | [GitHub — PixelMart Server](https://github.com/Atik-Hassan-Abddula/PixelMart-Server) |
| Live Application | [PixelMart Website](https://pixel-client-jade.vercel.app) |
| Production API | [PixelMart Server](https://pixelmart-server-orpin.vercel.app) |

---

## ◈ 16. DEVELOPMENT PRINCIPLES

PixelMart Client follows these development principles:

1. **Component Reusability** — Reuse UI components across application features.
2. **Separation of Concerns** — Keep routes, components, hooks, and utilities organized.
3. **Type Safety** — Use TypeScript to reduce avoidable runtime errors.
4. **Responsive Design** — Support desktop, tablet, and mobile layouts.
5. **Consistent UI** — Maintain shared visual patterns.
6. **Backend Authority** — Treat the server as the source of truth for protected operations.
7. **Maintainability** — Organize code by feature and responsibility.

---

## ✦ 17. PROJECT VISION

PixelMart aims to provide a complete digital marketplace experience where buyers can discover useful digital products, sellers can build their businesses, and administrators can manage the platform through dedicated tools.

The client application is the user-facing layer of that experience—designed to make complex marketplace functionality feel simple, accessible, and consistent.

<p align="center">
  <strong>PIXELMART CLIENT</strong>
  <br/>
  <sub>One marketplace. Endless digital possibilities.</sub>
</p>

<p align="center">
  <a href="https://pixel-client-jade.vercel.app">Visit PixelMart</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Atik-Hassan-Abddula/PixelMart-Client">Explore the Repository</a>
</p>
