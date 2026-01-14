import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { snapshotSchema } from '@/lib/validations/schemas'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET() {
  try {
    const user = await requireAuth()
    const snapshots = await prisma.snapshot.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      include: {
        items: {
          include: {
            account: true,
          },
        },
      },
    })
    return NextResponse.json(snapshots)
  } catch (error) {
    console.error('Error fetching snapshots:', error)
    return NextResponse.json(
      { error: 'Failed to fetch snapshots' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const validated = snapshotSchema.parse({
      ...body,
      date: new Date(body.date),
    })

    const snapshot = await prisma.snapshot.create({
      data: {
        ...validated,
        userId: user.id,
      },
    })

    return NextResponse.json(snapshot, { status: 201 })
  } catch (error: any) {
    console.error('Error creating snapshot:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create snapshot' },
      { status: 500 }
    )
  }
}
