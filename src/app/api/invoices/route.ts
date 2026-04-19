import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const invoices = await db.invoice.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
        trip: { include: { vehicle: true, driver: true } },
        payments: true,
      }
    })
    return NextResponse.json(invoices)
  } catch (error) {
    console.error('Invoices fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tripId, notes } = body

    const trip = await db.trip.findUnique({
      where: { id: tripId },
      include: { client: true }
    })
    if (!trip) return NextResponse.json({ error: 'Mission introuvable' }, { status: 400 })

    const count = await db.invoice.count()
    const number = `FAC-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

    const invoice = await db.invoice.create({
      data: {
        number,
        tripId: trip.id,
        clientId: trip.clientId,
        amount: trip.price,
        paidAmount: 0,
        notes: notes || null,
      },
      include: { client: true, trip: { include: { vehicle: true, driver: true } } }
    })

    return NextResponse.json(invoice, { status: 201 })
  } catch (error: any) {
    console.error('Invoice creation error:', error)
    return NextResponse.json({ error: 'Failed to create invoice', details: error.message }, { status: 500 })
  }
}
