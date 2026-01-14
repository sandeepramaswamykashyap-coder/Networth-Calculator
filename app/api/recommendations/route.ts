import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { generateRecommendations } from '@/lib/recommendations/engine'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const snapshotId = searchParams.get('snapshotId')

    if (!snapshotId) {
      return NextResponse.json(
        { error: 'snapshotId is required' },
        { status: 400 }
      )
    }

    // Verify snapshot belongs to user
    const snapshot = await prisma.snapshot.findUnique({
      where: { id: snapshotId },
    })

    if (!snapshot || snapshot.userId !== user.id) {
      return NextResponse.json(
        { error: 'Snapshot not found' },
        { status: 404 }
      )
    }

    // Fetch items for the snapshot
    const items = await prisma.item.findMany({
      where: { snapshotId },
      include: {
        account: true,
      },
    })

    // Fetch goals
    const goals = await prisma.goal.findMany({
      where: { userId: user.id },
    })

    // Generate recommendations
    const recommendations = generateRecommendations(
      items,
      goals.map((g: any) => ({
        type: g.type,
        targetAmount: g.targetAmount,
        targetDate: g.targetDate,
        currentAmount: g.currentAmount,
      }))
    )

    return NextResponse.json(recommendations)
  } catch (error) {
    console.error('Error generating recommendations:', error)
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}
