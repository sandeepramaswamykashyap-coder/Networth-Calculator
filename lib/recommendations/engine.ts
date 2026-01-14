import { Prisma } from '@prisma/client'
import { NetWorthMetrics } from '../calculations/networth'
import { calculateNetWorth } from '../calculations/networth'

type ItemWithAccount = Prisma.ItemGetPayload<{
  include: { account: true }
}>

type Goal = {
  type: string
  targetAmount: number
  targetDate?: Date | null
}

export enum RecommendationSeverity {
  INFO = 'INFO',
  WARN = 'WARN',
  CRITICAL = 'CRITICAL',
}

export interface Recommendation {
  severity: RecommendationSeverity
  title: string
  rationale: string
  suggestedAction: string
  estimatedImpact?: string
  ruleId: string
}

export interface Rule {
  id: string
  name: string
  evaluate: (
    metrics: NetWorthMetrics,
    items: ItemWithAccount[],
    goals: Goal[]
  ) => Recommendation | null
}

// Rule implementations
const rules: Rule[] = [
  {
    id: 'emergency_fund_check',
    name: 'Emergency Fund Adequacy',
    evaluate: (metrics, items, goals) => {
      const emergencyFundGoal = goals.find(g => g.type === 'EMERGENCY_FUND')
      if (!emergencyFundGoal) return null

      // Estimate essential expenses as 30% of monthly income (conservative)
      const essentialExpenses = metrics.monthlyIncome * 0.3
      const threeMonthsExpenses = essentialExpenses * 3
      const currentLiquid = metrics.liquidAssets

      if (currentLiquid < threeMonthsExpenses) {
        const gap = threeMonthsExpenses - currentLiquid
        const monthsToBuild = gap / (metrics.monthlyIncome * 0.2) // Assuming 20% savings rate

        return {
          severity: monthsToBuild > 12 ? RecommendationSeverity.CRITICAL : RecommendationSeverity.WARN,
          title: 'Emergency Fund Below Recommended Level',
          rationale: `Your liquid assets (${formatCurrency(currentLiquid)}) are below the recommended 3 months of essential expenses (${formatCurrency(threeMonthsExpenses)}).`,
          suggestedAction: `Aim to save ${formatCurrency(gap)} to reach the 3-month emergency fund target. Consider setting aside 20% of monthly income.`,
          estimatedImpact: `At current savings rate, this would take approximately ${Math.ceil(monthsToBuild)} months.`,
          ruleId: 'emergency_fund_check',
        }
      }

      return null
    },
  },
  {
    id: 'revolving_utilization',
    name: 'Revolving Credit Utilization',
    evaluate: (metrics) => {
      if (metrics.revolvingUtilization === 0) return null

      if (metrics.revolvingUtilization > 80) {
        return {
          severity: RecommendationSeverity.CRITICAL,
          title: 'Very High Credit Utilization',
          rationale: `Your revolving credit utilization is ${metrics.revolvingUtilization.toFixed(1)}%, which can significantly impact your credit score.`,
          suggestedAction: 'Prioritize paying down credit cards and lines of credit. Aim to keep utilization below 30%.',
          estimatedImpact: 'Reducing utilization below 30% can improve credit score by 20-50 points.',
          ruleId: 'revolving_utilization',
        }
      } else if (metrics.revolvingUtilization > 30) {
        return {
          severity: RecommendationSeverity.WARN,
          title: 'High Credit Utilization',
          rationale: `Your revolving credit utilization is ${metrics.revolvingUtilization.toFixed(1)}%, above the recommended 30% threshold.`,
          suggestedAction: 'Consider paying down revolving credit balances to improve credit score and reduce interest costs.',
          estimatedImpact: 'Lowering utilization can improve credit score and reduce interest payments.',
          ruleId: 'revolving_utilization',
        }
      }

      return null
    },
  },
  {
    id: 'high_interest_debt',
    name: 'High Interest Debt',
    evaluate: (metrics, items) => {
      const highInterestThreshold = 15 // 15% APR
      const highInterestDebts = items.filter(
        item => 
          (item.account.type === 'DEBT' || item.account.type === 'REVOLVING_CREDIT') &&
          (item.interestRate || item.apr || 0) > highInterestThreshold &&
          (item.amount || item.currentBalance || 0) > 0
      )

      if (highInterestDebts.length > 0) {
        const highestRate = Math.max(
          ...highInterestDebts.map(d => d.interestRate || d.apr || 0)
        )
        const totalHighInterest = highInterestDebts.reduce(
          (sum, d) => sum + (d.amount || d.currentBalance || 0),
          0
        )

        return {
          severity: RecommendationSeverity.WARN,
          title: 'High Interest Debt Detected',
          rationale: `You have ${formatCurrency(totalHighInterest)} in debt with interest rates above ${highInterestThreshold}% (highest: ${highestRate.toFixed(1)}%).`,
          suggestedAction: 'Consider refinancing high-interest debt or prioritizing payoff. High-interest debt should be paid off before investing.',
          estimatedImpact: `Paying off this debt could save approximately ${formatCurrency(totalHighInterest * (highestRate / 100) * 0.5)} annually in interest.`,
          ruleId: 'high_interest_debt',
        }
      }

      return null
    },
  },
  {
    id: 'dti_ratio',
    name: 'Debt-to-Income Ratio',
    evaluate: (metrics) => {
      if (metrics.monthlyIncome === 0) return null

      if (metrics.dti > 50) {
        return {
          severity: RecommendationSeverity.CRITICAL,
          title: 'Very High Debt-to-Income Ratio',
          rationale: `Your debt-to-income ratio is ${metrics.dti.toFixed(1)}%, which is considered very high and may limit your ability to take on new debt.`,
          suggestedAction: 'Avoid taking on new debt. Focus on paying down existing obligations. Consider debt consolidation if applicable.',
          estimatedImpact: 'Reducing DTI below 40% will improve financial flexibility and creditworthiness.',
          ruleId: 'dti_ratio',
        }
      } else if (metrics.dti > 40) {
        return {
          severity: RecommendationSeverity.WARN,
          title: 'High Debt-to-Income Ratio',
          rationale: `Your debt-to-income ratio is ${metrics.dti.toFixed(1)}%, above the recommended 40% threshold.`,
          suggestedAction: 'Consider reducing debt obligations before taking on new commitments. Focus on highest interest debt first.',
          estimatedImpact: 'Lowering DTI will improve your ability to qualify for loans and reduce financial stress.',
          ruleId: 'dti_ratio',
        }
      }

      return null
    },
  },
  {
    id: 'debt_to_asset',
    name: 'Debt-to-Asset Ratio',
    evaluate: (metrics) => {
      if (metrics.totalAssets === 0) return null

      if (metrics.debtToAsset > 60) {
        return {
          severity: RecommendationSeverity.WARN,
          title: 'High Debt-to-Asset Ratio',
          rationale: `Your debt represents ${metrics.debtToAsset.toFixed(1)}% of your total assets, indicating high leverage.`,
          suggestedAction: 'Focus on building assets and reducing debt. Consider selling non-essential assets to pay down debt if needed.',
          estimatedImpact: 'Reducing debt-to-asset ratio improves financial stability and reduces risk.',
          ruleId: 'debt_to_asset',
        }
      }

      return null
    },
  },
  {
    id: 'goal_progress',
    name: 'Goal Progress Check',
    evaluate: (metrics, items, goals) => {
      const activeGoals = goals.filter(g => g.targetDate && new Date(g.targetDate) > new Date())
      if (activeGoals.length === 0) return null

      const criticalGoals: Recommendation[] = []

      for (const goal of activeGoals) {
        const monthsRemaining = Math.ceil(
          (new Date(goal.targetDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)
        )
        const remaining = goal.targetAmount - (goal as any).currentAmount || 0
        const requiredMonthly = remaining / monthsRemaining

        if (requiredMonthly > metrics.monthlyIncome * 0.3) {
          criticalGoals.push({
            severity: RecommendationSeverity.WARN,
            title: `Insufficient Savings Rate for ${goal.type.replace('_', ' ')} Goal`,
            rationale: `To reach your ${formatCurrency(goal.targetAmount)} goal by the target date, you need to save ${formatCurrency(requiredMonthly)} per month, which is ${((requiredMonthly / metrics.monthlyIncome) * 100).toFixed(1)}% of your income.`,
            suggestedAction: `Consider adjusting the target date, increasing income, or reducing the target amount. Current savings rate may be insufficient.`,
            estimatedImpact: `At current rate, you may fall short by approximately ${formatCurrency(remaining - (metrics.monthlyIncome * 0.2 * monthsRemaining))}.`,
            ruleId: 'goal_progress',
          })
        }
      }

      return criticalGoals.length > 0 ? criticalGoals[0] : null
    },
  },
  {
    id: 'investment_concentration',
    name: 'Investment Concentration Risk',
    evaluate: (metrics, items) => {
      const investments = items.filter(item => item.account.type === 'INVESTMENT')
      if (investments.length === 0) return null

      const totalInvestmentValue = investments.reduce(
        (sum, inv) => sum + (inv.marketValue || inv.amount || 0),
        0
      )

      if (totalInvestmentValue === 0) return null

      // Check if any single investment is > 40% of total
      const concentrationThreshold = 0.4
      const concentrated = investments.find(
        inv => (inv.marketValue || inv.amount || 0) / totalInvestmentValue > concentrationThreshold
      )

      if (concentrated) {
        const concentration = ((concentrated.marketValue || concentrated.amount || 0) / totalInvestmentValue) * 100
        return {
          severity: RecommendationSeverity.INFO,
          title: 'Investment Concentration Risk',
          rationale: `${concentrated.name} represents ${concentration.toFixed(1)}% of your investment portfolio, which may pose concentration risk.`,
          suggestedAction: 'Consider diversifying your portfolio across different asset classes and sectors to reduce risk.',
          estimatedImpact: 'Diversification can reduce portfolio volatility and improve risk-adjusted returns.',
          ruleId: 'investment_concentration',
        }
      }

      return null
    },
  },
]

/**
 * Generate recommendations based on current financial state
 */
export function generateRecommendations(
  items: ItemWithAccount[],
  goals: Goal[]
): Recommendation[] {
  const metrics = calculateNetWorth(items)
  const recommendations: Recommendation[] = []

  for (const rule of rules) {
    const recommendation = rule.evaluate(metrics, items, goals)
    if (recommendation) {
      recommendations.push(recommendation)
    }
  }

  // Sort by severity (CRITICAL > WARN > INFO)
  const severityOrder = {
    [RecommendationSeverity.CRITICAL]: 3,
    [RecommendationSeverity.WARN]: 2,
    [RecommendationSeverity.INFO]: 1,
  }

  return recommendations.sort(
    (a, b) => severityOrder[b.severity] - severityOrder[a.severity]
  )
}

/**
 * Add a new rule to the recommendation engine
 */
export function addRule(rule: Rule): void {
  rules.push(rule)
}

/**
 * Get all available rules
 */
export function getRules(): Rule[] {
  return [...rules]
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
