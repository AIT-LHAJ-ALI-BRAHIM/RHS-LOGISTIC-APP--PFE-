import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Total encaissements
    const totalRevenue = await db.payment.aggregate({
      _sum: { amount: true }
    })

    const activeClients = await db.client.count()
    const activeTrips = await db.trip.count({ where: { status: { in: ['planifié', 'en_cours'] } } })
    const totalVehicles = await db.vehicle.count()
    const totalDrivers = await db.driver.count()

    const recentPayments = await db.payment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true, trip: true }
    })

    const recentTrips = await db.trip.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true, vehicle: true, driver: true }
    })

    return NextResponse.json({
      totalRevenue: Number(totalRevenue._sum.amount) || 0,
      activeClients,
      activeTrips,
      totalVehicles,
      totalDrivers,
      recentPayments,
      recentTrips,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
