# Draft: Team Expense Tracking System (团队记账系统)

## Requirements (confirmed)

### Core Features
- **Ledger Management**: Unlimited ledgers (账本) creation
- **Password Protection**: Per-ledger optional passwords (nullable), public ledgers allowed
- **Multi-Currency**: CNY (¥), USD ($), VND (₫), EUR (€), JPY (¥), GBP (£), THB (฿), KRW (₩)
- **Expense Entries**: Amount + description + currency + participant count
- **Auto-complete**: Description from history
- **Default currency**: Last used currency per ledger
- **Edit/delete**: Entry management
- **Settlement (清账)**: Clear balance, preserve history, calculate per-person share

### UI/UX Requirements
- Mobile-first responsive design
- Quick entry workflow
- History view for past entries and settlements

### Technical Stack
- Next.js 14+ with App Router
- Prisma ORM with MySQL
- Tailwind CSS
- TypeScript
- Simple cookie-based auth per ledger (no NextAuth)

## Technical Decisions

### Database Schema (from requirements)
1. **Ledger**: id, name, password (nullable), created_at, default_currency
2. **Entry**: id, ledger_id, amount, currency, description, participant_count, created_at, updated_at
3. **Settlement**: id, ledger_id, settled_at, total_amount, entries_snapshot (JSON)

### Prisma MySQL Patterns (from research)
- Use `Decimal` type for currency amounts: `@db.Decimal(10, 2)` for amounts
- Use `Json` type for entries_snapshot in settlements
- Nullable password: `String?` for optional ledger passwords
- Connection pooling handled via Prisma singleton pattern

### Next.js App Router Patterns (from research)
- API routes via `route.ts` files in `app/api/` directory
- Cookie-based auth using `cookies()` from `next/headers`
- Middleware for route protection (per-ledger password check)
- Server Actions possible but API routes preferred for clear separation

### Auth Strategy
- Per-ledger password stored as hash in database
- On ledger access, check cookie `ledger_{id}_auth` 
- Cookie contains signed token with ledger ID
- No global auth - each ledger manages its own access

## Research Findings

### Project State
- Greenfield: Only git initialized, no files
- Need full Next.js project setup

### Next.js Cookie Auth
- Use `cookies()` from `next/headers` for reading/setting
- `response.cookies.set()` for setting in route handlers
- httpOnly, secure cookies for session management

### Prisma MySQL
- `Decimal(65,30)` default, use `@db.Decimal(p,s)` for precision
- JSON type maps to MySQL `JSON` (MySQL 5.7+)
- Client returns `Decimal.js` objects

## Scope Boundaries

### INCLUDE
- Full CRUD for ledgers, entries, settlements
- Password protection per ledger
- Multi-currency support (display only, no conversion)
- Settlement calculation with per-person share
- History view with all past settlements
- Description auto-complete from history
- Mobile-responsive UI

### EXCLUDE
- Currency conversion/exchange rates
- User accounts/registration
- Global site authentication
- Export functionality (PDF, CSV)
- Multiple languages/i18n (UI in English, content supports CJK)
- Analytics/reports beyond basic history
- Push notifications
- Offline support

## Resolved Questions (User Confirmed)

1. **Test Strategy**: TDD with Vitest - write tests first
2. **Password Hashing**: bcrypt (standard choice for password hashing)
3. **Settlement Snapshot**: Full Entry Data - complete entry objects in snapshot
4. **Default Currency**: Both - ledger has default, last-used overrides
5. **Settlement Behavior**: Mark as Settled - entries stay with `settled_at` field

## Additional Technical Decisions (from librarian)
- Use `Decimal @db.Decimal(19, 4)` for money storage (4 decimal places for VND/KRW)
- Server Actions for form CRUD with `revalidatePath`
- Simple cookie + middleware for password protection
- Mobile-first responsive with Tailwind flex/grid patterns

## Architecture Notes

### Folder Structure (App Router)
```
app/
├── page.tsx                    # Home: list/create ledgers
├── ledger/
│   └── [id]/
│       ├── page.tsx           # Ledger detail
│       ├── history/
│       │   └── page.tsx       # Settlement history
│       └── auth/
│           └── page.tsx       # Password entry
├── api/
│   ├── ledgers/
│   │   ├── route.ts           # GET all, POST create
│   │   └── [id]/
│   │       └── route.ts       # GET one, PUT, DELETE
│   ├── entries/
│   │   ├── route.ts           # POST create
│   │   └── [id]/
│   │       └── route.ts       # PUT, DELETE
│   └── settlements/
│       └── route.ts           # POST create
├── components/
├── lib/
│   ├── prisma.ts              # Prisma client singleton
│   ├── auth.ts                # Password hashing/verification
│   └── session.ts             # Cookie management
└── middleware.ts              # Route protection
```
