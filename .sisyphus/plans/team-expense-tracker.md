# Team Expense Tracking System (团队记账系统)

## TL;DR

> **Quick Summary**: Build a mobile-first team expense tracking web app with unlimited ledgers, per-ledger password protection, multi-currency support, and settlement (清账) functionality that preserves complete history.
> 
> **Deliverables**:
> - Next.js 14+ App Router project with Prisma/MySQL/Tailwind
> - Database schema with Ledger, Entry, Settlement models
> - Full CRUD API routes for all entities
> - Mobile-responsive UI pages: Home, Ledger Detail, Auth, History
> - Per-ledger cookie-based password protection
> - Settlement feature with entry snapshots and per-person calculations
> - TDD test suite with Vitest
> 
> **Estimated Effort**: Large (3-5 days)
> **Parallel Execution**: YES - 4 waves
> **Critical Path**: Task 1 → Task 2 → Task 4 → Task 8 → Task 11 → Task 14

---

## Context

### Original Request
Build a Team Expense Tracking System (团队记账系统) for mobile-first use. Features include unlimited ledgers with optional password protection, multi-currency expense entries (CNY, USD, VND, EUR, JPY, GBP, THB, KRW), settlement (清账) that calculates per-person shares, and history preservation.

### Interview Summary
**Key Discussions**:
- **Test Strategy**: TDD with Vitest - write tests first for all features
- **Settlement Snapshot**: Store complete entry objects in JSON field for self-contained history
- **Default Currency**: Ledger has default currency + last-used entry currency overrides for UX
- **Default Participants**: Each entry has its own participantCount, defaults to last entry's value (or 1 for first)
- **Settlement Behavior**: Mark entries with `settled_at` field, keep them in place (not deleted)
- **Mixed Currencies**: Same ledger CAN have entries in multiple currencies (e.g., USD + CNY mixed)
- **Settlement Grouping**: Settlement groups by currency — NO cross-currency conversion. Each currency shows its own totals
- **Per-Person Calculation**: For each currency: `perPersonAmount = Σ(entry.amount / entry.participantCount)`
- **Auth Model**: Per-ledger passwords only, no global site auth, no user accounts
- **Cookie Signing**: Cookies signed with AUTH_SECRET env var using HMAC-SHA256

**Research Findings**:
- Use `Decimal @db.Decimal(19, 4)` for money (supports currencies with small units like VND)
- Prisma `Json` type maps to MySQL JSON (requires MySQL 5.7+)
- Next.js `cookies()` from `next/headers` + middleware for route protection
- Server Actions with `revalidatePath` for form CRUD operations

### Self-Analysis (Gap Review)
**Identified Gaps** (addressed in plan):
- Edge case: What happens when all entries are settled? → UI shows "No unsettled entries" state
- Edge case: Editing an already-settled entry? → Prevent edits, show read-only state
- Edge case: Password change after auth? → Invalidate cookies, require re-auth
- Missing: Environment variable setup for DATABASE_URL → Added to Task 1
- Missing: Prisma generate in dev workflow → Added to Task 2
- Missing: Error handling patterns → Added standardized error responses
- Missing: Loading states for mobile UX → Added to UI tasks

---

## Work Objectives

### Core Objective
Create a production-ready, mobile-first expense tracking web application that enables teams to manage shared expenses across multiple ledgers with clear settlement workflows and complete history preservation.

### Concrete Deliverables
1. `/` - Home page: List and create ledgers
2. `/ledger/[id]` - Ledger detail: View entries, add expenses, perform settlement
3. `/ledger/[id]/auth` - Password entry page for protected ledgers
4. `/ledger/[id]/history` - Settlement history with expandable snapshots
5. `/api/ledgers/**` - Full CRUD API endpoints
6. `/api/entries/**` - Full CRUD API endpoints
7. `/api/settlements/**` - Create settlement endpoint
8. `middleware.ts` - Per-ledger password protection
9. Prisma schema with migrations
10. Vitest test suite (unit + integration)

### Definition of Done
- [ ] `bun test` passes all tests (>80% coverage on business logic)
- [ ] `bun run build` succeeds with no TypeScript errors
- [ ] All pages render correctly on mobile viewport (375px width)
- [ ] Can create ledger, add entries, perform settlement, view history
- [ ] Password-protected ledgers redirect to auth page
- [ ] Settlement calculates correct per-person share grouped by currency
- [ ] Mixed-currency ledger settles correctly with per-currency breakdown

### Must Have
- Unlimited ledger creation with optional password
- Multi-currency support (8 currencies minimum)
- Expense entries with amount, description, currency, participant count
- Settlement creates snapshot, marks entries as settled
- Per-person share calculation on settlement **grouped by currency**
- Mixed currencies per ledger (no conversion, grouped totals)
- Description auto-complete from history
- Default currency (ledger default + last-used override)
- Default participantCount (last-used per ledger, first entry defaults to 1)
- Mobile-responsive UI (primary use case is phone)
- Edit/delete entries (only unsettled entries)
- View all past settlements with per-currency breakdowns

### Must NOT Have (Guardrails)
- ❌ NO currency conversion or exchange rates
- ❌ NO user accounts or registration system
- ❌ NO global site-wide authentication
- ❌ NO export functionality (PDF, CSV, etc.)
- ❌ NO i18n/multi-language UI (content can be any language, UI is English)
- ❌ NO analytics or reporting dashboards
- ❌ NO push notifications
- ❌ NO offline/PWA support
- ❌ NO over-abstraction (keep components simple, no generic "Entity" patterns)
- ❌ NO premature optimization (simple queries first, optimize if needed)
- ❌ NO excessive error handling beyond user-facing validation

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: NO (greenfield)
- **User wants tests**: TDD with Vitest
- **Framework**: Vitest + @testing-library/react

### TDD Workflow

Each TODO follows RED-GREEN-REFACTOR:

**Task Structure:**
1. **RED**: Write failing test first
   - Test file: `[path].test.ts` or `[path].test.tsx`
   - Test command: `bun test [file]`
   - Expected: FAIL (test exists, implementation doesn't)
2. **GREEN**: Implement minimum code to pass
   - Command: `bun test [file]`
   - Expected: PASS
3. **REFACTOR**: Clean up while keeping green
   - Command: `bun test [file]`
   - Expected: PASS (still)

### Test Categories
| Category | Location | Focus |
|----------|----------|-------|
| Unit | `lib/__tests__/` | Pure functions, utilities, calculations |
| Integration | `app/api/__tests__/` | API route handlers with mocked Prisma |
| Component | `components/__tests__/` | React components with Testing Library |
| E2E | Manual | Browser verification via dev server |

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately - Foundation):
├── Task 1: Project initialization (Next.js + deps)
├── Task 2: Prisma schema + migration
└── Task 3: Test infrastructure setup (Vitest)

Wave 2 (After Wave 1 - Core Lib + API):
├── Task 4: Core lib utilities (prisma client, auth, session, currency)
├── Task 5: Ledger API routes + tests
├── Task 6: Entry API routes + tests
└── Task 7: Settlement API routes + tests

Wave 3 (After Wave 2 - Middleware + UI Foundation):
├── Task 8: Middleware for password protection
├── Task 9: Shared UI components (layout, forms, buttons)
└── Task 10: Home page (ledger list/create)

Wave 4 (After Wave 3 - Feature Pages):
├── Task 11: Ledger detail page (entries + add expense)
├── Task 12: Auth page (password entry)
├── Task 13: Settlement history page
└── Task 14: Polish + integration testing

Critical Path: Task 1 → Task 2 → Task 4 → Task 8 → Task 11 → Task 14
Parallel Speedup: ~50% faster than sequential
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|---------------------|
| 1 | None | 2, 3, 4, 5, 6, 7, 8, 9, 10 | None |
| 2 | 1 | 4, 5, 6, 7 | 3 |
| 3 | 1 | 5, 6, 7 (tests) | 2 |
| 4 | 2 | 5, 6, 7, 8, 10, 11 | 3 |
| 5 | 2, 3, 4 | 10 | 6, 7 |
| 6 | 2, 3, 4 | 11 | 5, 7 |
| 7 | 2, 3, 4 | 11, 13 | 5, 6 |
| 8 | 4 | 11, 12 | 9, 10 |
| 9 | 1 | 10, 11, 12, 13 | 8 |
| 10 | 4, 5, 9 | None | 8 |
| 11 | 6, 7, 8, 9 | 14 | 12, 13 |
| 12 | 8, 9 | 14 | 11, 13 |
| 13 | 7, 9 | 14 | 11, 12 |
| 14 | 11, 12, 13 | None | None (final) |

### Agent Dispatch Summary

| Wave | Tasks | Recommended Dispatch |
|------|-------|---------------------|
| 1 | 1, 2, 3 | Sequential then parallel: 1 first, then 2+3 parallel |
| 2 | 4, 5, 6, 7 | 4 first, then 5+6+7 parallel |
| 3 | 8, 9, 10 | 8+9 parallel, then 10 |
| 4 | 11, 12, 13, 14 | 11+12+13 parallel, then 14 |

---

## TODOs

### Wave 1: Foundation

- [ ] 1. Project Initialization

  **What to do**:
  - Create Next.js 14+ project with App Router, TypeScript, Tailwind CSS
  - Install dependencies: prisma, @prisma/client, bcryptjs, decimal.js
  - Install dev deps: @types/bcryptjs
  - Create `.env.local` with:
    - `DATABASE_URL` placeholder for MySQL connection
    - `AUTH_SECRET` - random 32+ char secret for HMAC-SHA256 cookie signing (generate with `openssl rand -base64 32`)
  - Configure `tailwind.config.ts` for mobile-first breakpoints
  - Verify dev server starts successfully

  **Must NOT do**:
  - Don't add unnecessary dependencies (no NextAuth, no complex state management)
  - Don't configure Docker or deployment (out of scope)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard project setup, well-documented patterns, no complex decisions
  - **Skills**: [`git-master`]
    - `git-master`: Initial commit after project setup
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: Not needed for project init, just scaffolding

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 - Must complete first
  - **Blocks**: Tasks 2, 3, 4, 5, 6, 7, 8, 9, 10
  - **Blocked By**: None (first task)

  **References**:
  - External: Next.js create-next-app docs - `npx create-next-app@latest` with App Router
  - External: Prisma Getting Started - initial setup without schema

  **Acceptance Criteria**:

  **Automated Verification:**
  ```bash
  # Verify project structure
  test -f package.json && echo "package.json exists"
  test -f tsconfig.json && echo "tsconfig.json exists"
  test -f tailwind.config.ts && echo "tailwind.config.ts exists"
  test -f .env.local && echo ".env.local exists"
  
  # Verify dependencies
  bun pm ls | grep -E "(prisma|bcryptjs|decimal.js)" && echo "Dependencies installed"
  
  # Verify AUTH_SECRET in .env.local
  grep -q "AUTH_SECRET" .env.local && echo "AUTH_SECRET configured"
  
  # Verify dev server starts
  timeout 10 bun dev || true
  curl -s http://localhost:3000 | grep -q "html" && echo "Dev server responds"
  ```

  **Evidence to Capture:**
  - [ ] Terminal output from `create-next-app` command
  - [ ] `bun pm ls` showing installed dependencies
  - [ ] Dev server running confirmation

  **Commit**: YES
  - Message: `feat: initialize Next.js project with Prisma and Tailwind`
  - Files: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `.env.local`, `app/`, `public/`
  - Pre-commit: `bun run build`

---

- [ ] 2. Prisma Schema + Database Migration

  **What to do**:
  - Create `prisma/schema.prisma` with Ledger, Entry, Settlement models
  - **Ledger model**:
    - `id` String @id @default(cuid())
    - `name` String
    - `passwordHash` String? (nullable for public ledgers)
    - `defaultCurrency` String (initial default, e.g. "CNY")
    - `createdAt` DateTime @default(now())
    - Relations: entries Entry[], settlements Settlement[]
  - **Entry model**:
    - `id` String @id @default(cuid())
    - `ledgerId` String (FK to Ledger)
    - `amount` Decimal @db.Decimal(19, 4)
    - `currency` String @db.Char(3) — **per-entry currency** (e.g. "USD", "CNY", "VND")
    - `description` String
    - `participantCount` Int @default(1) — **per-entry participant count**
    - `settledAt` DateTime? (null = unsettled, set on settlement)
    - `createdAt` DateTime @default(now())
    - `updatedAt` DateTime @updatedAt
    - Relation: ledger Ledger @relation(fields: [ledgerId], references: [id])
    - Index: @@index([ledgerId, settledAt]) for querying unsettled entries
  - **Settlement model**:
    - `id` String @id @default(cuid())
    - `ledgerId` String (FK to Ledger)
    - `settledAt` DateTime @default(now())
    - `currencyTotals` Json — **per-currency breakdown** (replaces single totalAmount/perPersonAmount)
    - `entriesSnapshot` Json — full entry objects for history
    - `createdAt` DateTime @default(now())
    - Relation: ledger Ledger @relation(fields: [ledgerId], references: [id])
    - Index: @@index([ledgerId])
  - **currencyTotals JSON structure**:
    ```typescript
    type CurrencyTotal = {
      currency: string       // "USD", "CNY", etc.
      totalAmount: string    // Sum of all entry amounts in this currency
      perPersonAmount: string // Σ(amount / participantCount) for each entry in this currency
      entryCount: number     // Number of entries in this currency
    }
    // Settlement.currencyTotals: CurrencyTotal[]
    ```
  - Add proper relations and indexes
  - Run `prisma generate` and `prisma db push` (for dev)
  - Verify schema with `prisma studio`

  **IMPORTANT: Schema changes from original plan**:
  - Settlement NO LONGER has `totalAmount` or `perPersonAmount` Decimal fields
  - Settlement NOW has `currencyTotals` Json field with per-currency array
  - Entry `currency` uses `@db.Char(3)` for ISO 4217 codes
  - Entry `participantCount` can vary per entry (not per ledger)

  **Must NOT do**:
  - Don't add fields not in requirements (no soft delete, no audit trails)
  - Don't create migration files for dev (use db push, migrations for prod later)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Schema definition is straightforward, patterns well-established
  - **Skills**: []
    - No special skills needed, standard Prisma workflow
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 3)
  - **Blocks**: Tasks 4, 5, 6, 7
  - **Blocked By**: Task 1

  **References**:
  - External: Prisma schema reference - model syntax, @db.Decimal(19,4) for money
  - External: Prisma MySQL docs - JSON field type requirements

  **Acceptance Criteria**:

  **Automated Verification:**
  ```bash
  # Verify schema file exists
  test -f prisma/schema.prisma && echo "Schema exists"
  
  # Verify schema is valid
  bunx prisma validate && echo "Schema is valid"
  
  # Generate client
  bunx prisma generate && echo "Client generated"
  
  # Verify models exist in generated client
  grep -r "Ledger" node_modules/.prisma/client/index.d.ts && echo "Ledger model exists"
  grep -r "Entry" node_modules/.prisma/client/index.d.ts && echo "Entry model exists"
  grep -r "Settlement" node_modules/.prisma/client/index.d.ts && echo "Settlement model exists"
  ```

  **Evidence to Capture:**
  - [ ] `prisma validate` output showing valid schema
  - [ ] `prisma generate` success message
  - [ ] Generated types showing Decimal fields

  **Commit**: YES
  - Message: `feat: add Prisma schema with Ledger, Entry, Settlement models`
  - Files: `prisma/schema.prisma`
  - Pre-commit: `bunx prisma validate`

---

- [ ] 3. Test Infrastructure Setup (Vitest)

  **What to do**:
  - Install Vitest, @testing-library/react, @testing-library/jest-dom
  - Install happy-dom for React component testing
  - Create `vitest.config.ts` with proper paths and coverage config
  - Create `vitest.setup.ts` for global test setup
  - Add test scripts to package.json: `test`, `test:watch`, `test:coverage`
  - Create example test file to verify setup works
  - Configure coverage to exclude config files

  **Must NOT do**:
  - Don't add E2E testing framework (Playwright/Cypress out of scope)
  - Don't add excessive testing utilities

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard Vitest setup, well-documented
  - **Skills**: []
    - No special skills needed
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Tasks 5, 6, 7 (testing parts)
  - **Blocked By**: Task 1

  **References**:
  - External: Vitest Getting Started - configuration for Next.js
  - External: Testing Library React docs - setup with Vitest

  **Acceptance Criteria**:

  **Automated Verification:**
  ```bash
  # Verify config exists
  test -f vitest.config.ts && echo "Vitest config exists"
  
  # Verify test script works
  bun test --run && echo "Tests pass"
  
  # Verify coverage works
  bun test:coverage --run && echo "Coverage works"
  ```

  **Evidence to Capture:**
  - [ ] `bun test` output showing example test passes
  - [ ] Coverage report showing setup is working

  **Commit**: YES
  - Message: `feat: setup Vitest testing infrastructure`
  - Files: `vitest.config.ts`, `vitest.setup.ts`, `package.json`, `lib/__tests__/example.test.ts`
  - Pre-commit: `bun test --run`

---

### Wave 2: Core Libraries + API Routes

- [ ] 4. Core Library Utilities

  **What to do**:
  - Create `lib/prisma.ts` - Prisma client singleton (handles connection pooling)
  - Create `lib/auth.ts` - Password hashing/verification with bcryptjs
  - Create `lib/session.ts` - **HMAC-SHA256 signed cookie** management for ledger auth
    - `signCookie(ledgerId: string): string` — creates `HMAC-SHA256(AUTH_SECRET, ledgerId)` signature
    - `verifyCookie(ledgerId: string, signature: string): boolean` — verifies signature
    - `setLedgerCookie(ledgerId: string): void` — sets `ledger_{id}_auth` cookie with httpOnly, secure, sameSite
    - `getLedgerCookie(ledgerId: string): string | null` — reads cookie value
    - Uses `AUTH_SECRET` from `process.env.AUTH_SECRET`
    - Cookie name format: `ledger_{ledgerId}_auth`
    - Cookie value: HMAC-SHA256 hex digest
  - Create `lib/currency.ts` - Currency definitions (code, symbol, name, decimals)
    - Export `CURRENCIES` array with at least: CNY (¥), USD ($), VND (₫), EUR (€), JPY (¥), GBP (£), THB (฿), KRW (₩)
    - Export `formatCurrency(amount: string | Decimal, currencyCode: string): string` — format with symbol
    - Export `getCurrencySymbol(code: string): string`
  - Create `lib/calculations.ts` - **Multi-currency per-person share calculation**:
    - `calculateCurrencyTotals(entries: Entry[]): CurrencyTotal[]` — groups entries by currency, for each currency:
      - `totalAmount`: sum of all `entry.amount` in that currency
      - `perPersonAmount`: sum of `entry.amount / entry.participantCount` for each entry
      - `entryCount`: number of entries in that currency
    - **CRITICAL**: Each entry has its OWN participantCount. Formula per currency:
      ```
      perPersonAmount = Σ(entry.amount / entry.participantCount) for entries in that currency
      ```
      This is NOT `totalAmount / someGlobalParticipantCount`.
  - Create `lib/types.ts` - Shared TypeScript types:
    ```typescript
    type CurrencyTotal = {
      currency: string
      totalAmount: string
      perPersonAmount: string
      entryCount: number
    }
    ```
  - Write unit tests for each utility (TDD)

  **Must NOT do**:
  - Don't add JWT or complex token systems (HMAC-SHA256 signed cookies only)
  - Don't add currency conversion logic
  - Don't use a global participantCount — each entry has its own

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Small utility functions, clear interfaces
  - **Skills**: []
    - Standard TypeScript utilities
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: NO (must complete before API tasks)
  - **Parallel Group**: Wave 2 - Sequential first
  - **Blocks**: Tasks 5, 6, 7, 8, 10, 11
  - **Blocked By**: Task 2

  **References**:
  - External: Prisma best practices - client singleton pattern for Next.js
  - External: bcryptjs docs - hash and compare functions
  - External: Node.js crypto.createHmac - for HMAC-SHA256 cookie signing

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  # Unit tests for utilities
  bun test lib/__tests__/auth.test.ts --run
  bun test lib/__tests__/session.test.ts --run
  bun test lib/__tests__/currency.test.ts --run
  bun test lib/__tests__/calculations.test.ts --run
  
  # All tests pass
  bun test lib/ --run && echo "All lib tests pass"
  ```

  **Functional Verification:**
  ```bash
  # Test auth functions work
  bun -e "import { hashPassword, verifyPassword } from './lib/auth'; async function test() { const h = await hashPassword('test'); console.log(await verifyPassword('test', h)); } test()"
  # Assert: Output is "true"
  
  # Test currency list
  bun -e "import { CURRENCIES } from './lib/currency'; console.log(CURRENCIES.length)"
  # Assert: Output is >= 8
  
  # Test multi-currency calculation
  bun -e "
    import { calculateCurrencyTotals } from './lib/calculations';
    const entries = [
      { amount: '100', currency: 'USD', participantCount: 4 },
      { amount: '50', currency: 'USD', participantCount: 2 },
      { amount: '800', currency: 'CNY', participantCount: 4 },
    ];
    const totals = calculateCurrencyTotals(entries);
    console.log(JSON.stringify(totals, null, 2));
  "
  # Assert: USD totalAmount=150, perPersonAmount=50 (100/4 + 50/2 = 25+25)
  # Assert: CNY totalAmount=800, perPersonAmount=200 (800/4)
  ```

  **Evidence to Capture:**
  - [ ] Test output for each utility file
  - [ ] Multi-currency calculation output showing correct grouping
  - [ ] Cookie signing round-trip verification

  **Commit**: YES
  - Message: `feat: add core utilities (prisma, auth, session, currency, calculations)`
  - Files: `lib/prisma.ts`, `lib/auth.ts`, `lib/session.ts`, `lib/currency.ts`, `lib/calculations.ts`, `lib/types.ts`, `lib/__tests__/*.test.ts`
  - Pre-commit: `bun test lib/ --run`

---

- [ ] 5. Ledger API Routes + Tests

  **What to do**:
  - Create `app/api/ledgers/route.ts` - GET all, POST create
  - Create `app/api/ledgers/[id]/route.ts` - GET one, PUT update, DELETE
  - Create `app/api/ledgers/[id]/verify-password/route.ts` - POST verify password
  - Implement proper error responses (400, 404, 500)
  - Hash password on create/update
  - Return `hasPassword` boolean (never expose hash)
  - Write integration tests with mocked Prisma (TDD)

  **Must NOT do**:
  - Don't expose passwordHash in any response
  - Don't allow changing password without knowing current password

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard CRUD patterns, well-defined
  - **Skills**: []
    - No special skills needed
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 6, 7)
  - **Blocks**: Task 10
  - **Blocked By**: Tasks 2, 3, 4

  **References**:
  - Pattern: Next.js App Router route.ts - Request/Response handling
  - Pattern: lib/auth.ts - hashPassword, verifyPassword functions
  - Pattern: lib/prisma.ts - prisma client import

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  # API integration tests
  bun test app/api/ledgers/__tests__/ --run && echo "Ledger API tests pass"
  ```

  **Automated Verification:**
  ```bash
  # Start dev server in background, test API
  bun dev &
  sleep 5
  
  # Create ledger
  curl -s -X POST http://localhost:3000/api/ledgers \
    -H "Content-Type: application/json" \
    -d '{"name":"Test Ledger","defaultCurrency":"USD"}' \
    | jq '.id'
  # Assert: Returns non-empty string ID
  
  # Get all ledgers
  curl -s http://localhost:3000/api/ledgers | jq 'length'
  # Assert: Returns >= 1
  
  kill %1
  ```

  **Evidence to Capture:**
  - [ ] Test output for ledger API
  - [ ] curl response showing created ledger

  **Commit**: YES
  - Message: `feat: add Ledger API routes with CRUD operations`
  - Files: `app/api/ledgers/route.ts`, `app/api/ledgers/[id]/route.ts`, `app/api/ledgers/[id]/verify-password/route.ts`, `app/api/ledgers/__tests__/`
  - Pre-commit: `bun test app/api/ledgers/ --run`

---

- [ ] 6. Entry API Routes + Tests

  **What to do**:
  - Create `app/api/entries/route.ts` - POST create (requires ledgerId in body)
  - Create `app/api/entries/[id]/route.ts` - GET one, PUT update, DELETE
  - Create `app/api/ledgers/[id]/entries/route.ts` - GET entries for ledger (query params: settled=true/false)
  - Create `app/api/ledgers/[id]/descriptions/route.ts` - GET unique descriptions for auto-complete
  - Create `app/api/ledgers/[id]/defaults/route.ts` - **GET last-used defaults for new entry form**:
    - Query the most recent entry for this ledger (by createdAt DESC)
    - Return `{ lastCurrency: string | null, lastParticipantCount: number | null }`
    - If no entries exist, return `{ lastCurrency: null, lastParticipantCount: null }`
    - Frontend will use these to pre-fill the "Add Expense" form:
      - currency: `lastCurrency ?? ledger.defaultCurrency`
      - participantCount: `lastParticipantCount ?? 1`
  - Prevent editing/deleting settled entries (settledAt not null)
  - Each entry carries its own `currency` and `participantCount` — NOT ledger-level
  - Write integration tests (TDD)

  **Must NOT do**:
  - Don't allow modifying settled entries
  - Don't add pagination (simple list is fine for MVP)
  - Don't store defaults on the Ledger model (derive from latest entry)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard CRUD with guard condition + defaults query
  - **Skills**: []
    - No special skills needed
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 5, 7)
  - **Blocks**: Task 11
  - **Blocked By**: Tasks 2, 3, 4

  **References**:
  - Pattern: Task 5 API patterns - route handler structure
  - Pattern: lib/prisma.ts - prisma client
  - Type: Prisma Entry model - amount as Decimal, currency as Char(3), participantCount as Int

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  bun test app/api/entries/__tests__/ --run && echo "Entry API tests pass"
  bun test app/api/ledgers/\\[id\\]/entries/__tests__/ --run && echo "Ledger entries API tests pass"
  ```

  **Automated Verification:**
  ```bash
  # Test entry creation with per-entry currency and participantCount
  curl -s -X POST http://localhost:3000/api/entries \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]","amount":"25.50","currency":"USD","description":"Lunch","participantCount":3}' \
    | jq '{id, currency, participantCount}'
  # Assert: Returns entry ID with currency="USD", participantCount=3
  
  # Create another entry with different currency
  curl -s -X POST http://localhost:3000/api/entries \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]","amount":"200.00","currency":"CNY","description":"Dinner","participantCount":5}' \
    | jq '{id, currency, participantCount}'
  # Assert: Returns entry with currency="CNY", participantCount=5
  
  # Test defaults endpoint returns last-used values
  curl -s http://localhost:3000/api/ledgers/[LEDGER_ID]/defaults | jq '.'
  # Assert: Returns { lastCurrency: "CNY", lastParticipantCount: 5 }
  
  # Test descriptions endpoint
  curl -s http://localhost:3000/api/ledgers/[LEDGER_ID]/descriptions | jq 'length'
  # Assert: Returns >= 2 ("Lunch", "Dinner")
  ```

  **Evidence to Capture:**
  - [ ] Test output for entry API
  - [ ] Created entries with different currencies
  - [ ] Defaults endpoint returning correct last-used values

  **Commit**: YES
  - Message: `feat: add Entry API routes with per-entry currency and defaults`
  - Files: `app/api/entries/`, `app/api/ledgers/[id]/entries/`, `app/api/ledgers/[id]/descriptions/`, `app/api/ledgers/[id]/defaults/`
  - Pre-commit: `bun test app/api/entries/ --run`

---

- [ ] 7. Settlement API Routes + Tests

  **What to do**:
  - Create `app/api/settlements/route.ts` - POST create settlement
  - Create `app/api/ledgers/[id]/settlements/route.ts` - GET all settlements for ledger
  - Create `app/api/settlements/[id]/route.ts` - GET one settlement with snapshot
  - **Settlement creation (multi-currency) should**:
    1. Get all unsettled entries for ledger
    2. **Group entries by currency**
    3. For each currency group, calculate:
       - `totalAmount`: sum of all `entry.amount`
       - `perPersonAmount`: `Σ(entry.amount / entry.participantCount)` — note: each entry has its OWN participant count
       - `entryCount`: number of entries
    4. Build `currencyTotals: CurrencyTotal[]` JSON array
    5. Build `entriesSnapshot` with full entry objects
    6. Create settlement record in a **Prisma $transaction**:
       - Insert Settlement with currencyTotals + entriesSnapshot
       - Update all unsettled entries: set `settledAt = now()`
    7. Return settlement with currencyTotals and entriesSnapshot
  - **Example**: Ledger has 3 entries:
    - $100 USD (4 people) → per-person: $25
    - $50 USD (2 people) → per-person: $25
    - ¥800 CNY (4 people) → per-person: ¥200
    - Result: `currencyTotals = [{ currency: "USD", totalAmount: "150", perPersonAmount: "50", entryCount: 2 }, { currency: "CNY", totalAmount: "800", perPersonAmount: "200", entryCount: 1 }]`
  - Handle edge case: no unsettled entries (return 400)
  - Write integration tests (TDD)

  **Must NOT do**:
  - Don't allow deleting settlements (history is immutable)
  - Don't allow creating settlement with 0 entries
  - Don't convert between currencies — each currency is independent
  - Don't use a single totalAmount/perPersonAmount (use currencyTotals array)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Business logic is clear, uses lib/calculations.ts helper
  - **Skills**: []
    - No special skills needed
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 5, 6)
  - **Blocks**: Tasks 11, 13
  - **Blocked By**: Tasks 2, 3, 4

  **References**:
  - Pattern: `lib/calculations.ts` - `calculateCurrencyTotals(entries)` function (from Task 4)
  - Type: `lib/types.ts` - `CurrencyTotal` type definition
  - Type: Settlement model - `currencyTotals` as Json, `entriesSnapshot` as Json
  - Pattern: Prisma `$transaction` - for atomic settlement + entry update

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  bun test app/api/settlements/__tests__/ --run && echo "Settlement API tests pass"
  ```

  **TDD Test Cases (must cover)**:
  - Single currency settlement (all entries same currency)
  - **Multi-currency settlement** (entries in USD + CNY + VND mixed)
  - Variable participantCount across entries in same currency
  - Edge case: no unsettled entries → 400
  - Edge case: single entry settlement
  - Verify entriesSnapshot contains full entry objects
  - Verify all entries marked settled after transaction

  **Automated Verification:**
  ```bash
  # Setup: Create mixed-currency entries first
  curl -s -X POST http://localhost:3000/api/entries \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]","amount":"100","currency":"USD","description":"Lunch","participantCount":4}'
  curl -s -X POST http://localhost:3000/api/entries \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]","amount":"50","currency":"USD","description":"Coffee","participantCount":2}'
  curl -s -X POST http://localhost:3000/api/entries \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]","amount":"800","currency":"CNY","description":"Dinner","participantCount":4}'
  
  # Create settlement
  curl -s -X POST http://localhost:3000/api/settlements \
    -H "Content-Type: application/json" \
    -d '{"ledgerId":"[LEDGER_ID]"}' \
    | jq '{currencyTotals, snapshotCount: .entriesSnapshot | length}'
  # Assert: currencyTotals has 2 items (USD and CNY)
  # Assert: USD totalAmount="150", perPersonAmount="50" (100/4 + 50/2 = 25+25)
  # Assert: CNY totalAmount="800", perPersonAmount="200" (800/4)
  # Assert: snapshotCount = 3
  
  # Verify entries are marked settled
  curl -s "http://localhost:3000/api/ledgers/[LEDGER_ID]/entries?settled=false" | jq 'length'
  # Assert: Returns 0 (all settled)
  ```

  **Evidence to Capture:**
  - [ ] Test output showing multi-currency test cases pass
  - [ ] Settlement response with currencyTotals array
  - [ ] Entries marked as settled

  **Commit**: YES
  - Message: `feat: add Settlement API with multi-currency grouping and atomic transaction`
  - Files: `app/api/settlements/`, `app/api/ledgers/[id]/settlements/`
  - Pre-commit: `bun test app/api/settlements/ --run`

---

### Wave 3: Middleware + UI Foundation

- [ ] 8. Middleware for Password Protection

  **What to do**:
  - Create `middleware.ts` at project root
  - Intercept requests to `/ledger/[id]/*` routes
  - Check for `ledger_[id]_auth` cookie
  - If ledger has password and no valid cookie → redirect to `/ledger/[id]/auth`
  - If ledger is public (no password) → allow through
  - If valid cookie → allow through
  - Configure matcher to exclude API routes, static files
  - Write tests for middleware logic

  **Must NOT do**:
  - Don't block API routes (they have their own auth checks)
  - Don't use complex JWT validation (simple signed cookie is enough)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard Next.js middleware pattern
  - **Skills**: []
    - No special skills needed
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 9)
  - **Blocks**: Tasks 11, 12
  - **Blocked By**: Task 4

  **References**:
  - Pattern: lib/session.ts - verifyLedgerCookie function
  - External: Next.js middleware docs - matcher configuration
  - API: /api/ledgers/[id] - to check if ledger has password

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  bun test middleware.test.ts --run && echo "Middleware tests pass"
  ```

  **Automated Verification:**
  ```bash
  # Create password-protected ledger
  LEDGER_ID=$(curl -s -X POST http://localhost:3000/api/ledgers \
    -H "Content-Type: application/json" \
    -d '{"name":"Protected","defaultCurrency":"USD","password":"secret123"}' \
    | jq -r '.id')
  
  # Try to access without auth - should redirect
  curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ledger/$LEDGER_ID
  # Assert: Returns 307 (redirect)
  
  # Access public ledger - should work
  PUBLIC_ID=$(curl -s -X POST http://localhost:3000/api/ledgers \
    -H "Content-Type: application/json" \
    -d '{"name":"Public","defaultCurrency":"USD"}' \
    | jq -r '.id')
  curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ledger/$PUBLIC_ID
  # Assert: Returns 200
  ```

  **Evidence to Capture:**
  - [ ] Test output for middleware
  - [ ] Redirect behavior for protected ledger
  - [ ] Pass-through for public ledger

  **Commit**: YES
  - Message: `feat: add middleware for per-ledger password protection`
  - Files: `middleware.ts`, `middleware.test.ts`
  - Pre-commit: `bun test middleware.test.ts --run`

---

- [ ] 9. Shared UI Components

  **What to do**:
  - Create `components/ui/Button.tsx` - Primary, secondary, danger variants
  - Create `components/ui/Input.tsx` - Text, number, password inputs with mobile sizing
  - Create `components/ui/Select.tsx` - Currency selector
  - Create `components/ui/Card.tsx` - Container component
  - Create `components/ui/Modal.tsx` - For confirmations (delete, settle)
  - Create `components/layout/Header.tsx` - App header with back navigation
  - Create `components/layout/Container.tsx` - Max-width container for pages
  - Create `components/forms/CurrencyInput.tsx` - Amount + currency selector combo
  - All components mobile-first with touch-friendly sizing (min 44px tap targets)
  - Write component tests

  **Must NOT do**:
  - Don't add component library (shadcn, etc.) - keep it simple
  - Don't over-abstract (no generic "Field" component)
  - Don't add animations (keep it snappy on mobile)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI components need visual polish and mobile UX focus
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Mobile-first component design, touch targets, visual hierarchy
  - **Skills Evaluated but Omitted**:
    - `playwright`: Not needed for component creation, only verification

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 8)
  - **Blocks**: Tasks 10, 11, 12, 13
  - **Blocked By**: Task 1

  **References**:
  - Pattern: Tailwind mobile-first - min-h-[44px] for touch targets
  - Pattern: lib/currency.ts - CURRENCIES array for Select options

  **Acceptance Criteria**:

  **TDD Verification:**
  ```bash
  bun test components/__tests__/ --run && echo "Component tests pass"
  ```

  **Automated Verification (using playwright skill):**
  ```
  # Agent executes via playwright browser automation:
  1. Navigate to: http://localhost:3000 (after dev server starts)
  2. Verify: Button component renders with correct classes
  3. Verify: Input has min-height of 44px (mobile touch target)
  4. Screenshot: .sisyphus/evidence/task-9-components.png
  ```

  **Evidence to Capture:**
  - [ ] Component test output
  - [ ] Screenshot of component showcase (if created)

  **Commit**: YES
  - Message: `feat: add shared UI components with mobile-first design`
  - Files: `components/ui/`, `components/layout/`, `components/forms/`, `components/__tests__/`
  - Pre-commit: `bun test components/ --run`

---

- [ ] 10. Home Page (Ledger List/Create)

  **What to do**:
  - Create `app/page.tsx` - Home page
  - List all ledgers with name, currency, hasPassword indicator
  - "Create Ledger" button opens inline form or modal
  - Create ledger form: name, default currency, optional password
  - Click ledger → navigate to `/ledger/[id]`
  - Show lock icon for password-protected ledgers
  - Empty state when no ledgers
  - Mobile-responsive grid/list layout

  **Must NOT do**:
  - Don't add search or filter (not in requirements)
  - Don't add pagination (simple list)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: User-facing page with mobile UX requirements
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Page layout, empty states, mobile grid
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 - After 8, 9
  - **Blocks**: None
  - **Blocked By**: Tasks 4, 5, 9

  **References**:
  - API: /api/ledgers - GET all ledgers
  - API: /api/ledgers - POST create ledger
  - Components: components/ui/* - shared components
  - Pattern: lib/currency.ts - currency display formatting

  **Acceptance Criteria**:

  **Automated Verification (using playwright skill):**
  ```
  # Agent executes via playwright browser automation:
  1. Navigate to: http://localhost:3000
  2. Wait for: page load complete
  3. Assert: "Create Ledger" button visible
  4. Click: "Create Ledger" button
  5. Fill: name input with "Test Ledger"
  6. Select: currency as "USD"
  7. Click: submit button
  8. Wait for: new ledger appears in list
  9. Assert: "Test Ledger" text visible on page
  10. Screenshot: .sisyphus/evidence/task-10-home.png
  ```

  **Evidence to Capture:**
  - [ ] Screenshot of home page with ledger list
  - [ ] Screenshot of create ledger form
  - [ ] Created ledger visible in list

  **Commit**: YES
  - Message: `feat: add home page with ledger list and creation`
  - Files: `app/page.tsx`, `app/actions/ledger.ts` (if using Server Actions)
  - Pre-commit: `bun run build`

---

### Wave 4: Feature Pages

- [ ] 11. Ledger Detail Page (Entries + Add Expense)

  **What to do**:
  - Create `app/ledger/[id]/page.tsx` - Ledger detail page
  - **Summary section** at top: show unsettled totals **grouped by currency**
    - Example: "USD $150.00 | CNY ¥800.00" (one badge/pill per currency)
  - List unsettled entries with:
    - Amount with currency symbol (e.g., "$100.00", "¥800.00")
    - Description
    - Participant count badge (e.g., "÷4人")
    - Per-person amount: `$25.00 ($100 ÷ 4人)` format
    - Date
  - **"Add Expense" form** with fields:
    - Amount (number input)
    - Description (text input with **autocomplete** from history — fetch `/api/ledgers/[id]/descriptions`)
    - Currency selector (default from `/api/ledgers/[id]/defaults` → `lastCurrency ?? ledger.defaultCurrency`)
    - Participant count (number input, default from `/api/ledgers/[id]/defaults` → `lastParticipantCount ?? 1`)
  - Edit entry (inline or modal) - only for unsettled
  - Delete entry with confirmation - only for unsettled
  - **"Settle" button** with confirmation modal showing:
    - **Per-currency breakdown** (NOT a single total):
      - "USD: $150.00 total, $50.00 per person (2 entries)"
      - "CNY: ¥800.00 total, ¥200.00 per person (1 entry)"
    - Total entry count
  - Show "No entries" empty state
  - Link to settlement history page

  **Must NOT do**:
  - Don't allow editing settled entries (show as read-only in history)
  - Don't show full history here (separate page)
  - Don't show a single combined total across currencies
  - Don't convert currencies

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Core page with complex multi-currency interactions, mobile UX critical
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Entry list design, quick-add workflow, mobile form UX, currency grouping display
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 12, 13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 6, 7, 8, 9

  **References**:
  - API: `/api/ledgers/[id]/entries?settled=false` - unsettled entries
  - API: `/api/ledgers/[id]/descriptions` - for autocomplete
  - API: `/api/ledgers/[id]/defaults` - **last-used currency + participantCount** (from Task 6)
  - API: `/api/entries` - POST create, PUT update, DELETE
  - API: `/api/settlements` - POST create settlement (returns currencyTotals)
  - Components: `components/ui/*` - shared components
  - Pattern: `lib/currency.ts` - `formatCurrency()` for display with symbols
  - Pattern: `lib/calculations.ts` - `calculateCurrencyTotals()` for client-side preview
  - Type: `lib/types.ts` - `CurrencyTotal` type

  **Acceptance Criteria**:

  **Automated Verification (using playwright skill):**
  ```
  # Agent executes via playwright browser automation:
  1. Navigate to: http://localhost:3000
  2. Click: first ledger in list
  3. Wait for: ledger detail page loads
  4. Assert: "Add Expense" form visible
  5. Fill: amount with "100.00"
  6. Fill: description with "Lunch"
  7. Select: currency "USD"
  8. Fill: participants with "4"
  9. Click: submit button
  10. Wait for: entry appears in list
  11. Assert: entry shows "$100.00" and "Lunch" and "÷4"
  12. Assert: per-person shows "$25.00"
  13. Verify: currency field now defaults to "USD" (last used)
  14. Verify: participants field now defaults to "4" (last used)
  15. Add another entry: ¥800 CNY, "Dinner", 4 participants
  16. Wait for: entry appears
  17. Assert: summary section shows "USD $100.00 | CNY ¥800.00"
  18. Click: "Settle" button
  19. Wait for: confirmation modal
  20. Assert: modal shows per-currency breakdown:
      - "USD: $100.00 total, $25.00 per person"
      - "CNY: ¥800.00 total, ¥200.00 per person"
  21. Screenshot: .sisyphus/evidence/task-11-ledger-detail.png
  22. Screenshot: .sisyphus/evidence/task-11-settle-modal.png
  ```

  **Evidence to Capture:**
  - [ ] Screenshot of ledger detail with mixed-currency entries
  - [ ] Screenshot of add expense form with defaults pre-filled
  - [ ] Screenshot of settlement confirmation modal showing per-currency breakdown

  **Commit**: YES
  - Message: `feat: add ledger detail page with multi-currency entries and settlement`
  - Files: `app/ledger/[id]/page.tsx`, `app/actions/entry.ts`, `app/actions/settlement.ts`
  - Pre-commit: `bun run build`

---

- [ ] 12. Auth Page (Password Entry)

  **What to do**:
  - Create `app/ledger/[id]/auth/page.tsx` - Password entry page
  - Simple form: password input + submit button
  - On success: set auth cookie, redirect to ledger detail
  - On failure: show error message, stay on page
  - Show ledger name so user knows which ledger
  - "Back to Home" link
  - Mobile-friendly form with large inputs

  **Must NOT do**:
  - Don't add "forgot password" (no user accounts)
  - Don't add brute force protection (out of scope for MVP)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple form page, straightforward logic
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Clean auth form UX
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 11, 13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 8, 9

  **References**:
  - API: /api/ledgers/[id]/verify-password - POST verify
  - Pattern: lib/session.ts - setLedgerCookie function
  - Middleware: middleware.ts - redirects here when not authed

  **Acceptance Criteria**:

  **Automated Verification (using playwright skill):**
  ```
  # Agent executes via playwright browser automation:
  1. Navigate to: http://localhost:3000/ledger/[PROTECTED_LEDGER_ID]
  2. Wait for: redirect to auth page
  3. Assert: URL contains "/auth"
  4. Assert: password input visible
  5. Fill: password with "wrong-password"
  6. Click: submit button
  7. Wait for: error message
  8. Assert: error message visible
  9. Fill: password with "correct-password"
  10. Click: submit button
  11. Wait for: redirect to ledger detail
  12. Assert: URL is /ledger/[id] (not /auth)
  13. Screenshot: .sisyphus/evidence/task-12-auth.png
  ```

  **Evidence to Capture:**
  - [ ] Screenshot of auth page
  - [ ] Error state screenshot
  - [ ] Successful redirect evidence

  **Commit**: YES
  - Message: `feat: add auth page for password-protected ledgers`
  - Files: `app/ledger/[id]/auth/page.tsx`, `app/actions/auth.ts`
  - Pre-commit: `bun run build`

---

- [ ] 13. Settlement History Page

  **What to do**:
  - Create `app/ledger/[id]/history/page.tsx` - Settlement history
  - List all settlements for ledger (newest first)
  - Each settlement card shows:
    - Settlement date
    - **Per-currency totals** from `currencyTotals` JSON array:
      - "USD: $150.00 total, $50.00/person (2 entries)"
      - "CNY: ¥800.00 total, ¥200.00/person (1 entry)"
    - Total entry count across all currencies
  - Expandable/collapsible detail showing **snapshot entries grouped by currency**
    - Under "USD" section: list each USD entry with amount, description, participants
    - Under "CNY" section: list each CNY entry
  - Back to ledger detail link
  - Empty state when no settlements yet
  - Mobile-friendly card layout

  **Must NOT do**:
  - Don't add export functionality
  - Don't add date filtering
  - Don't show a single combined total

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: History display needs clear visual hierarchy with currency grouping
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Expandable cards, currency-grouped sections, history timeline UX
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 11, 12)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 7, 9

  **References**:
  - API: `/api/ledgers/[id]/settlements` - GET all settlements (includes currencyTotals)
  - API: `/api/settlements/[id]` - GET one with full snapshot
  - Type: `lib/types.ts` - `CurrencyTotal` type for parsing currencyTotals JSON
  - Components: `components/ui/Card.tsx` - for settlement cards
  - Pattern: `lib/currency.ts` - `formatCurrency` for display with symbols

  **Acceptance Criteria**:

  **Automated Verification (using playwright skill):**
  ```
  # Agent executes via playwright browser automation (assumes multi-currency settlement exists from Task 11):
  1. Navigate to: http://localhost:3000/ledger/[LEDGER_ID]/history
  2. Wait for: page load
  3. Assert: at least one settlement card visible
  4. Assert: settlement card shows per-currency breakdown:
     - "USD: $150.00 total, $50.00/person"
     - "CNY: ¥800.00 total, ¥200.00/person"
  5. Click: expand/details button on first settlement
  6. Wait for: entries snapshot visible
  7. Assert: entries grouped by currency (USD section, CNY section)
  8. Assert: each entry shows amount, description, participant count
  9. Screenshot: .sisyphus/evidence/task-13-history.png
  10. Screenshot: .sisyphus/evidence/task-13-expanded.png
  ```

  **Evidence to Capture:**
  - [ ] Screenshot of history page with per-currency settlement cards
  - [ ] Screenshot of expanded settlement showing entries grouped by currency

  **Commit**: YES
  - Message: `feat: add settlement history page with per-currency breakdowns`
  - Files: `app/ledger/[id]/history/page.tsx`
  - Pre-commit: `bun run build`

---

- [ ] 14. Polish + Integration Testing

  **What to do**:
  - Complete end-to-end user flow testing:
    1. Create ledger (public)
    2. Add multiple entries with different currencies
    3. Verify per-person calculations
    4. Perform settlement
    5. Verify history shows settlement
    6. Create new entries, repeat
  - Test password-protected ledger flow:
    1. Create protected ledger
    2. Verify redirect to auth
    3. Enter password
    4. Access ledger
  - Fix any visual issues on mobile viewport (375px)
  - Add loading states where missing
  - Add proper error handling UI
  - Verify all edge cases:
    - Empty ledger
    - Single entry
    - All entries settled
    - Mixed currencies in same ledger
  - Run full test suite, fix any failures
  - Run build, fix any TypeScript errors

  **Must NOT do**:
  - Don't add new features
  - Don't refactor working code
  - Don't add E2E test framework

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Final polish requires visual verification
  - **Skills**: [`frontend-ui-ux`, `playwright`]
    - `frontend-ui-ux`: Visual polish, mobile viewport testing
    - `playwright`: Browser-based integration testing
  - **Skills Evaluated but Omitted**:
    - None relevant

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Final task
  - **Blocks**: None (final)
  - **Blocked By**: Tasks 11, 12, 13

  **References**:
  - All previous task implementations
  - All API routes
  - All pages

  **Acceptance Criteria**:

  **Automated Verification:**
  ```bash
  # Full test suite passes
  bun test --run && echo "All tests pass"
  
  # Build succeeds
  bun run build && echo "Build successful"
  
  # No TypeScript errors
  bunx tsc --noEmit && echo "No TS errors"
  ```

  **Integration Verification (using playwright skill):**
  ```
  # Full user flow test — MULTI-CURRENCY:
  1. Navigate to: http://localhost:3000
  2. Create new ledger "Integration Test" with default USD
  3. Navigate to ledger detail
  4. Add entry: $100 USD, "Lunch", 4 participants
  5. Assert: Entry shows "$100.00" and "$25.00/person (÷4)"
  6. Assert: Form defaults updated to USD, 4 participants
  7. Add entry: $50 USD, "Coffee", 2 participants
  8. Assert: Form defaults updated to USD, 2 participants
  9. Add entry: ¥800 CNY, "Dinner", 4 participants (change currency selector)
  10. Assert: Summary shows "USD $150.00 | CNY ¥800.00"
  11. Assert: Form defaults updated to CNY, 4 participants
  12. Click Settle
  13. Assert: Confirmation modal shows per-currency breakdown:
      - "USD: $150.00 total, $50.00/person (2 entries)"
      - "CNY: ¥800.00 total, ¥200.00/person (1 entry)"
  14. Confirm settlement
  15. Assert: All entries marked settled ("No unsettled entries")
  16. Navigate to history
  17. Assert: Settlement card shows per-currency totals
  18. Expand settlement
  19. Assert: 3 entries in snapshot, grouped by currency
  20. Navigate back to detail
  21. Add new entry: verify form defaults still work (last was CNY, 4)
  22. Screenshot: .sisyphus/evidence/task-14-final.png
  23. Screenshot: .sisyphus/evidence/task-14-history.png
  ```

  **Evidence to Capture:**
  - [ ] Full test suite output
  - [ ] Build output
  - [ ] Screenshots of complete user flow

  **Commit**: YES
  - Message: `feat: complete integration testing and polish`
  - Files: Any files with fixes
  - Pre-commit: `bun test --run && bun run build`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat: initialize Next.js project with Prisma and Tailwind` | project files | `bun run build` |
| 2 | `feat: add Prisma schema with Ledger, Entry, Settlement models` | `prisma/schema.prisma` | `bunx prisma validate` |
| 3 | `feat: setup Vitest testing infrastructure` | vitest config, example test | `bun test --run` |
| 4 | `feat: add core utilities (prisma, auth, session, currency, calculations)` | `lib/*.ts`, tests | `bun test lib/ --run` |
| 5 | `feat: add Ledger API routes with CRUD operations` | `app/api/ledgers/` | `bun test app/api/ledgers/ --run` |
| 6 | `feat: add Entry API routes with per-entry currency and defaults` | `app/api/entries/`, `app/api/ledgers/[id]/defaults/` | `bun test app/api/entries/ --run` |
| 7 | `feat: add Settlement API with multi-currency grouping and atomic transaction` | `app/api/settlements/` | `bun test app/api/settlements/ --run` |
| 8 | `feat: add middleware for per-ledger password protection` | `middleware.ts` | `bun test middleware.test.ts --run` |
| 9 | `feat: add shared UI components with mobile-first design` | `components/` | `bun test components/ --run` |
| 10 | `feat: add home page with ledger list and creation` | `app/page.tsx` | `bun run build` |
| 11 | `feat: add ledger detail page with multi-currency entries and settlement` | `app/ledger/[id]/page.tsx` | `bun run build` |
| 12 | `feat: add auth page for password-protected ledgers` | `app/ledger/[id]/auth/page.tsx` | `bun run build` |
| 13 | `feat: add settlement history page with per-currency breakdowns` | `app/ledger/[id]/history/page.tsx` | `bun run build` |
| 14 | `feat: complete integration testing and polish` | fixes | `bun test --run && bun run build` |

---

## Success Criteria

### Verification Commands
```bash
# All tests pass
bun test --run
# Expected: All tests pass (>80% coverage on lib/)

# Build succeeds
bun run build
# Expected: Compiled successfully

# No TypeScript errors
bunx tsc --noEmit
# Expected: No errors

# Dev server starts
bun dev
# Expected: Ready in X seconds
```

### Final Checklist
- [ ] All "Must Have" features present and working
- [ ] All "Must NOT Have" guardrails respected (no scope creep)
- [ ] All tests pass
- [ ] Build succeeds with no TypeScript errors
- [ ] Mobile-responsive on 375px viewport
- [ ] Complete user flow works: create ledger → add entries → settle → view history
- [ ] Password protection works: redirect → auth → access
- [ ] **Mixed currencies**: Same ledger accepts entries in USD, CNY, VND, etc.
- [ ] **Per-entry participants**: Each entry has its own participantCount
- [ ] **Per-person calculation correct**: `Σ(amount/participantCount)` per currency, NOT `total/globalCount`
- [ ] **Settlement groups by currency**: currencyTotals JSON has per-currency breakdown
- [ ] **Form defaults work**: Currency and participantCount default to last-used values
- [ ] Settlement snapshots preserve complete entry data
- [ ] History page shows per-currency breakdown for each settlement
- [ ] AUTH_SECRET used for cookie signing (HMAC-SHA256)
