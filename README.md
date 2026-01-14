# Net Worth Calculator - Multi-User Business Application

A privacy-first, multi-user personal finance application for tracking assets, liabilities, investments, insurance, income, and net worth over time with user authentication and document management.

## Features

- **User Authentication**: Sign up, login, and secure session management
- **Multi-User Support**: Each user's data is completely isolated
- **Dashboard**: View total net worth, assets, liabilities, and key financial ratios
- **Accounts Management**: Create and manage accounts (Assets, Debt, Investment, Insurance, Income, Revolving Credit)
- **Snapshots**: Track net worth over time with monthly snapshots
- **Goals**: Set and track financial goals (Emergency Fund, Debt Freedom, Retirement, etc.)
- **Insights**: Get personalized recommendations based on your financial situation
- **Reports**: Export data in CSV or JSON format
- **Document Management**: Upload, store, and manage financial documents

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **Validation**: Zod
- **File Storage**: Local filesystem (uploads directory)
- **Testing**: Vitest + Playwright

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd net-worth-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Set up environment variables:
```bash
# .env file should already have:
# DATABASE_URL="file:./dev.db"
# NEXTAUTH_SECRET="<generated-secret>"
# NEXTAUTH_URL="http://localhost:3000"
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

7. Create an account by clicking "Sign up" on the login page.

## User Authentication

### Sign Up
- Navigate to `/signup`
- Enter email, password (min 8 characters), and optional name
- Account is created and you can sign in

### Sign In
- Navigate to `/login`
- Enter your email and password
- You'll be redirected to the dashboard

### Sign Out
- Click "Sign out" in the navigation bar

## Data Model

### Core Entities

- **User**: User accounts with authentication
- **Snapshot**: A point-in-time record of your financial state (typically monthly)
- **Account**: A financial account (bank, credit card, investment, etc.)
- **Item**: A specific position or balance within an account for a snapshot
- **Goal**: A financial goal with target amount and date
- **Document**: Uploaded files linked to accounts, snapshots, or items

### Account Types

- **ASSET**: Cash, savings, real estate, vehicles, etc.
- **DEBT**: Home loans, personal loans, education loans, etc.
- **INVESTMENT**: Stocks, mutual funds, bonds, retirement accounts, etc.
- **INSURANCE**: Life, health, motor, property insurance
- **INCOME**: Salary, business income, rental income, etc.
- **REVOLVING_CREDIT**: Credit cards, lines of credit, BNPL

## Document Management

### Uploading Documents

1. Navigate to the "Documents" page
2. Click "Upload Document"
3. Select a file (max 10MB)
4. Optionally add a name and notes
5. Optionally link to an account, snapshot, or item

### Viewing Documents

- All your documents are listed on the Documents page
- Click "Download" to view/download a document
- Click "Delete" to remove a document

### File Storage

- Documents are stored in `uploads/{userId}/` directory
- Each user's documents are isolated
- Files are served securely through the API

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt
- **Session Management**: JWT-based sessions via NextAuth.js
- **Route Protection**: Middleware protects all routes except auth pages
- **User Isolation**: All data queries are scoped to the current user
- **File Access Control**: Users can only access their own documents

## Calculations

The app calculates:

- **Net Worth**: Total Assets - Total Liabilities
- **Liquid Net Worth**: Liquid Assets - Short-term Liabilities
- **Debt-to-Asset Ratio**: Total Debt / Total Assets
- **Revolving Utilization**: Revolving Balance / Revolving Limit
- **Debt-to-Income (DTI)**: Monthly Debt Obligations / Monthly Income

## Recommendations Engine

The recommendation engine uses rule-based logic to provide insights:

1. **Emergency Fund Check**: Alerts if liquid assets < 3 months expenses
2. **Revolving Utilization**: Warns if credit utilization > 30%
3. **High Interest Debt**: Flags debt with APR > 15%
4. **DTI Ratio**: Alerts if debt-to-income > 40%
5. **Goal Progress**: Checks if savings rate is sufficient for goals
6. **Investment Concentration**: Warns about over-concentration

## Export/Import

### Export

- **JSON**: Full database export (all snapshots, accounts, items, goals) - user-scoped
- **CSV**: Single snapshot export (items only) - user-scoped

## Privacy & Security

- **User Isolation**: All data is scoped to individual users
- **Secure Authentication**: NextAuth.js with JWT sessions
- **Password Security**: Bcrypt hashing with salt rounds
- **File Security**: Documents stored per-user with access control
- **No Analytics**: No tracking or external analytics

## Project Structure

```
net-worth-calculator/
├── app/                    # Next.js app directory
│   ├── api/               # API routes (all user-scoped)
│   ├── accounts/          # Accounts pages
│   ├── snapshots/         # Snapshots pages
│   ├── goals/             # Goals pages
│   ├── insights/          # Insights page
│   ├── reports/           # Reports page
│   ├── documents/         # Documents page
│   ├── login/             # Login page
│   └── signup/            # Signup page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── Navigation.tsx    # Navigation component
├── lib/                   # Core logic
│   ├── db/              # Database client
│   ├── auth.ts          # NextAuth configuration
│   ├── auth-helpers.ts  # Auth utility functions
│   ├── calculations/     # Net worth calculations
│   ├── recommendations/  # Recommendation engine
│   └── validations/      # Zod schemas
├── prisma/               # Prisma schema and migrations
├── uploads/              # Document storage (per user)
├── middleware.ts         # Route protection
└── README.md
```

## Development

### Database Migrations

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

View database:
```bash
npx prisma studio
```

### Environment Variables

Required environment variables:
- `DATABASE_URL`: SQLite database path
- `NEXTAUTH_SECRET`: Secret for JWT signing (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Application URL (e.g., `http://localhost:3000`)

## Testing

Run unit tests:
```bash
npm test
```

Run E2E tests:
```bash
npx playwright test
```

## Production Deployment

1. Set production environment variables
2. Run database migrations: `npx prisma migrate deploy`
3. Build the application: `npm run build`
4. Start the server: `npm start`

## License

MIT

## Contributing

This is a business application. All data is user-scoped and secure.
