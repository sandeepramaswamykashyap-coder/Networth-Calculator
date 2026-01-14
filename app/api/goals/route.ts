import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { goalSchema } from '@/lib/validations/schemas'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET() {
  try {
    const user = await requireAuth()
    const goals = await prisma.goal.findMany({
      where: { userId: user.id },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    })
    return NextResponse.json(goals)
  } catch (error) {
    console.error('Error fetching goals:', error)
    return NextResponse.json(
      { error: 'Failed to fetch goals' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const validated = goalSchema.parse({
      ...body,
      targetDate: body.targetDate ? new Date(body.targetDate) : undefined,
    })

    const goal = await prisma.goal.create({
      data: {
        ...validated,
        userId: user.id,
      },
    })

    return NextResponse.json(goal, { status: 201 })
  } catch (error: any) {
    console.error('Error creating goal:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create goal' },
      { status: 500 }
    )
  }
}
