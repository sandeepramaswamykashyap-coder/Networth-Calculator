import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { snapshotSchema } from '@/lib/validations/schemas'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const snapshot = await prisma.snapshot.findUnique({
      where: { id },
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

    return NextResponse.json(snapshot)
  } catch (error) {
    console.error('Error fetching snapshot:', error)
    return NextResponse.json(
      { error: 'Failed to fetch snapshot' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const { id } = await params
    
    // Verify ownership
    const existing = await prisma.snapshot.findUnique({ where: { id } })
    if (!existing || existing.userId !== user.id) {
      return NextResponse.json(
        { error: 'Snapshot not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const validated = snapshotSchema.parse({
      ...body,
      date: new Date(body.date),
    })

    const snapshot = await prisma.snapshot.update({
      where: { id },
      data: validated,
    })

    return NextResponse.json(snapshot)
  } catch (error: any) {
    console.error('Error updating snapshot:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update snapshot' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const { id } = await params
    
    // Verify ownership
    const existing = await prisma.snapshot.findUnique({ where: { id } })
    if (!existing || existing.userId !== user.id) {
      return NextResponse.json(
        { error: 'Snapshot not found' },
        { status: 404 }
      )
    }

    await prisma.snapshot.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting snapshot:', error)
    return NextResponse.json(
      { error: 'Failed to delete snapshot' },
      { status: 500 }
    )
  }
}
