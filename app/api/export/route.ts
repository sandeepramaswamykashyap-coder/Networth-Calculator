import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'json'
    const snapshotId = searchParams.get('snapshotId')

    if (format === 'json') {
      // Export user's data only
      const data = {
        snapshots: await prisma.snapshot.findMany({
          where: { userId: user.id },
          include: {
            items: {
              include: {
                account: true,
              },
            },
          },
        }),
        accounts: await prisma.account.findMany({
          where: { userId: user.id },
        }),
        goals: await prisma.goal.findMany({
          where: { userId: user.id },
        }),
      }

      return NextResponse.json(data, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="net-worth-export.json"',
        },
      })
    } else if (format === 'csv') {
      if (!snapshotId) {
        return NextResponse.json(
          { error: 'snapshotId is required for CSV export' },
          { status: 400 }
        )
      }

      const snapshot = await prisma.snapshot.findUnique({
        where: { id: snapshotId },
        include: {
          items: {
            include: {
              account: true,
            },
          },
        },
      })

      if (!snapshot || snapshot.userId !== user.id) {
        return NextResponse.json(
          { error: 'Snapshot not found' },
          { status: 404 }
        )
      }

      // Generate CSV
      const headers = [
        'Account Name',
        'Account Type',
        'Item Name',
        'Category',
        'Amount',
        'Currency',
        'Ownership',
      ]
      const rows = snapshot.items.map((item: any) => [
        item.account.name,
        item.account.type,
        item.name,
        item.category || '',
        item.amount.toString(),
        item.account.currency,
        item.account.ownership,
      ])

      const csv = [
        headers.join(','),
        ...rows.map((row: string[]) => row.map((cell: string) => `"${cell}"`).join(',')),
      ].join('\n')

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="snapshot-${snapshot.date.toISOString().split('T')[0]}.csv"`,
        },
      })
    }

    return NextResponse.json(
      { error: 'Invalid format. Use json or csv' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error exporting data:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}
