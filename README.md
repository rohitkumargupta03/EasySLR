# EasySLR Article Review Workspace

## Overview
This is a simplified Article Review Workspace built as an engineering assignment. It allows users inside organizations and projects to import research articles from PubMed-style Excel exports, and review/organize them in a table-driven workflow (filter, sort, search, and track review decisions).

## Quickstart

### Prerequisites
- Node.js (v18+)
- npm

### Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Create a `.env` file and add your Supabase PostgreSQL connection strings:
   ```bash
   DATABASE_URL="postgres://..."
   DIRECT_URL="postgres://..."
   NEXTAUTH_SECRET="your_secret"
   ```

3. **Push the database schema & Seed Data:**
   ```bash
   npx prisma db push
   npx prisma generate
   npx tsx prisma/seed.ts
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Login:**
   Open [http://localhost:3000](http://localhost:3000)
   Create a new account or login with a seeded user.

---

## Tech Stack & Architecture

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS
- **ORM / DB:** Prisma + PostgreSQL (Hosted on Supabase)
- **Auth:** Auth.js (NextAuth) - Secure credentials provider with bcryptjs password hashing
- **API:** tRPC - for end-to-end type safety with Next.js App Router
- **Validation:** Zod - for API input validation
- **File Parsing:** `xlsx` (SheetJS) on the server

### System Flow
- Single Next.js monolith deployment.
- Authentication checks happen server-side via NextAuth.
- tRPC middleware (`projectProcedure`) strictly enforces project-level access control on every mutation and query.
- File uploads are converted to Base64 in the browser, sent over tRPC, and parsed server-side to ensure security and robust validation.

---

## Testing

You can run the unit tests for the import validation logic and authorization flow using Vitest:
```bash
npm run test
```

---

## Tradeoffs & Assumptions

1. **PostgreSQL via Supabase:** The application strictly follows the assignment requirements and uses PostgreSQL for robust data persistence.
2. **tRPC File Uploads:** Because `multipart/form-data` is complex with tRPC, I chose to convert the `.xlsx` file to Base64 on the client and send it as a string to the server. For PubMed exports (< 5MB), this is performant enough and keeps the codebase simple.
3. **Data Validation:** Zod is used to strictly parse and type-check the Excel rows server-side.
4. **Auth Flow:** The application includes a fully functional Sign Up flow that hashes passwords using `bcryptjs`. It automatically provisions a Personal Workspace for new users.

## Time Spent & AI Usage

- **Timebox:** ~4 hours (Accelerated using AI agents)
- **AI Usage:** An autonomous AI coding agent (Google DeepMind Antigravity) was used to bootstrap the `create-next-app` environment, generate the Prisma models, write the tRPC routers, and scaffold the frontend UI in a single end-to-end pair-programming session.
