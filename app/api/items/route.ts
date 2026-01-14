import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/client'
import { itemSchema } from '@/lib/validations/schemas'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const snapshotId = searchParams.get('snapshotId')
    const accountId = searchParams.get('accountId')

    const where: any = {}
    if (snapshotId) {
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
      where.snapshotId = snapshotId
    }
    if (accountId) {
      // Verify account belongs to user
      const account = await prisma.account.findUnique({
        where: { id: accountId },
      })
      if (!account || account.userId !== user.id) {
        return NextResponse.json(
          { error: 'Account not found' },
          { status: 404 }
        )
      }
      where.accountId = accountId
    }

    const items = await prisma.item.findMany({
      where,
      include: {
        account: true,
        snapshot: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(items)
  } catch (error) {
    console.error('Error fetching items:', error)
    return NextResponse.json(
      { error: 'Failed to fetch items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    
    // Verify account and snapshot belong to user
    if (body.accountId) {
      const account = await prisma.account.findUnique({
        where: { id: body.accountId },
      })
      if (!account || account.userId !== user.id) {
        return NextResponse.json(
          { error: 'Account not found' },
          { status: 404 }
        )
      }
    }
    
    if (body.snapshotId) {
      const snapshot = await prisma.snapshot.findUnique({
        where: { id: body.snapshotId },
      })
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

    const item = await prisma.item.create({
      data: validated as any,
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error: any) {
    console.error('Error creating item:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create item' },
      { status: 500 }
    )
  }
}
