# EasySLR: High-Level Design (HLD)

## 1. System Overview
EasySLR is a robust, single-page application designed to help researchers manage systematic literature review workflows. This system allows users to seamlessly import research articles from PubMed-style Excel exports into specific projects, automatically detect duplicates, and systematically track review decisions (Include, Exclude, Maybe).

## 2. Architecture Pattern
The system is built as a **Client-Server Monolith** using **Next.js (App Router)**. This architecture minimizes network overhead and simplifies deployment while providing strict end-to-end type safety.

- **Frontend:** Next.js (React), Tailwind CSS
- **Backend API:** tRPC (TypeScript Remote Procedure Call)
- **Database:** PostgreSQL (Hosted on Supabase)
- **ORM:** Prisma
- **Authentication:** NextAuth.js (Credentials Provider)

## 3. Core Subsystems

### 3.1. Presentation Layer
- Built with React Server Components (RSC) and Client Components.
- Manages state, routing, and UI rendering.
- Integrates `react-toastify` for asynchronous user feedback and Next-Themes for Dark Mode support.

### 3.2. API & Transport Layer (tRPC)
- Acts as the bridge between the frontend and the database.
- Eliminates the need for traditional REST endpoints by sharing TypeScript types directly between the client and server.
- Handles input validation seamlessly using **Zod**.

### 3.3. Service Layer
- Encapsulates complex business logic, specifically the **Import Engine**.
- Handles Base64 file decoding, Excel parsing (via SheetJS), row validation, and duplicate detection before hitting the database.

### 3.4. Data Access Layer
- Uses **Prisma** to safely query and mutate PostgreSQL data.
- Ensures ACID compliance by using Prisma Transactions for bulk imports (e.g., committing an ImportBatch and Articles simultaneously).

## 4. Key Data Flows

### 4.1. Authentication Flow
1. User submits credentials via the UI.
2. NextAuth intercepts the request; `bcryptjs` verifies the hashed password against the database.
3. On success, an encrypted HTTP-only session cookie is set.

### 4.2. Article Import Flow
1. User uploads an `.xlsx` file on the client.
2. The file is converted to a Base64 string to avoid complex `multipart/form-data` handling over tRPC.
3. The tRPC `import.preview` mutation receives the string, decodes it into a Buffer, and passes it to the Import Service.
4. The service parses the Excel file, queries the database for existing PMIDs/DOIs within the project, and categorizes rows into `Valid`, `Duplicate`, and `Invalid`.
5. The preview report is returned to the client.
6. The user confirms the import, triggering the `import.commit` mutation which writes the valid articles to PostgreSQL via a transaction.

## 5. Security & Authorization
- **Session Management:** Handled entirely by NextAuth. Routes and API endpoints verify the session context.
- **Data Isolation (RBAC):** A custom tRPC middleware (`projectProcedure`) guarantees that a user can only query or mutate data for a Project if they possess an active `Membership` (e.g., REVIEWER or OWNER) within the parent Organization.

## 6. Scalability & Deployment
- The Next.js monolith is stateless and easily horizontally scalable on platforms like Vercel or AWS ECS.
- PostgreSQL handles concurrent transactions effectively. Prisma connection pooling can be enabled for high-traffic environments.
