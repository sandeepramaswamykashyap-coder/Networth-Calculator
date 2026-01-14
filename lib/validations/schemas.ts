import { z } from 'zod'

export const accountTypeSchema = z.enum([
  'ASSET',
  'DEBT',
  'INVESTMENT',
  'INSURANCE',
  'INCOME',
  'REVOLVING_CREDIT',
])

export const ownershipSchema = z.enum(['SELF', 'SPOUSE', 'JOINT', 'FAMILY', 'BUSINESS'])

export const accountSchema = z.object({
  name: z.string().min(1, 'Account name is required'),
  type: accountTypeSchema,
  subtype: z.string().optional(),
  institution: z.string().optional(),
  currency: z.string().default('USD'),
  ownership: ownershipSchema.default('SELF'),
  tags: z.array(z.string()).optional(),
})

export const itemSchema = z.object({
  accountId: z.string(),
  snapshotId: z.string(),
  name: z.string().min(1, 'Item name is required'),
  category: z.string().optional(),
  amount: z.number().default(0),
  units: z.number().optional(),
  price: z.number().optional(),
  interestRate: z.number().optional(),
  maturityDate: z.date().optional(),
  
  // Debt-specific
  principalOutstanding: z.number().optional(),
  emi: z.number().optional(),
  tenureMonths: z.number().optional(),
  nextDueDate: z.date().optional(),
  lender: z.string().optional(),
  secured: z.boolean().optional(),
  
  // Investment-specific
  navOrPrice: z.number().optional(),
  marketValue: z.number().optional(),
  costBasis: z.number().optional(),
  expectedReturn: z.number().optional(),
  lockInEnd: z.date().optional(),
  taxBucket: z.string().optional(),
  
  // Revolving credit-specific
  creditLimit: z.number().optional(),
  currentBalance: z.number().optional(),
  statementDate: z.date().optional(),
  dueDate: z.date().optional(),
  minDue: z.number().optional(),
  apr: z.number().optional(),
  utilization: z.number().optional(),
  
  // Income-specific
  frequency: z.string().optional(),
  nextPayDate: z.date().optional(),
  stabilityScore: z.number().int().min(1).max(10).optional(),
  
  // Asset-specific
  estimatedValue: z.number().optional(),
  valuationDate: z.date().optional(),
  liquidityScore: z.number().int().min(1).max(10).optional(),
  depreciation: z.number().optional(),
  
  // Insurance-specific
  premium: z.number().optional(),
  renewalDate: z.date().optional(),
  coverageAmount: z.number().optional(),
  deductible: z.number().optional(),
  riders: z.array(z.string()).optional(),
  policyType: z.string().optional(),
  insurer: z.string().optional(),
  nominee: z.string().optional(),
  cashValue: z.number().optional(),
  maturityValue: z.number().optional(),
})

export const snapshotSchema = z.object({
  date: z.date(),
  baseCurrency: z.string().default('USD'),
  notes: z.string().optional(),
})

export const goalTypeSchema = z.enum([
  'EMERGENCY_FUND',
  'DEBT_FREEDOM',
  'HOME_DOWN_PAYMENT',
  'RETIREMENT',
  'TRAVEL',
  'EDUCATION',
  'OTHER',
])

export const goalSchema = z.object({
  type: goalTypeSchema,
  name: z.string().min(1, 'Goal name is required'),
  targetAmount: z.number().positive('Target amount must be positive'),
  targetDate: z.date().optional(),
  priority: z.number().int().min(1).max(10).default(5),
  currentAmount: z.number().default(0),
  notes: z.string().optional(),
})

export type AccountInput = z.infer<typeof accountSchema>
export type ItemInput = z.infer<typeof itemSchema>
export type SnapshotInput = z.infer<typeof snapshotSchema>
export type GoalInput = z.infer<typeof goalSchema>
