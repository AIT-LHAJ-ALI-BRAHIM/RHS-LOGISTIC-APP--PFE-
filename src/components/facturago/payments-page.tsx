'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Plus, Search, CreditCard, Trash2, AlertCircle, Edit2 } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '@/lib/helpers'

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [trips, setTrips] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Payment dialog
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    clientId: '',
    tripId: '',
    amount: '',
    method: 'espèces',
    reference: '',
    notes: '',
    date: new Date().toISOString().slice(0, 10),
  })

  const loadData = () => {
    Promise.all([
      fetch('/api/payments').then(r => r.json()),
      fetch('/api/clients').then(r => r.json()),
      fetch('/api/trips').then(r => r.json()),
    ])
      .then(([pay, cl, tr]) => {
        setPayments(Array.isArray(pay) ? pay : [])
        setClients(Array.isArray(cl) ? cl : [])
        setTrips(Array.isArray(tr) ? tr : [])
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }

  useEffect(() => { loadData() }, [])

  const handleCreatePayment = async () => {
    if (!formData.clientId || !formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Veuillez remplir le client et le montant')
      return
    }
    
    const payload = {
      ...formData,
      tripId: formData.tripId === 'none' ? null : formData.tripId
    }

    try {
      const url = editingId ? `/api/payments/${editingId}` : '/api/payments'
      const method = editingId ? 'PUT' : 'POST'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        toast.success(editingId ? 'Paiement modifié avec succès' : 'Paiement enregistré avec succès')
        setOpen(false)
        resetForm()
        loadData()
      } else {
        const error = await res.json()
        toast.error(error.error || 'Erreur lors de l’enregistrement')
      }
    } catch {
      toast.error('Erreur lors de l’enregistrement')
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      clientId: '',
      tripId: '',
      amount: '',
      method: 'espèces',
      reference: '',
      notes: '',
      date: new Date().toISOString().slice(0, 10),
    })
  }

  const handleEdit = (payment: any, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(payment.id)
    setFormData({
      clientId: payment.clientId || '',
      tripId: payment.tripId || 'none',
      amount: payment.amount?.toString() || '',
      method: payment.method || 'espèces',
      reference: payment.reference || '',
      notes: payment.notes || '',
      date: new Date(payment.date).toISOString().slice(0, 10),
    })
    setOpen(true)
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Supprimer ce paiement ?')) return
    try {
      const res = await fetch(`/api/payments/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Paiement supprimé')
        loadData()
      }
    } catch (error) {
      console.error(error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const filteredPayments = payments.filter((p: any) => {
    const s = search.toLowerCase()
    return (
      p.client?.name?.toLowerCase().includes(s) ||
      p.reference?.toLowerCase().includes(s) ||
      p.trip?.reference?.toLowerCase().includes(s)
    )
  })

  const clientTrips = trips.filter(t => t.clientId === formData.clientId)
  const selectedTrip = trips.find(t => t.id === formData.tripId)
  
  // Calculate remaining balance for a trip
  const calculateTripReste = (trip: any) => {
    if (!trip) return 0
    const paid = trip.payments?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0
    return trip.price - paid
  }

  // Calculate total reste for a client
  const calculateClientTotalReste = (clientId: string) => {
    const clientSpecificTrips = trips.filter(t => t.clientId === clientId)
    return clientSpecificTrips.reduce((sum, t) => sum + calculateTripReste(t), 0)
  }

  if (loading) {
    return <div className="p-6 space-y-4"><Skeleton className="h-12 w-full shadow-sm" /><Skeleton className="h-[400px] w-full shadow-sm" /></div>
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Suivi des Paiements</h1>
          <p className="text-sm text-gray-500 mt-1">{payments.length} encaissements enregistrés</p>
        </div>
        
        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button className="bg-[#008060] text-white hover:bg-[#006040] shadow-sm font-semibold h-11 px-6">
              <Plus className="w-5 h-5 mr-2" /> Enregistrer un paiement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">{editingId ? 'Modifier Paiement' : 'Nouveau Paiement'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Client *</Label>
                <Select value={formData.clientId} onValueChange={(v) => setFormData({ ...formData, clientId: v, tripId: '' })}>
                  <SelectTrigger className="h-11 border-gray-300">
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.clientId && (
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between text-emerald-800">
                    <span className="text-sm font-medium">Total Reste Client :</span>
                    <span className="text-lg font-black">{formatCurrency(calculateClientTotalReste(formData.clientId))}</span>
                  </div>
                  
                  {clientTrips.length > 0 ? (
                    <div className="space-y-2 pt-2 border-t border-emerald-200/50">
                      <Label className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Lier à une mission spécifique</Label>
                      <Select value={formData.tripId} onValueChange={(v) => setFormData({ ...formData, tripId: v })}>
                        <SelectTrigger className="h-10 bg-white border-emerald-200">
                          <SelectValue placeholder="Choisir une mission..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Paiement libre (non lié)</SelectItem>
                          {clientTrips.map((t: any) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.reference} ({formatCurrency(calculateTripReste(t))} restants)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <p className="text-[10px] text-emerald-600 italic">Aucune mission active pour ce client</p>
                  )}
                </div>
              )}

              {selectedTrip && (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-2 animate-in zoom-in-95 duration-200">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-amber-700 uppercase">Détails Mission</span>
                    <Badge className="bg-amber-200 text-amber-800 border-none text-[10px]">{selectedTrip.reference}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm pt-1">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-amber-600 uppercase font-bold">Prix Total</span>
                      <span className="font-bold">{formatCurrency(selectedTrip.price)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-red-600 uppercase font-bold">Reste Actuel</span>
                      <span className="font-black text-red-700">{formatCurrency(calculateTripReste(selectedTrip))}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium font-bold">Montant à payer *</Label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0.00"
                    className="h-11 border-gray-300 focus:ring-[#008060] font-bold text-emerald-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Date</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="h-11 border-gray-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Méthode de Paiement</Label>
                <Select value={formData.method} onValueChange={(v) => setFormData({ ...formData, method: v })}>
                  <SelectTrigger className="h-11 border-gray-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="espèces">💵 Espèces</SelectItem>
                    <SelectItem value="chèque">✍️ Chèque</SelectItem>
                    <SelectItem value="virement">🏦 Virement</SelectItem>
                    <SelectItem value="carte">💳 Carte</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Référence / Notes</Label>
                <Input
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="N° de chèque, référence virement..."
                  className="h-11 border-gray-300"
                />
              </div>

              <Button 
                className="w-full h-12 bg-[#008060] hover:bg-[#006040] text-lg font-bold shadow-md mt-4" 
                onClick={handleCreatePayment}
              >
                {editingId ? 'Enregistrer les modifications' : "Confirmer l'encaissement"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md shadow-sm rounded-lg overflow-hidden">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input 
          placeholder="Rechercher par client, référence ou mission..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="pl-10 h-11 border-gray-200 focus:ring-[#008060]" 
        />
      </div>

      {/* Table */}
      <Card className="shadow-lg border border-gray-100 rounded-xl overflow-hidden bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f8faf9] text-gray-600 border-b">
                <tr>
                  <th className="px-6 py-4 font-bold">Date</th>
                  <th className="px-6 py-4 font-bold">Client</th>
                  <th className="px-6 py-4 font-bold">Montant Payé</th>
                  <th className="px-6 py-4 font-bold">Reste Mission</th>
                  <th className="px-6 py-4 font-bold">Méthode</th>
                  <th className="px-6 py-4 font-bold">Mission Liée</th>
                  <th className="px-6 py-4 font-bold text-right text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((pay: any) => {
                  const tripRef = trips.find(t => t.id === pay.tripId)
                  const reste = calculateTripReste(tripRef)
                  
                  return (
                    <tr key={pay.id} className="hover:bg-[#f0f9f6]/30 transition-colors group">
                      <td className="px-6 py-4 font-medium text-gray-500">{formatDate(pay.date)}</td>
                      <td className="px-6 py-4 font-bold text-gray-900">{pay.client?.name || 'Inconnu'}</td>
                      <td className="px-6 py-4">
                        <span className="text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full text-base">
                          {formatCurrency(pay.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {tripRef ? (
                          <span className={`font-bold ${reste > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                            {reste > 0 ? formatCurrency(reste) : 'Soldé'}
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 capitalize">
                        <Badge variant="secondary" className="bg-gray-100 text-gray-700 border-none font-medium">
                          {getPaymentMethodLabel(pay.method)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {pay.trip ? (
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-800 text-xs">{pay.trip.reference}</span>
                            <span className="text-gray-400 truncate max-w-[150px]">{pay.trip.origin} → {pay.trip.destination}</span>
                          </div>
                        ) : (
                          <span className="text-gray-300 italic">Compte client</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-1">
                        <button 
                          onClick={(e) => handleEdit(pay, e)}
                          className="p-2 rounded-lg text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleDelete(pay.id, e)}
                          className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {filteredPayments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-24 text-center">
                      <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                      <h3 className="text-lg font-bold text-gray-800">Aucun paiement</h3>
                      <p className="text-gray-400">Commencez par enregistrer votre premier encaissement.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
