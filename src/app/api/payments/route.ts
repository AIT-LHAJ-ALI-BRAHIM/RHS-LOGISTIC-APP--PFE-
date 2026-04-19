import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const payments = await db.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
        trip: { include: { vehicle: true, driver: true } },
        invoice: true,
      }
    })
    return NextResponse.json(payments)
  } catch (error) {
    console.error('Payments fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, tripId, invoiceId, amount, method, reference, notes, date } = body

    if (!clientId || !amount) {
      return NextResponse.json({ error: 'Client and amount are required' }, { status: 400 })
    }

    const payment = await db.payment.create({
      data: {
        clientId,
        tripId: tripId || null,
        invoiceId: invoiceId || null,
        amount: parseFloat(amount),
        method: method || 'espèces',
        reference: reference || null,
        notes: notes || null,
        date: date ? new Date(date) : new Date(),
      },
      include: { client: true }
    })

    // If there is an invoice, update it
    if (invoiceId) {
      const invoice = await db.invoice.findUnique({ where: { id: invoiceId } })
      if (invoice) {
        const newPaidAmount = invoice.paidAmount + parseFloat(amount)
        const newStatus = newPaidAmount >= invoice.amount ? 'payée' : 'partiellement_payée'
        await db.invoice.update({
          where: { id: invoiceId },
          data: { paidAmount: newPaidAmount, status: newStatus }
        })
      }
    }

    return NextResponse.json(payment, { status: 201 })
  } catch (error: any) {
    console.error('Payment creation error:', error)
    return NextResponse.json({ error: 'Failed to create payment', details: error.message }, { status: 500 })
  }
}
