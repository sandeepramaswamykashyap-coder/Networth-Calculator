'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { formatCurrency, formatPercentage } from '@/utils/format'
import { calculateNetWorth, calculateTrendDelta } from '@/lib/calculations/networth'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

interface Snapshot {
  id: string
  date: string
  baseCurrency: string
  items: Array<{
    id: string
    amount: number
    account: {
      id: string
      type: string
      name: string
    }
  }>
}

export default function Dashboard() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [currentSnapshot, setCurrentSnapshot] = useState<Snapshot | null>(null)
  const [previousSnapshot, setPreviousSnapshot] = useState<Snapshot | null>(null)
  const [metrics, setMetrics] = useState<any>(null)
  const [trend, setTrend] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSnapshots()
  }, [])

  useEffect(() => {
    if (currentSnapshot) {
      const items = currentSnapshot.items.map(item => ({
        ...item,
        account: {
          ...item.account,
          type: item.account.type as any,
        },
      })) as any

      const calculated = calculateNetWorth(items)
      setMetrics(calculated)

      if (previousSnapshot) {
        const prevItems = previousSnapshot.items.map(item => ({
          ...item,
          account: {
            ...item.account,
            type: item.account.type as any,
          },
        })) as any

        const prevMetrics = calculateNetWorth(prevItems)
        const trendDelta = calculateTrendDelta(calculated.netWorth, prevMetrics.netWorth)
        setTrend(trendDelta)
      }
    }
  }, [currentSnapshot, previousSnapshot])

  async function fetchSnapshots() {
    try {
      const response = await fetch('/api/snapshots')
      const data = await response.json()
      setSnapshots(data)
      
      if (data.length > 0) {
        setCurrentSnapshot(data[0])
        if (data.length > 1) {
          setPreviousSnapshot(data[1])
        }
      }
    } catch (error) {
      console.error('Error fetching snapshots:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!currentSnapshot) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Snapshots Yet</h2>
        <p className="text-gray-600 mb-6">Create your first snapshot to start tracking your net worth.</p>
        <Link href="/snapshots">
          <Button>Create Snapshot</Button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Latest snapshot: {new Date(currentSnapshot.date).toLocaleDateString()}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="text-sm text-gray-600 mb-1">Net Worth</div>
          <div className="text-3xl font-bold text-gray-900">
            {metrics ? formatCurrency(metrics.netWorth) : '—'}
          </div>
          {trend && (
            <div className={`text-sm mt-2 ${trend.absolute >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend.absolute >= 0 ? '↑' : '↓'} {formatCurrency(Math.abs(trend.absolute))} ({formatPercentage(trend.percentage)})
            </div>
          )}
        </Card>

        <Card>
          <div className="text-sm text-gray-600 mb-1">Total Assets</div>
          <div className="text-3xl font-bold text-gray-900">
            {metrics ? formatCurrency(metrics.totalAssets) : '—'}
          </div>
        </Card>

        <Card>
          <div className="text-sm text-gray-600 mb-1">Total Liabilities</div>
          <div className="text-3xl font-bold text-gray-900">
            {metrics ? formatCurrency(metrics.totalLiabilities) : '—'}
          </div>
        </Card>

        <Card>
          <div className="text-sm text-gray-600 mb-1">Liquid Net Worth</div>
          <div className="text-3xl font-bold text-gray-900">
            {metrics ? formatCurrency(metrics.liquidNetWorth) : '—'}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card title="Key Ratios">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Debt-to-Asset</span>
                <span className="font-semibold">
                  {metrics ? formatPercentage(metrics.debtToAsset) : '—'}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Revolving Utilization</span>
                <span className="font-semibold">
                  {metrics ? formatPercentage(metrics.revolvingUtilization) : '—'}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Debt-to-Income (DTI)</span>
                <span className="font-semibold">
                  {metrics ? formatPercentage(metrics.dti) : '—'}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Liquidity">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Liquid Assets</span>
                <span className="font-semibold">
                  {metrics ? formatCurrency(metrics.liquidAssets) : '—'}
                </span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Short-term Liabilities</span>
                <span className="font-semibold">
                  {metrics ? formatCurrency(metrics.shortTermLiabilities) : '—'}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Income">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Monthly Income</span>
                <span className="font-semibold">
                  {metrics ? formatCurrency(metrics.monthlyIncome) : '—'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/snapshots">
          <Button>Manage Snapshots</Button>
        </Link>
        <Link href="/accounts">
          <Button variant="secondary">Manage Accounts</Button>
        </Link>
        <Link href="/insights">
          <Button variant="secondary">View Insights</Button>
        </Link>
      </div>
    </div>
  )
}
