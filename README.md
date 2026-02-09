# Pulsecom - E-Commerce Sales & Operations Dashboard

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

> A modern, full-featured e-commerce dashboard built with cutting-edge technologies. Features real-time data visualization, role-based access control, and a responsive glassmorphism design. **Production-ready and portfolio-grade.**

---

## 🚀 Live Demo

**[🔗 View Live Application](https://pulsecom.satyamdas.site)** *(Configure Vercel URL after deployment)*

**Test Credentials:**

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| 👑 Owner | `owner@pulsecom.demo` | `demo1234` | Full access + team management |
| 🛡️ Admin | `admin@pulsecom.demo` | `demo1234` | Manage orders, products, inventory |
| 👷 Staff | `staff@pulsecom.demo` | `demo1234` | Process orders, update inventory |
| 👀 Viewer | `viewer@pulsecom.demo` | `demo1234` | Read-only + financial visibility |

---

## ✨ Key Features

### 📊 Dashboard & Analytics
- **Real-time KPI Cards** - Revenue, orders, customers, average order value
- **Today's Pulse** - Daily insights with vs-yesterday comparisons
- **Revenue Charts** - 7/30/90 day period toggle with trend analysis
- **Order Status Visualization** - Donut chart showing order distribution
- **Top Products** - Bar chart of best-selling items
- **Low Stock Alerts** - Inventory threshold warnings
- **Advanced Analytics** - 4 chart types, date range picker, customer segmentation

### 📦 Order Management
- Full order lifecycle tracking (pending → delivered)
- Order detail pages with item breakdown
- Customer information and shipping/billing addresses
- Order timeline with status change history
- Order status updates (Admin/Owner roles)
- Advanced filtering (status, date range, search)

### 🛍️ Product Catalog
- Grid and list view toggle
- Product variants with SKU management
- Detailed product pages with images
- Full product CRUD (Admin+ only)
- Stock level visibility
- Category filtering
- Product performance metrics in analytics

### 👥 Customer Management
- Customer database with order history
- Lifetime value (LTV) calculations
- Customer segmentation (VIP, New, At-risk, Regular)
- Order history and purchase patterns
- Contact information management
- Searchable customer directory

### 📈 Inventory Management
- Real-time stock level tracking
- Stock adjustment with reason selection
- Low stock threshold alerts
- Inventory movement history log
- Category-based organization
- Admin-only inventory controls
- Stock constraint validation

### 💰 Financial Reports (Owner/Viewer Only)
- Revenue aggregation and trends
- Period comparison analysis
- Expense tracking with categories
  - Rent, Utilities, Marketing, Shipping, Payroll, Supplies, Software
- Profit & Loss (P&L) overview
- Owner-only expense creation
- Financial visualization charts

### ⚙️ Settings & Team Management
- User profile editing
- Dark/Light theme toggle with persistence
- Team member management (Owner only)
- Role change functionality
- User activate/deactivate controls
- Theme preferences storage

### 🎨 Design & UX
- **Glassmorphism Design** - Modern cards with backdrop blur effects
- **Dark/Light Modes** - Complete theme system with CSS variables
- **Responsive Layout** - Desktop sidebar (240px) + mobile bottom navigation
- **Purple Accent Theme** - #8B5CF6 primary color throughout
- **Smooth Animations** - Page transitions and interactive elements
- **Mobile-First** - Fully responsive on all devices
- **Touch-Friendly** - Large buttons and spacing for mobile

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        VERCEL                                │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              Next.js 16 (App Router)                    ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐  ││
│  │  │  Pages (14)  │ │ Components   │ │  Custom      │  ││
│  │  │              │ │    (70)      │ │  Hooks (10)  │  ││
│  │  └──────────────┘ └──────────────┘ └──────────────┘  ││
│  │                                                       ││
│  │           TypeScript Strict Mode • RLS Auth          ││
│  └─────────────────────────────────────────────────────────┘│
└────────────────────────┬─────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE (PostgreSQL)                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │   Auth       │ │  Database    │ │     RLS      │        │
│  │  (4 roles)   │ │  (11 tables) │ │  (Security)  │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                              │
│   • Row Level Security on all tables                         │
│   • Real-time subscriptions enabled                          │
│   • PostgreSQL advanced features                             │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16, React 19 | Modern full-stack framework with App Router |
| **Language** | TypeScript 5 | Type-safe development in strict mode |
| **Styling** | Tailwind CSS 4 | Utility-first CSS with custom theme |
| **UI Components** | Radix UI + shadcn/ui | Accessible, unstyled component library |
| **Charts** | Recharts | React chart library for data visualization |
| **Backend** | Supabase | PostgreSQL database with Auth & RLS |
| **Icons** | Lucide React | 560+ high-quality SVG icons |
| **Theme** | next-themes | Dark/light mode management |
| **Notifications** | Sonner | Toast notifications system |
| **Dates** | date-fns | Date utility library |
| **Deployment** | Vercel | Edge functions + CDN |

---

## 📋 Project Statistics

| Metric | Count |
|--------|-------|
| **TypeScript Files** | 125 |
| **Lines of Code** | 17,500+ |
| **React Components** | 70 |
| **Pages/Routes** | 14 |
| **Custom Hooks** | 10 |
| **Database Tables** | 11 |
| **Migrations** | 9 |
| **RLS Policies** | 20+ |
| **Seed Data Rows** | 1000+ |
| **Build Size** | ~200KB gzipped |
| **TypeScript Errors** | 0 |
| **Build Status** | ✅ Passing |

---

## 🔐 Role-Based Access Control

**Fine-grained permissions enforced via Supabase Row Level Security:**

| Feature | Owner | Admin | Staff | Viewer |
|---------|:-----:|:-----:|:-----:|:------:|
| **Dashboard** | ✅ Full | ✅ Full | ✅ Limited | ✅ Limited |
| **Orders** | ✅ Full | ✅ Full | ✅ View/Process | ✅ View |
| **Products** | ✅ Full | ✅ Full | ✅ View | ✅ View |
| **Customers** | ✅ Full | ✅ Full | ✅ View | ✅ View |
| **Inventory** | ✅ Full | ✅ Full | ✅ Update | ✅ View |
| **Analytics** | ✅ Full | ✅ Full | ❌ — | ✅ View |
| **Finances** | ✅ Full | ❌ — | ❌ — | ✅ View |
| **Settings** | ✅ Full+Team | ✅ Profile | ✅ Profile | ✅ Profile |

**RLS Policies:**
- All data access controlled at the database level
- No frontend-only authorization
- Viewer role has special access to finances
- Owner has team management privileges

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- npm or pnpm
- Git
- Supabase account ([Sign up free](https://supabase.com/))

### Quick Start (5 minutes)

#### 1. Clone & Install

```bash
git clone https://github.com/stymds/pulsecom.git
cd pulsecom

npm install
# or
pnpm install
```

#### 2. Setup Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these values from **Supabase Dashboard** → **Settings** → **API**

#### 3. Setup Database

Run migrations in Supabase SQL Editor:

```bash
# Copy & paste each migration file in order:
# supabase/migrations/001_initial_schema.sql
# supabase/migrations/002_auth_trigger.sql
# ... (through 009_revenue_payment_status.sql)
```

**Success Check:** You should see 11 tables in Table Editor

#### 4. Import Seed Data

In Supabase Table Editor, import CSV files:
- `supabase/seed/categories.csv`
- `supabase/seed/products.csv`
- `supabase/seed/product_variants.csv`
- `supabase/seed/customers.csv`
- `supabase/seed/expenses.csv`

Or use the SQL import script: `supabase/seed/import_seed_data.sql`

#### 5. Create Demo Users

In Supabase **Authentication** → **Users**, add 4 users:

| Email | Password |
|-------|----------|
| owner@pulsecom.demo | demo1234 |
| admin@pulsecom.demo | demo1234 |
| staff@pulsecom.demo | demo1234 |
| viewer@pulsecom.demo | demo1234 |

Then insert profiles with roles:

```sql
INSERT INTO profiles (id, email, name, role, is_active) VALUES
  ('USER_ID_1', 'owner@pulsecom.demo', 'Owner Demo', 'owner', true),
  ('USER_ID_2', 'admin@pulsecom.demo', 'Admin Demo', 'admin', true),
  ('USER_ID_3', 'staff@pulsecom.demo', 'Staff Demo', 'staff', true),
  ('USER_ID_4', 'viewer@pulsecom.demo', 'Viewer Demo', 'viewer', true);
```

#### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Welcome!** You should see the login page. Test with any demo account.

---

## 📁 Project Structure

```
pulsecom/
├── src/
│   ├── app/
│   │   ├── (auth)/                    # Auth pages
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── forgot-password/page.tsx
│   │   ├── (dashboard)/               # Dashboard pages (protected)
│   │   │   ├── page.tsx               # Main dashboard
│   │   │   ├── analytics/page.tsx
│   │   │   ├── customers/
│   │   │   ├── finances/page.tsx
│   │   │   ├── inventory/page.tsx
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   ├── settings/page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── dashboard-shell.tsx    # Responsive layout shell
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── auth/callback/page.tsx
│   ├── components/
│   │   ├── dashboard/                 # 7 dashboard widgets
│   │   ├── orders/                    # 5 order components
│   │   ├── products/                  # 6 product components
│   │   ├── customers/                 # 4 customer components
│   │   ├── inventory/                 # 4 inventory components
│   │   ├── analytics/                 # 9 analytics components
│   │   ├── finances/                  # 5 finance components
│   │   ├── layout/                    # 5 layout components
│   │   ├── shared/                    # 6 shared utilities
│   │   └── ui/                        # 17+ shadcn/ui components
│   ├── hooks/                         # 10 custom data hooks
│   │   ├── use-analytics.ts
│   │   ├── use-products.ts
│   │   ├── use-orders.ts
│   │   ├── use-customers.ts
│   │   ├── use-inventory.ts
│   │   ├── use-expenses.ts
│   │   ├── use-user.ts
│   │   ├── use-notifications.ts
│   │   ├── use-activity-log.ts
│   │   └── use-financial-summary.ts
│   ├── lib/
│   │   ├── supabase/                  # 6 Supabase utilities
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   ├── middleware.ts
│   │   │   ├── queries.ts
│   │   │   ├── auth-listener.ts
│   │   │   └── visibility-handler.ts
│   │   ├── constants.ts               # Demo accounts, routes
│   │   ├── utils.ts                   # Utility functions
│   │   ├── fetch-utils.ts
│   │   └── toast.ts
│   ├── types/
│   │   ├── database.ts                # Supabase schema types
│   │   └── index.ts
│   └── middleware.ts                  # Auth middleware
├── supabase/
│   ├── migrations/                    # 9 SQL migration files
│   └── seed/                          # CSV data + import script
├── public/                            # Static assets
├── .env.example                       # Environment template
├── next.config.ts
├── tsconfig.json                      # TypeScript config
├── tailwind.config.ts                 # Tailwind theme
├── components.json                    # shadcn config
├── package.json
└── README.md
```

---

## 🛠️ Development

### Available Commands

```bash
# Start development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Type checking (if configured)
npm run type-check
```

### Development Workflow

```bash
# 1. Create a new branch
git checkout -b feature/your-feature-name

# 2. Make changes
# Edit files...

# 3. Test locally
npm run dev

# 4. Commit changes
git add .
git commit -m "feat: add your feature"

# 5. Push and create PR
git push origin feature/your-feature-name
```

### Code Quality

- ✅ **TypeScript Strict Mode** - Enabled globally
- ✅ **ESLint** - Code linting configured
- ✅ **Tailwind CSS** - Utility-first styling
- ✅ **Named Exports** - Consistent export pattern
- ✅ **Component Separation** - Data hooks separate from UI

---

---

## 🔒 Security

### Row Level Security (RLS)

All data access is controlled at the PostgreSQL level via Row Level Security policies:

- **Profiles** - Users can view all, only owners can modify
- **Products** - Staff+ can view, admin+ can modify
- **Orders** - Staff+ can view, admin+ can modify
- **Expenses** - Owner/viewer only
- **Activity Logs** - Role-based visibility

### Authentication

- Supabase Auth with email/password
- Session management with auto-refresh
- Protected routes via middleware
- Type-safe auth context

### No Hardcoded Secrets

- All credentials in `.env.local` (ignored by git)
- `.env.example` provided as template
- Environment variables validated at runtime

---


## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards

- Follow existing code style
- Add TypeScript types for all functions
- Write meaningful commit messages
- Test your changes locally before pushing

---

## 🐛 Known Issues & Troubleshooting

### App won't start
```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run dev
```

### Login fails
- Verify users exist in Supabase Authentication
- Check profile records in profiles table
- Ensure user emails match between auth and profiles

### No data showing
- Verify seed data was imported
- Check browser console for errors (F12)
- Verify RLS policies are enabled

### Deployment issues
- Check Vercel build logs
- Verify environment variables are set
- Ensure both NEXT_PUBLIC_ variables are present

---


## 👤 About

**Pulsecom** is a portfolio project showcasing modern full-stack development with:

- Next.js 16 & React 19
- TypeScript strict mode
- Tailwind CSS v4
- Supabase with RLS
- Production-grade architecture
- Role-based access control
- Real-time data visualization

Built with attention to code quality, security, and user experience.

---

## 📞 Contact & Support

- **GitHub Issues** - [Report bugs or request features](https://github.com/yourusername/pulsecom/issues)
- **Email** - your.email@example.com
- **Portfolio** - [Your portfolio website](https://satyamdas.site)

---

## 🙏 Acknowledgments

- [Vercel](https://vercel.com) - Next.js and deployment
- [Supabase](https://supabase.com) - Backend and database
- [shadcn/ui](https://ui.shadcn.com/) - Component library
- [Recharts](https://recharts.org/) - Data visualization
- [Tailwind CSS](https://tailwindcss.com/) - Styling

---

<div align="center">

**[Live Demo](https://pulsecom.satyamdas.site)** • **[GitHub](https://github.com/stymds/pulsecom)** • **[Issues](https://github.com/stydmds/pulsecom/issues)**

Made with ❤️ using Next.js, React, and Supabase

</div>
