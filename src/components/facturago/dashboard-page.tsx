'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  TrendingUp,
  Users,
  Truck,
  Map,
  Contact,
  ArrowRight,
  CreditCard
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/helpers'

interface DashboardProps {
  onNavigate: (page: string) => void
}

export default function DashboardPage({ onNavigate }: DashboardProps) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((d) => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const today = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date())

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#006040] to-[#008060] rounded-2xl p-8 text-white shadow-lg overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-3xl font-extrabold tracking-tight">Bienvenue !</h2>
          <p className="text-white/80 mt-2 text-lg font-medium capitalize">{today}</p>
        </div>
        <div className="absolute top-[-20%] right-[-5%] opacity-10">
          <Truck className="w-64 h-64" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm hover:shadow-md transition cursor-pointer bg-white" onClick={() => onNavigate('payments')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Encaissé</p>
                <p className="text-3xl font-black mt-1 text-emerald-600">{formatCurrency(data?.totalRevenue || 0)}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shadow-sm border border-emerald-100">
                <span className="font-black text-emerald-600 text-sm tracking-widest">MAD</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition cursor-pointer bg-white" onClick={() => onNavigate('trips')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Missions Actives</p>
                <p className="text-3xl font-black mt-1 text-blue-600">{data?.activeTrips || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                <Map className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition cursor-pointer bg-white" onClick={() => onNavigate('clients')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Clients</p>
                <p className="text-3xl font-black mt-1 text-purple-600">{data?.activeClients || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition cursor-pointer bg-white" onClick={() => onNavigate('vehicles')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Véhicules Flotte</p>
                <p className="text-3xl font-black mt-1 text-red-500">{data?.totalVehicles || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
                <Truck className="w-6 h-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition cursor-pointer bg-white" onClick={() => onNavigate('drivers')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Chauffeurs Équipe</p>
                <p className="text-3xl font-black mt-1 text-teal-600">{data?.totalDrivers || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center">
                <Contact className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
        {/* Recent Trips */}
        <Card className="border-none shadow-lg rounded-2xl overflow-hidden bg-white">
          <CardHeader className="pb-4 bg-[#fcfdfc] border-b border-gray-50 px-6">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-lg font-bold text-gray-800">
                <Map className="w-5 h-5 text-[#008060]" />
                Missions Récentes
              </CardTitle>
              <button onClick={() => onNavigate('trips')} className="text-[#008060] text-sm font-bold flex items-center hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition">
                Voir tout <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-50">
              {data?.recentTrips?.map((trip: any) => (
                <div key={trip.id} className="px-6 py-4 hover:bg-emerald-50/20 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-900 border-l-4 border-emerald-500 pl-3">{trip.reference}</span>
                      <p className="text-xs text-gray-500 mt-1 pl-4 font-medium uppercase tracking-tight">{trip.origin} → {trip.destination}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 pl-4 font-bold">{trip.client?.name}</p>
                    </div>
                    <Badge variant="secondary" className={`font-bold px-3 py-1 rounded-full text-[10px] ${
                      trip.status === 'en_cours' ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-100' :
                      trip.status === 'terminé' ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100' :
                      'bg-gray-50 text-gray-500 ring-1 ring-gray-100'
                    }`}>
                      {trip.status}
                    </Badge>
                  </div>
                </div>
              ))}
              {(!data?.recentTrips || data.recentTrips.length === 0) && (
                <div className="px-6 py-12 text-center text-sm text-gray-400 font-medium italic">Aucune mission enregistrée</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="border-none shadow-lg rounded-2xl overflow-hidden bg-white">
          <CardHeader className="pb-4 bg-[#fcfdfc] border-b border-gray-50 px-6">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-lg font-bold text-gray-800">
                <CreditCard className="w-5 h-5 text-[#008060]" />
                Encaissements Récents
              </CardTitle>
              <button onClick={() => onNavigate('payments')} className="text-[#008060] text-sm font-bold flex items-center hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition">
                Voir tout <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-50">
              {data?.recentPayments?.map((pay: any) => (
                <div key={pay.id} className="px-6 py-4 hover:bg-emerald-50/20 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-900">{pay.client?.name}</span>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono uppercase">{pay.method} {pay.reference ? `· ${pay.reference}` : ''}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 text-base">{formatCurrency(pay.amount)}</p>
                      <p className="text-[10px] text-gray-400 font-bold">{formatDate(pay.date)}</p>
                    </div>
                  </div>
                </div>
              ))}
              {(!data?.recentPayments || data.recentPayments.length === 0) && (
                <div className="px-6 py-12 text-center text-sm text-gray-400 font-medium italic">Aucun paiement enregistré</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
