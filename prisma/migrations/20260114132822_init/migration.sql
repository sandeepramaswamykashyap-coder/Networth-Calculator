-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "baseCurrency" TEXT NOT NULL DEFAULT 'USD',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Snapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "baseCurrency" TEXT NOT NULL DEFAULT 'USD',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "subtype" TEXT,
    "institution" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "ownership" TEXT NOT NULL DEFAULT 'SELF',
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "snapshotId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "amount" REAL NOT NULL DEFAULT 0,
    "units" REAL,
    "price" REAL,
    "interestRate" REAL,
    "maturityDate" DATETIME,
    "principalOutstanding" REAL,
    "emi" REAL,
    "tenureMonths" INTEGER,
    "nextDueDate" DATETIME,
    "lender" TEXT,
    "secured" BOOLEAN,
    "navOrPrice" REAL,
    "marketValue" REAL,
    "costBasis" REAL,
    "expectedReturn" REAL,
    "lockInEnd" DATETIME,
    "taxBucket" TEXT,
    "creditLimit" REAL,
    "currentBalance" REAL,
    "statementDate" DATETIME,
    "dueDate" DATETIME,
    "minDue" REAL,
    "apr" REAL,
    "utilization" REAL,
    "frequency" TEXT,
    "nextPayDate" DATETIME,
    "stabilityScore" INTEGER,
    "estimatedValue" REAL,
    "valuationDate" DATETIME,
    "liquidityScore" INTEGER,
    "depreciation" REAL,
    "premium" REAL,
    "renewalDate" DATETIME,
    "coverageAmount" REAL,
    "deductible" REAL,
    "riders" TEXT,
    "policyType" TEXT,
    "insurer" TEXT,
    "nominee" TEXT,
    "cashValue" REAL,
    "maturityValue" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Item_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Item_snapshotId_fkey" FOREIGN KEY ("snapshotId") REFERENCES "Snapshot" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Goal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "targetAmount" REAL NOT NULL,
    "targetDate" DATETIME,
    "priority" INTEGER NOT NULL DEFAULT 5,
    "currentAmount" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Recommendation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "severity" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "suggestedAction" TEXT NOT NULL,
    "estimatedImpact" TEXT,
    "ruleId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Snapshot_date_idx" ON "Snapshot"("date");

-- CreateIndex
CREATE INDEX "Account_type_idx" ON "Account"("type");

-- CreateIndex
CREATE INDEX "Item_accountId_idx" ON "Item"("accountId");

-- CreateIndex
CREATE INDEX "Item_snapshotId_idx" ON "Item"("snapshotId");

-- CreateIndex
CREATE INDEX "Goal_type_idx" ON "Goal"("type");

-- CreateIndex
CREATE INDEX "Recommendation_severity_idx" ON "Recommendation"("severity");
