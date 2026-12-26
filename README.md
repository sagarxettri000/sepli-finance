# SEPLI FINANCE

Private Group Finance Management System - Frontend Foundation (Phase 01).

## Overview

SEPLI FINANCE is a professional finance management application designed for a private group. Phase 01 establishes the complete frontend foundation with all required pages, reusable components, centralized mock data, and responsive layouts.

## Technology Stack

- Next.js 16 (App Router)
- React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- Lucide React icons
- React Hook Form + Zod (forms)
- TanStack Table (data tables)
- Recharts (charts)
- date-fns (date handling)
- Sonner (notifications)

## Installation

```bash
cd sepli-finance
bun install
```

## Development

```bash
bun run dev
```

Open http://localhost:3000 in your browser.

## Build

```bash
bun run build
```

## Deployment

The app is deployed on Vercel at:
- Production: https://sepli-finance.vercel.app
- GitHub: https://github.com/sagarxettri000/sepli-finance

## Lint

```bash
bun run lint
```

## Project Structure

```
sepli-finance/
├── public/
├── src/
│   ├── app/          # Next.js App Router pages
│   ├── components/   # Reusable UI components
│   ├── constants/    # Application constants
│   ├── lib/          # Utilities and formatting
│   ├── mocks/        # Centralized mock data
│   ├── styles/       # Design tokens
│   └── types/        # TypeScript type definitions
├── package.json
├── tsconfig.json
└── next.config.ts
```

## Pages

- `/login` - Administrator login
- `/dashboard` - Financial overview
- `/members` - Member management
- `/members/[id]` - Member details
- `/deposits` - Deposit management
- `/withdrawals` - Withdrawal management
- `/loans` - Loan management
- `/loans/[id]` - Loan details
- `/repayments` - Repayment management
- `/transactions` - Transaction history
- `/expenses` - Expense management
- `/reports` - Financial reports
- `/audit-logs` - Audit trail
- `/settings` - Application settings

## Known Limitations

- All data uses mock data by default. Connect to Supabase for real persistence.
- Authentication is demo-only. No real security guarantees.
- Financial calculations are illustrative mock values only.
- Export buttons produce demonstration alerts only.
- Audit logs are frontend mock data, not immutable backend records.

## Next Steps

Phase 02 will implement the production backend integration, including:
- Supabase database integration
- Real authentication and authorization
- Financial calculation engine
- Transaction persistence
- Production audit logging