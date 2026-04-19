import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const body = await request.json()
    const { clientId, vehicleId, driverId, origin, destination, price, status } = body

    const trip = await db.trip.update({
      where: { id },
      data: {
        clientId,
        vehicleId: vehicleId || null,
        driverId: driverId || null,
        origin,
        destination,
        price: parseFloat(price) || 0,
        status: status || undefined,
      }
    })
    return NextResponse.json(trip)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update trip' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    await db.trip.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete trip' }, { status: 500 })
  }
}
