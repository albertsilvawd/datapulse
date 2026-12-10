# DataPulse

DataPulse is a simple KPI dashboard for small business owners. It lets them record their sales and expenses, define the key numbers they want to follow, and see their progress in charts, without the cost or complexity of a full accounting tool.

- **Live app:** https://datapulse-ten.vercel.app
- **Repository:** https://github.com/albertsilvawd/datapulse

## Team Members

- Albert Vicente Santos Silva
- Onavino Tamarabrakemi Pre Ajenavi
- William Benjamin Francia Poma

## Features

- **Accounts:** sign up, log in, and log out with email and password (Auth.js v5). Protected pages redirect to `/login`.
- **Dashboard (`/dashboard`):** total sales, total expenses, net profit, and profit margin; monthly sales performance; expense categories; a sales vs. expenses chart; and the full transaction history.
- **Sales (`/sales`):** record, list, edit, and delete sales.
- **Expenses (`/expenses`):** record, list, edit, and delete expenses by category.
- **KPIs (`/kpis`):** create, list, and delete the KPIs a business wants to track (name, unit, target, weekly or monthly period).
- Empty states, loading states, and error messages for every form and list.
- Responsive layout for desktop and mobile.

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router, Server and Client Components, Route Handlers) with React 19 and TypeScript
- Tailwind CSS 4 and a custom design system in `app/globals.css`
- PostgreSQL on [Neon](https://neon.tech), using `@neondatabase/serverless`
- [Auth.js v5](https://authjs.dev) (Credentials provider) with bcrypt password hashing
- zod for input validation
- ESLint and Prettier for code quality and formatting
- Deployed on [Vercel](https://vercel.com)

## Project Structure

```
app/
  api/            Route Handlers (sales, expenses, kpis, health, auth)
  components/     Reusable UI components (forms, lists, rows, charts, header, footer)
  dashboard/      Dashboard page
  sales/          Sales page
  expenses/       Expenses page
  kpis/           KPIs page
  login/, signup/ Authentication pages
lib/
  data/           Database queries (business, sales, expenses, dashboard, finance data)
  actions/        Server Actions (sign up, log in, log out)
  db.ts           Database client
  definitions.ts  Shared TypeScript types
  validation.ts   Shared validation helpers
db/
  schema.sql      Table definitions
  seed.sql        Sample data
auth.config.ts    Auth.js settings shared by proxy.ts and auth.ts
auth.ts           Auth.js setup (Credentials provider)
proxy.ts          Protects private routes
```

## Getting Started

### Requirements

- Node.js 20 or later
- Access to the team's Vercel project (or your own Neon database)

### Setup

1. Clone the repository and install the dependencies:
   ```bash
   git clone https://github.com/albertsilvawd/datapulse.git
   cd datapulse
   npm install
   ```
2. Link the project and download the environment variables:
   ```bash
   vercel link
   vercel env pull .env.local
   ```
   Select the **datapulse** project when asked.
3. Make sure `.env.local` contains `DATABASE_URL` and `AUTH_SECRET`. See `.env.example` for the format. Never commit `.env.local`.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000. To check the database connection, open http://localhost:3000/api/health.

### Available scripts

| Script           | Description                     |
| ---------------- | ------------------------------- |
| `npm run dev`    | Starts the development server   |
| `npm run build`  | Creates a production build      |
| `npm run start`  | Runs the production build       |
| `npm run lint`   | Checks the code with ESLint     |
| `npm run format` | Formats all files with Prettier |

## Database

DataPulse uses PostgreSQL hosted on Neon through Vercel. The tables are already created on the shared database. To recreate them in a new database, run `db/schema.sql` and then `db/seed.sql` in the Neon SQL Editor.

### Data model

- **users**: id, name, email (unique), password_hash, created_at
- **businesses**: id, user_id → users, name, currency, created_at
- **sales**: id, business_id → businesses, date, amount, description, created_at
- **expenses**: id, business_id → businesses, date, amount, category, description, created_at
- **kpis**: id, business_id → businesses, name, unit, target_value, period (weekly/monthly), created_at

One user has many businesses, and one business has many sales, expenses, and KPIs. Deleting a business also deletes its related records.

Shared TypeScript types are in `lib/definitions.ts`, and the database client is in `lib/db.ts` (`import { sql } from '@/lib/db'`).

## Authentication

DataPulse uses Auth.js v5 with email and password (Credentials provider).

- Sign up at `/signup` and log in at `/login`. Passwords are hashed with bcrypt before they are saved.
- `/dashboard`, `/sales`, `/expenses`, and `/kpis` require login. This is handled by `proxy.ts` and `auth.config.ts`.
- `AUTH_SECRET` must be set in `.env.local` (see `.env.example`). Never commit it.
- Every signup also creates the user's first business.
- To read data safely, use the helpers in `lib/data/business.ts`. `getCurrentBusiness()` and `getOwnedBusiness(id)` always filter by the logged-in user, so a user cannot access another user's business records.
- Sessions expire after 1 hour without activity (`SESSION_MAX_AGE_SECONDS` in `auth.config.ts`). Each request renews the session, so active users stay signed in. After the timeout, protected pages redirect to `/login`.
- The session settings live in `auth.config.ts` because both `proxy.ts` and `auth.ts` use that file. If they were only in `auth.ts`, the proxy would renew the cookie with the default 30-day lifetime.

## API

All endpoints except `/api/health` require a logged-in user and only return or change data from that user's business. Requests without a session receive `401`.

| Method | Route                | Description                                                                                                                      | Success |
| ------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------- |
| GET    | `/api/health`        | Checks the database connection and lists the tables                                                                              | `200`   |
| GET    | `/api/sales`         | Lists the sales of the logged-in user's business (newest first)                                                                  | `200`   |
| POST   | `/api/sales`         | Creates a sale. Body: `{ "date": "YYYY-MM-DD", "amount": 850.5, "description": "optional" }`                                     | `201`   |
| PUT    | `/api/sales/[id]`    | Updates a sale. Same body as POST. Returns `404` if the sale does not exist or belongs to another business                       | `200`   |
| DELETE | `/api/sales/[id]`    | Deletes a sale of the logged-in user's business                                                                                  | `200`   |
| GET    | `/api/expenses`      | Lists the expenses of the logged-in user's business (newest first)                                                               | `200`   |
| POST   | `/api/expenses`      | Creates an expense. Body: `{ "date": "YYYY-MM-DD", "amount": 320, "category": "Supplies", "description": "optional" }`           | `201`   |
| PUT    | `/api/expenses/[id]` | Updates an expense. Same body as POST. Returns `404` if the expense does not exist or belongs to another business                | `200`   |
| DELETE | `/api/expenses/[id]` | Deletes an expense of the logged-in user's business                                                                              | `200`   |
| GET    | `/api/kpis`          | Lists the KPIs of the logged-in user's business (newest first)                                                                   | `200`   |
| POST   | `/api/kpis`          | Creates a KPI. Body: `{ "name": "Monthly revenue", "unit": "USD", "target_value": 5000, "period": "monthly" }` (target optional) | `201`   |
| DELETE | `/api/kpis?id=[id]`  | Deletes a KPI of the logged-in user's business. Returns `404` if the KPI does not exist or belongs to another business           | `200`   |

Invalid input returns `400` with an `error` message (for example, an invalid date or a negative amount). The business id is always taken from the session, never from the request body.

The forms and table rows on the Sales, Expenses, and KPIs pages are Client Components that call these Route Handlers, which read and write the database. Server Components call the same logic directly from `lib/data/`.

## Deployment

DataPulse is deployed on Vercel and connected to this GitHub repository.

1. Every merge into `main` triggers a new production deployment at https://datapulse-ten.vercel.app.
2. Pull requests get their own preview deployment, so changes can be tested before they are merged.
3. The production environment variables are set in **Vercel → Project → Settings → Environment Variables**:
   - `DATABASE_URL` (created by the Neon integration)
   - `AUTH_SECRET`
4. To deploy your own copy: import the repository in Vercel, add a Neon database from the Vercel Marketplace, set `AUTH_SECRET`, run `db/schema.sql` in the Neon SQL Editor, and deploy.

## Team Workflow

- Work is planned in a GitHub Project board with issues.
- Each change is made in a feature branch and merged into `main` through a pull request reviewed by another team member.
- `npm run lint` and `npm run build` must pass before a pull request is merged.

## Known Issues and Opportunities

- **One business per account:** every signup creates one business, and there is no screen yet to add more businesses or switch between them.
- **Currency settings:** each business has a currency (USD by default), but there is no settings page to change it yet.
- **KPIs:** KPIs can be created and deleted but not edited, and their targets are not yet compared with actual sales and expenses.
- **Reporting period:** the dashboard always shows all-time totals. A period filter (this month, last 30 days, this year) would make it more useful.
- **Long lists:** the sales and expenses tables show every record without pagination or search, which will get slow for businesses with many records.
- **Accounts:** there is no password reset or email verification yet.
- **Data import and export:** importing sales from a CSV file and exporting reports would save time for real users.
