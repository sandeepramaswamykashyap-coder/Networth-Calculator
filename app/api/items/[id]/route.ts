import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { itemSchema } from '@/lib/validations/schemas'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        account: true,
        snapshot: true,
      },
    })

    if (!item) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      )
    }

    // Verify ownership through account or snapshot
    if (item.account.userId !== user.id && item.snapshot.userId !== user.id) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(item)
  } catch (error) {
    console.error('Error fetching item:', error)
    return NextResponse.json(
      { error: 'Failed to fetch item' },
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
    const existing = await prisma.item.findUnique({
      where: { id },
      include: { account: true, snapshot: true },
    })
    
    if (!existing || (existing.account.userId !== user.id && existing.snapshot.userId !== user.id)) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    
    // Verify new account/snapshot belong to user if changed
    if (body.accountId && body.accountId !== existing.accountId) {
      const account = await prisma.account.findUnique({ where: { id: body.accountId } })
      if (!account || account.userId !== user.id) {
        return NextResponse.json(
          { error: 'Account not found' },
          { status: 404 }
        )
      }
    }
    
    if (body.snapshotId && body.snapshotId !== existing.snapshotId) {
      const snapshot = await prisma.snapshot.findUnique({ where: { id: body.snapshotId } })
      if (!snapshot || snapshot.userId !== user.id) {
        return NextResponse.json(
          { error: 'Snapshot not found' },
          { status: 404 }
        )
      }
    }

    const validated = itemSchema.parse({
      ...body,
      maturityDate: body.maturityDate ? new Date(body.maturityDate) : undefined,
      nextDueDate: body.nextDueDate ? new Date(body.nextDueDate) : undefined,
      statementDate: body.statementDate ? new Date(body.statementDate) : undefined,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      nextPayDate: body.nextPayDate ? new Date(body.nextPayDate) : undefined,
      valuationDate: body.valuationDate ? new Date(body.valuationDate) : undefined,
      renewalDate: body.renewalDate ? new Date(body.renewalDate) : undefined,
      lockInEnd: body.lockInEnd ? new Date(body.lockInEnd) : undefined,
      riders: body.riders ? JSON.stringify(body.riders) : undefined,
    })

    const item = await prisma.item.update({
      where: { id },
      data: validated as any,
    })

    return NextResponse.json(item)
  } catch (error: any) {
    console.error('Error updating item:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to update item' },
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
    const existing = await prisma.item.findUnique({
      where: { id },
      include: { account: true, snapshot: true },
    })
    
    if (!existing || (existing.account.userId !== user.id && existing.snapshot.userId !== user.id)) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      )
    }

    await prisma.item.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting item:', error)
    return NextResponse.json(
      { error: 'Failed to delete item' },
      { status: 500 }
    )
  }
}
