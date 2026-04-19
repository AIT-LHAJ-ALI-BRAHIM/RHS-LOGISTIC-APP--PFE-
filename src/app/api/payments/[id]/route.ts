import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { clientId, tripId, amount, method, reference, notes, date } = body

    const payment = await db.payment.update({
      where: { id },
      data: {
        clientId,
        tripId: tripId === 'none' ? null : (tripId || null),
        amount: parseFloat(amount),
        method,
        reference,
        notes,
        date: date ? new Date(date) : new Date(),
      }
    })
    
    return NextResponse.json(payment)
  } catch (error) {
    console.error('Failed to update payment:', error)
    return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    // Check if the payment exists and has an invoice attached
    const payment = await db.payment.findUnique({ where: { id } })
    
    if (payment?.invoiceId) {
      // Revert the invoice paid amount if needed
      const invoice = await db.invoice.findUnique({ where: { id: payment.invoiceId } })
      if (invoice) {
        const newPaidAmount = Math.max(0, invoice.paidAmount - payment.amount)
        const newStatus = newPaidAmount >= invoice.amount ? 'payée' : newPaidAmount > 0 ? 'partiellement_payée' : 'en_attente'
        
        await db.invoice.update({
          where: { id: invoice.id },
          data: { paidAmount: newPaidAmount, status: newStatus }
        })
      }
    }

    // Delete the payment
    await db.payment.delete({ where: { id } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete payment:', error)
    return NextResponse.json({ error: 'Failed to delete payment' }, { status: 500 })
  }
}
