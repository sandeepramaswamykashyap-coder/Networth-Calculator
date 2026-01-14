type ItemWithAccount = {
  id: string
  amount: number | null
  account: {
    id: string
    type: string
    subtype: string | null
    name: string
  }
  currentBalance?: number | null
  creditLimit?: number | null
  emi?: number | null
  nextDueDate?: Date | null
  dueDate?: Date | null
  minDue?: number | null
  frequency?: string | null
  [key: string]: any
}

export interface NetWorthMetrics {
  totalAssets: number
  totalLiabilities: number
  netWorth: number
  liquidAssets: number
  shortTermLiabilities: number
  liquidNetWorth: number
  revolvingUtilization: number
  debtToAsset: number
  monthlyIncome: number
  dti: number
}

export interface TrendDelta {
  absolute: number
  percentage: number
}

export interface CategoryContribution {
  category: string
  change: number
  percentage: number
}

const LIQUID_ASSET_SUBTYPES = ['CASH', 'SAVINGS', 'CHECKING']
const SHORT_TERM_DAYS = 90

/**
 * Calculate net worth metrics for a given set of items
 */
export function calculateNetWorth(items: ItemWithAccount[]): NetWorthMetrics {
  let totalAssets = 0
  let totalLiabilities = 0
  let liquidAssets = 0
  let shortTermLiabilities = 0
  let totalRevolvingBalance = 0
  let totalRevolvingLimit = 0
  let monthlyDebtObligations = 0
  let monthlyIncome = 0

  for (const item of items) {
    const amount = item.amount || 0
    const accountType = item.account.type

    if (accountType === 'ASSET') {
      totalAssets += amount
      
      // Check if it's a liquid asset
      const subtype = item.account.subtype
      if (subtype && LIQUID_ASSET_SUBTYPES.includes(subtype)) {
        liquidAssets += amount
      }
    } else if (accountType === 'DEBT') {
      totalLiabilities += amount
      
      // Check if it's short-term (due within 90 days)
      if (item.nextDueDate) {
        const daysUntilDue = Math.floor(
          (new Date(item.nextDueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        )
        if (daysUntilDue <= SHORT_TERM_DAYS && daysUntilDue >= 0) {
          shortTermLiabilities += item.emi || amount * 0.1 // Estimate if no EMI
        }
      }
      
      // Add EMI to monthly debt obligations
      if (item.emi) {
        monthlyDebtObligations += item.emi
      }
    } else if (accountType === 'REVOLVING_CREDIT') {
      const balance = item.currentBalance || amount
      const limit = item.creditLimit || 0
      
      totalLiabilities += balance
      totalRevolvingBalance += balance
      totalRevolvingLimit += limit
      
      // Add minimum due to short-term liabilities
      if (item.minDue) {
        shortTermLiabilities += item.minDue
        monthlyDebtObligations += item.minDue
      } else if (item.dueDate) {
        const daysUntilDue = Math.floor(
          (new Date(item.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        )
        if (daysUntilDue <= SHORT_TERM_DAYS && daysUntilDue >= 0) {
          shortTermLiabilities += balance * 0.02 // Estimate 2% minimum
        }
      }
    } else if (accountType === 'INCOME') {
      const incomeAmount = amount
      const frequency = item.frequency || 'monthly'
      
      // Normalize to monthly
      let monthlyAmount = incomeAmount
      switch (frequency.toLowerCase()) {
        case 'weekly':
          monthlyAmount = incomeAmount * 4.33
          break
        case 'biweekly':
          monthlyAmount = incomeAmount * 2.17
          break
        case 'quarterly':
          monthlyAmount = incomeAmount / 3
          break
        case 'annual':
        case 'yearly':
          monthlyAmount = incomeAmount / 12
          break
        case 'monthly':
        default:
          monthlyAmount = incomeAmount
      }
      
      monthlyIncome += monthlyAmount
    }
  }

  const netWorth = totalAssets - totalLiabilities
  const liquidNetWorth = liquidAssets - shortTermLiabilities
  const revolvingUtilization = totalRevolvingLimit > 0 
    ? (totalRevolvingBalance / totalRevolvingLimit) * 100 
    : 0
  const debtToAsset = totalAssets > 0 
    ? (totalLiabilities / totalAssets) * 100 
    : 0
  const dti = monthlyIncome > 0 
    ? (monthlyDebtObligations / monthlyIncome) * 100 
    : 0

  return {
    totalAssets,
    totalLiabilities,
    netWorth,
    liquidAssets,
    shortTermLiabilities,
    liquidNetWorth,
    revolvingUtilization,
    debtToAsset,
    monthlyIncome,
    dti,
  }
}

/**
 * Calculate trend delta between two net worth values
 */
export function calculateTrendDelta(
  current: number,
  previous: number
): TrendDelta {
  const absolute = current - previous
  const percentage = previous !== 0 
    ? (absolute / Math.abs(previous)) * 100 
    : absolute !== 0 ? 100 : 0

  return { absolute, percentage }
}

/**
 * Calculate category contributions to net worth change
 */
export function calculateCategoryContributions(
  currentItems: ItemWithAccount[],
  previousItems: ItemWithAccount[]
): CategoryContribution[] {
  const currentByCategory = new Map<string, number>()
  const previousByCategory = new Map<string, number>()

  // Group current items by category/account type
  for (const item of currentItems) {
    const category = item.category || item.account.type
    const current = currentByCategory.get(category) || 0
    currentByCategory.set(category, current + (item.amount || 0))
  }

  // Group previous items by category/account type
  for (const item of previousItems) {
    const category = item.category || item.account.type
    const current = previousByCategory.get(category) || 0
    previousByCategory.set(category, current + (item.amount || 0))
  }

  // Calculate changes
  const contributions: CategoryContribution[] = []
  const allCategories = new Set([
    ...currentByCategory.keys(),
    ...previousByCategory.keys(),
  ])

  let totalChange = 0
  for (const category of allCategories) {
    const current = currentByCategory.get(category) || 0
    const previous = previousByCategory.get(category) || 0
    const change = current - previous
    totalChange += Math.abs(change)
    
    contributions.push({
      category,
      change,
      percentage: 0, // Will calculate after we have total
    })
  }

  // Calculate percentages
  if (totalChange > 0) {
    for (const contribution of contributions) {
      contribution.percentage = (Math.abs(contribution.change) / totalChange) * 100
    }
  }

  return contributions.sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
}
