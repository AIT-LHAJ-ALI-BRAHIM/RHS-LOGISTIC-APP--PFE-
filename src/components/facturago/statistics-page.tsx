'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TrendingUp, Users, DollarSign, FileText } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '@/lib/helpers'

export default function StatisticsPage() {
  const [period, setPeriod] = useState('mois')
  const [invoices, setInvoices] = useState<any[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/invoices').then((r) => r.json()),
      fetch('/api/clients').then((r) => r.json()),
    ])
      .then(([inv, cl]) => {
        setInvoices(inv || [])
        setClients(cl || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Monthly revenue data
  const monthlyData = invoices
    .filter((inv: any) => inv.status === 'payée')
    .reduce((acc: any, inv: any) => {
      const month = new Date(inv.date).toISOString().slice(0, 7)
      if (!acc[month]) acc[month] = { month, revenue: 0, count: 0 }
      acc[month].revenue += inv.total
      acc[month].count += 1
      return acc
    }, {})
  const monthlyArray = Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))

  // Top clients
  const clientRevenue = clients.map((client: any) => {
    const clientInvoices = invoices.filter((inv: any) => inv.clientId === client.id && inv.status === 'payée')
    const total = clientInvoices.reduce((sum: number, inv: any) => sum + inv.total, 0)
    return { ...client, total, invoiceCount: clientInvoices.length }
  }).sort((a: any, b: any) => b.total - a.total).slice(0, 5)

  // Stats
  const totalRevenue = invoices.filter((i: any) => i.status === 'payée').reduce((s: number, i: any) => s + i.total, 0)
  const totalInvoices = invoices.length
  const avgInvoice = totalInvoices > 0 ? totalRevenue / totalInvoices : 0

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-80 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with period filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Statistiques</h2>
          <p className="text-sm text-muted-foreground">Analyse de votre activité</p>
        </div>
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList>
            <TabsTrigger value="jour">Jour</TabsTrigger>
            <TabsTrigger value="sem">Sem</TabsTrigger>
            <TabsTrigger value="mois">Mois</TabsTrigger>
            <TabsTrigger value="an">An</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Revenu total</p>
                <p className="text-xl font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total factures</p>
                <p className="text-xl font-bold">{totalInvoices}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Moyenne / facture</p>
                <p className="text-xl font-bold">{formatCurrency(avgInvoice)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Évolution des revenus</CardTitle>
        </CardHeader>
        <CardContent>
          {monthlyArray.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyArray}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#008060" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#008060" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), 'Revenu']} />
                  <Area type="monotone" dataKey="revenue" stroke="#008060" strokeWidth={2} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground">Aucune donnée</div>
          )}
        </CardContent>
      </Card>

      {/* Top Clients */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="w-5 h-5 text-[#008060]" />
            Top clients par revenu
          </CardTitle>
        </CardHeader>
        <CardContent>
          {clientRevenue.length > 0 && clientRevenue.some((c: any) => c.total > 0) ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clientRevenue.filter((c: any) => c.total > 0)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), 'Revenu']} />
                  <Bar dataKey="total" fill="#008060" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground">Aucune donnée client</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
