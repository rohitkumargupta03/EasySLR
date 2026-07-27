# EasySLR: Low-Level Design (LLD)

## 1. Database Schema (Prisma)
The database strictly enforces referential integrity between users, their organizational memberships, projects, and imported articles.

### 1.1 Core Entities
- **User**: Represents a registered user. Holds `email`, `password` (bcrypt hash), and `name`.
- **Organization**: A top-level container for workspaces.
- **OrgMembership**: Maps a `User` to an `Organization` with a specific role (`OWNER`, `ADMIN`, `MEMBER`).
- **Project**: Represents a specific Systematic Literature Review workspace. Belongs to an `Organization`.
- **ProjectMembership**: Maps a `User` to a `Project` with a specific role (`OWNER`, `REVIEWER`).

### 1.2 Import & Article Entities
- **ImportBatch**: Tracks an individual Excel upload. Holds metadata: `fileName`, `totalRows`, `validRows`, `duplicateRows`, `invalidRows`.
- **Article**: Represents a single parsed row from a PubMed export. Stores metadata like `pmid`, `doi`, `title`, `authors`, etc. Belongs to a `Project` and an `ImportBatch`.
- **ArticleReview**: A 1-to-1 extension of `Article`. Tracks the review decision (`INCLUDE`, `EXCLUDE`, `MAYBE`, `UNREVIEWED`). Maps back to the `User` (reviewer) who made the decision.

## 2. tRPC Routers

### 2.1 Router Architecture
All routers are composed using `createTRPCRouter` and secured using custom middlewares:
- `protectedProcedure`: Requires a valid NextAuth session.
- `orgProcedure`: Verifies the user has a membership in the specified `orgId`.
- `projectProcedure`: Verifies the user has a membership in the specified `projectId`.

### 2.2 Available Endpoints
- **`user` router**: `signUp` (hashes password and automatically provisions a personal organization and project workspace).
- **`project` router**: `list` (fetch projects for an org), `get` (fetch a specific project).
- **`article` router**: `list` (paginated fetch with search and status filtering), `updateReview` (upsert an ArticleReview record).
- **`import` router**: 
  - `preview`: Decodes Base64 Excel, parses with SheetJS, and returns a categorized report.
  - `commit`: Receives valid rows and commits them to the database within a Prisma `$transaction`.

## 3. Data Validation & Import Engine
The Import Engine is housed in `server/services/importService.ts`.

### 3.1 Validation Rules
- **Missing Data**: Rows without a `Title` or missing both `DOI` and `PMID` are marked `Invalid`.
- **Type Checking**: `Publication Year` is strictly checked (e.g. between 1800 and 2100).

### 3.2 Deduplication Strategy
1. The service queries PostgreSQL for all existing `pmid` and `doi` values within the target `projectId`.
2. These values are loaded into a JavaScript `Set` (`existingKeys`).
3. As the Excel rows are iterated, a unique key (`doi || pmid`) is generated for each row.
4. If the key exists in `existingKeys` OR has already been seen in the current file iteration (`seenInFile`), the row is marked as `Duplicate`.
5. Otherwise, it is marked as `Valid` and added to `seenInFile`.

## 4. Frontend Component Structure

### 4.1 Layouts
- **RootLayout**: Wraps the app in `SessionProvider`, `TRPCReactProvider`, `ThemeProvider` (Next-Themes for Dark Mode), and `ToastContainer` (React Toastify).
- **DashboardLayout**: Renders the persistent `<Header>` (with `<UserNav>` and `<ThemeToggle>`) across authenticated routes.

### 4.2 Pages
- `/sign-in` & `/sign-up`: Forms wired to `next-auth` and tRPC mutations. Uses Lucide icons and input validation.
- `/dashboard`: Lists organizations and projects.
- `/orgs/[orgId]/projects/[projectId]`: The core review workspace. Renders a robust table with pagination, search, and status filtering. 
- `/orgs/[orgId]/projects/[projectId]/import`: The import interface. Handles client-side Base64 conversion and renders the Valid/Duplicate/Invalid preview cards dynamically based on the tRPC preview response.
