import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const drivers = await db.driver.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(drivers)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch drivers' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const driver = await db.driver.create({ data: body })
    return NextResponse.json(driver, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create driver' }, { status: 500 })
  }
}
