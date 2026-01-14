import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create accounts
  const savingsAccount = await prisma.account.create({
    data: {
      name: 'Primary Savings',
      type: 'ASSET',
      subtype: 'SAVINGS',
      institution: 'Bank of Example',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  const checkingAccount = await prisma.account.create({
    data: {
      name: 'Checking Account',
      type: 'ASSET',
      subtype: 'CHECKING',
      institution: 'Bank of Example',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  const creditCard = await prisma.account.create({
    data: {
      name: 'Credit Card',
      type: 'REVOLVING_CREDIT',
      subtype: 'CREDIT_CARD',
      institution: 'Credit Bank',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  const homeLoan = await prisma.account.create({
    data: {
      name: 'Home Mortgage',
      type: 'DEBT',
      subtype: 'HOME_LOAN',
      institution: 'Mortgage Bank',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  const investmentAccount = await prisma.account.create({
    data: {
      name: 'Investment Portfolio',
      type: 'INVESTMENT',
      subtype: 'MUTUAL_FUNDS',
      institution: 'Investment Firm',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  const salaryAccount = await prisma.account.create({
    data: {
      name: 'Salary',
      type: 'INCOME',
      subtype: 'SALARY',
      institution: 'Employer',
      currency: 'USD',
      ownership: 'SELF',
    },
  })

  // Create snapshot
  const snapshot = await prisma.snapshot.create({
    data: {
      date: new Date(),
      baseCurrency: 'USD',
      notes: 'Initial snapshot',
    },
  })

  // Create items
  await prisma.item.create({
    data: {
      accountId: savingsAccount.id,
      snapshotId: snapshot.id,
      name: 'Savings Balance',
      amount: 50000,
      liquidityScore: 10,
    },
  })

  await prisma.item.create({
    data: {
      accountId: checkingAccount.id,
      snapshotId: snapshot.id,
      name: 'Checking Balance',
      amount: 5000,
      liquidityScore: 10,
    },
  })

  await prisma.item.create({
    data: {
      accountId: creditCard.id,
      snapshotId: snapshot.id,
      name: 'Credit Card Balance',
      amount: 2000,
      currentBalance: 2000,
      creditLimit: 10000,
      apr: 18.5,
      utilization: 20,
    },
  })

  await prisma.item.create({
    data: {
      accountId: homeLoan.id,
      snapshotId: snapshot.id,
      name: 'Mortgage Principal',
      amount: 200000,
      principalOutstanding: 200000,
      interestRate: 3.5,
      emi: 1200,
      tenureMonths: 240,
      nextDueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      lender: 'Mortgage Bank',
      secured: true,
    },
  })

  await prisma.item.create({
    data: {
      accountId: investmentAccount.id,
      snapshotId: snapshot.id,
      name: '401(k) Portfolio',
      amount: 150000,
      marketValue: 150000,
      costBasis: 120000,
    },
  })

  await prisma.item.create({
    data: {
      accountId: salaryAccount.id,
      snapshotId: snapshot.id,
      name: 'Monthly Salary',
      amount: 8000,
      frequency: 'monthly',
      nextPayDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  })

  // Create goals
  await prisma.goal.create({
    data: {
      type: 'EMERGENCY_FUND',
      name: 'Emergency Fund',
      targetAmount: 25000,
      targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      priority: 8,
      currentAmount: 55000,
      notes: '3 months of expenses',
    },
  })

  await prisma.goal.create({
    data: {
      type: 'DEBT_FREEDOM',
      name: 'Pay Off Credit Card',
      targetAmount: 2000,
      targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      priority: 7,
      currentAmount: 0,
    },
  })

  await prisma.goal.create({
    data: {
      type: 'RETIREMENT',
      name: 'Retirement Savings',
      targetAmount: 1000000,
      targetDate: new Date(Date.now() + 20 * 365 * 24 * 60 * 60 * 1000),
      priority: 9,
      currentAmount: 150000,
    },
  })

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
