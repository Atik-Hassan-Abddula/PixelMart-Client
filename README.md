# PixelMart — Frontend

<p align="center">
  <strong>A Premium Digital Products Marketplace</strong>
</p>

<p align="center">
  Discover, Buy, and Sell Digital Products.
</p>

<p align="center">
  Next.js · React · TypeScript · Tailwind CSS
</p>

## Live Website

https://pixel-client-jade.vercel.app

## About

PixelMart is a modern digital marketplace where creators can sell digital products and customers can discover and purchase high-quality digital resources.

The frontend provides a responsive and premium user experience for Buyers, Sellers, and Administrators.

## Features

### Public Marketplace
- Premium Homepage
- Explore Digital Products
- Product Details
- Product Search and Filtering
- Product Categories
- Featured Products
- Trending Products
- Seller Profiles
- Verified Seller Badges
- Product Comparison
- Wishlist
- Shopping Cart

### Authentication
- Email and Password Authentication
- Better Auth Integration
- User Registration and Login
- Role-Based Navigation
- Protected Dashboard Pages

### Buyer Dashboard
- Purchase History
- Purchased Products
- Product Reviews
- Wishlist
- Profile Management

### Seller Dashboard
- Seller Overview
- Product Management
- Product Upload
- Sales Overview
- Earnings
- Customer Reviews
- Seller Verification

### Admin Dashboard
- Marketplace Overview
- User Management
- Seller Applications
- Seller Verification Reviews
- Product Management
- Order Management
- Payment Management
- Review Management

## Design System

PixelMart follows a premium, modern, minimal, and responsive visual identity.

### Typography

**Primary Font:** Inter

**Display Font:** Plus Jakarta Sans

Google Fonts:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
```

### Brand Colors

| Name | Hex |
|---|---|
| Primary Blue | #2563EB |
| Deep Blue | #1D4ED8 |
| Indigo | #4F46E5 |
| Violet | #7C3AED |
| Cyan | #06B6D4 |

### Light Theme

| Element | Color |
|---|---|
| Background | #F8FAFC |
| Surface | #FFFFFF |
| Primary Text | #0F172A |
| Secondary Text | #64748B |
| Border | #E2E8F0 |

### Dark Theme

| Element | Color |
|---|---|
| Background | #080D1A |
| Surface | #111827 |
| Primary Text | #F8FAFC |
| Secondary Text | #94A3B8 |
| Border | #263247 |

### UI Guidelines
- Clean and modern layouts.
- Consistent typography and spacing.
- Premium product cards.
- Subtle shadows and borders.
- Smooth hover interactions.
- Responsive navigation.
- Light and dark theme support.
- Accessible and readable interfaces.

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Better Auth
- Sonner
- Framer Motion (where used)

## Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/Atik-Hassan-Abddula/PixelMart-Client.git
```

### 2. Navigate to Project

```bash
cd PixelMart-Client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the required frontend environment variables according to the existing application configuration.

Never commit real secrets or private credentials.

### 5. Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

## Available Scripts

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run build | Build production application |
| npm run start | Start production server |
| npm run lint | Run ESLint |

## Project Structure

```text
client/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── layout/
│   │   ├── products/
│   │   ├── compare/
│   │   └── ui/
│   ├── lib/
│   └── ...
├── package.json
├── tsconfig.json
└── README.md
```

## Backend Integration

The frontend communicates with the separate PixelMart backend API.

Backend Repository:

https://github.com/Atik-Hassan-Abddula/PixelMart-Server

Backend Production URL:

https://pixelmart-server-orpin.vercel.app

## Responsive Design

PixelMart supports:
- Desktop
- Laptop
- Tablet
- Mobile

## Deployment

The frontend is deployed using Vercel.

Production Website:

https://pixel-client-jade.vercel.app

## Security

- Protected routes.
- Role-aware user interfaces.
- Secure authentication integration.
- No private credentials in source control.
- Backend authorization remains authoritative.

## License

This project is developed as a digital marketplace assignment and learning project.

---

<p align="center">
  <strong>PixelMart — Your Creative Digital Marketplace</strong>
</p>
