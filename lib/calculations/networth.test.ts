import { describe, it, expect } from 'vitest'
import { calculateNetWorth, calculateTrendDelta } from './networth'

describe('calculateNetWorth', () => {
  it('should calculate net worth correctly', () => {
    const items = [
      {
        id: '1',
        amount: 100000,
        account: { id: '1', type: 'ASSET', name: 'Savings', subtype: 'SAVINGS' },
      },
      {
        id: '2',
        amount: 50000,
        account: { id: '2', type: 'DEBT', name: 'Loan' },
      },
    ] as any

    const metrics = calculateNetWorth(items)

    expect(metrics.totalAssets).toBe(100000)
    expect(metrics.totalLiabilities).toBe(50000)
    expect(metrics.netWorth).toBe(50000)
  })

  it('should calculate liquid assets correctly', () => {
    const items = [
      {
        id: '1',
        amount: 50000,
        account: { id: '1', type: 'ASSET', name: 'Savings', subtype: 'SAVINGS' },
      },
      {
        id: '2',
        amount: 200000,
        account: { id: '2', type: 'ASSET', name: 'House', subtype: 'REAL_ESTATE_PRIMARY' },
      },
    ] as any

    const metrics = calculateNetWorth(items)

    expect(metrics.liquidAssets).toBe(50000)
    expect(metrics.totalAssets).toBe(250000)
  })

  it('should calculate revolving utilization', () => {
    const items = [
      {
        id: '1',
        amount: 2000,
        currentBalance: 2000,
        creditLimit: 10000,
        account: { id: '1', type: 'REVOLVING_CREDIT', name: 'Credit Card' },
      },
    ] as any

    const metrics = calculateNetWorth(items)

    expect(metrics.revolvingUtilization).toBe(20)
  })
})

describe('calculateTrendDelta', () => {
  it('should calculate positive trend correctly', () => {
    const delta = calculateTrendDelta(110000, 100000)
    expect(delta.absolute).toBe(10000)
    expect(delta.percentage).toBe(10)
  })

  it('should calculate negative trend correctly', () => {
    const delta = calculateTrendDelta(90000, 100000)
    expect(delta.absolute).toBe(-10000)
    expect(delta.percentage).toBe(-10)
  })

  it('should handle zero previous value', () => {
    const delta = calculateTrendDelta(10000, 0)
    expect(delta.absolute).toBe(10000)
    expect(delta.percentage).toBe(100)
  })
})
