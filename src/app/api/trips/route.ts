import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const trips = await db.trip.findMany({
      include: { 
        client: true, 
        driver: true, 
        vehicle: true,
        payments: true 
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(trips)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch trips' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const randomId = Math.floor(1000 + Math.random() * 9000);
    const reference = `TRIP-2026-${randomId}`;

    const trip = await db.trip.create({ 
      data: { ...body, reference },
      include: { client: true, driver: true, vehicle: true }
    })
    return NextResponse.json(trip, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create trip', details: String(error) }, { status: 500 })
  }
}
