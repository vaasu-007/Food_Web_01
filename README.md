# FoodWeb — Smart Food. Less Waste. More Sharing.

FoodWeb is a modern food-tech SaaS frontend application designed to help restaurants, hotels, supermarkets, hostels, and canteens manage food inventory, monitor expiry risks, forecast demand, and redistribute safe surplus food to verified NGOs.

> **Demo Notice:** This frontend application uses structured demo data and local React Context state to simulate authentication, AI expiry risk / demand forecasting, and donation workflows. API endpoints are prepared in `src/services/api.ts` for future FastAPI backend integration.

## Tech Stack
- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (forest green `#166534`, fresh green `#22C55E`, warm ivory `#FAF8F3`)
- **React Router DOM** (role-based protected routing)
- **Recharts** (analytics & demand forecasting charts)
- **Framer Motion** (subtle UI transitions)
- **React Hook Form** (validated forms)
- **Lucide React** (icons)

## Features & Portals
1. **Landing Page** (`/`) — Hero, clearly labeled demo statistics, core features, 5-step workflow, user categories, About, Contact, and Footer.
2. **Authentication** (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`) — Includes one-click demo role access for Donor, NGO/Receiver, and Admin.
3. **Donor / Business Dashboard** (`/donor/*`) — Overview analytics, Inventory Management, Add Product, AI Expiry Monitoring (with safety disclaimer), Demand Forecasting, Purchase Recommendations, Food Donations (with safety eligibility gate), Donation Requests, Waste Analytics (CSV export), Reports, and Settings.
4. **Receiver / NGO Dashboard** (`/receiver/*`) — Overview, Available Donations Marketplace, Search Food, My Requests, Approved Donations, 4-step Collection Tracking timeline, Donation History, Notifications, and Profile.
5. **Admin Dashboard** (`/admin/*`) — Role-restricted portal for user/business/NGO verification & suspension, donation & request monitoring, food categories, reports, and settings.

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Type-check & build for production
npm run build
```
