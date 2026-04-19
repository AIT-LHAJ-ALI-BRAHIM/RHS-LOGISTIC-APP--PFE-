const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
  console.log('Generating sample data...')

  const c1 = await db.client.create({
    data: { name: 'Atlas Logistique', email: 'contact@atlas.ma', phone: '0661000001', address: 'Casablanca' }
  })
  const c2 = await db.client.create({
    data: { name: 'Menara Distribution', email: 'contact@menara.ma', phone: '0661000002', address: 'Marrakech' }
  })

  const v1 = await db.vehicle.create({
    data: { registration: 'A-12345-1', brand: 'Volvo', type: 'camion', capacity: 20 }
  })
  const v2 = await db.vehicle.create({
    data: { registration: 'B-98765-6', brand: 'Scania', type: 'camion', capacity: 25 }
  })

  const d1 = await db.driver.create({
    data: { name: 'Ahmed', cin: `AE${Math.floor(Math.random() * 10000)}`, phone: '0600000001' }
  })
  const d2 = await db.driver.create({
    data: { name: 'Youssef', cin: `BJ${Math.floor(Math.random() * 10000)}`, phone: '0600000002' }
  })

  const t1 = await db.trip.create({
    data: {
      reference: `TRIP-2026-${Math.floor(Math.random() * 10000)}`,
      clientId: c1.id,
      vehicleId: v1.id,
      driverId: d1.id,
      origin: 'Casablanca',
      destination: 'Tanger',
      status: 'terminé',
      price: 4500
    }
  })

  const t2 = await db.trip.create({
    data: {
      reference: `TRIP-2026-${Math.floor(Math.random() * 10000)}`,
      clientId: c2.id,
      vehicleId: v2.id,
      driverId: d2.id,
      origin: 'Agadir',
      destination: 'Rabat',
      status: 'en_cours',
      price: 6000
    }
  })

  await db.payment.create({
    data: {
      clientId: c1.id,
      tripId: t1.id,
      amount: 4500,
      method: 'virement',
      notes: 'Paiement complet mission Casablanca-Tanger'
    }
  })

  console.log('Example data inserted successfully!')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await db.$disconnect())
