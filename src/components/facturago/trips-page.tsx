'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Trash2, Edit2, Truck, User } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/helpers'

const MapView = dynamic(() => import('./map-view'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-gray-100 animate-pulse flex items-center justify-center text-gray-500">Chargement de la carte...</div>
})

export default function TripsPage() {
  const [trips, setTrips] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedTrip, setSelectedTrip] = useState<any>(null)
  const [clients, setClients] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [drivers, setDrivers] = useState<any[]>([])
  const [formData, setFormData] = useState({ clientId: '', vehicleId: '', driverId: '', origin: '', destination: '', price: '', status: 'planifié' })

  const fetchTrips = () => {
    fetch('/api/trips').then(r => r.json()).then(data => setTrips(Array.isArray(data) ? data : [])).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTrips()
    fetch('/api/clients').then(r => r.json()).then(data => setClients(Array.isArray(data) ? data : [])).catch(console.error)
    fetch('/api/vehicles').then(r => r.json()).then(data => setVehicles(Array.isArray(data) ? data : [])).catch(console.error)
    fetch('/api/drivers').then(r => r.json()).then(data => setDrivers(Array.isArray(data) ? data : [])).catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.clientId) {
      toast.error('Veuillez sélectionner un client')
      return
    }
    try {
      const payload = {
        ...formData,
        price: formData.price ? Number(formData.price) : 0,
        vehicleId: formData.vehicleId || null,
        driverId: formData.driverId || null
      }
      
      const url = editingId ? `/api/trips/${editingId}` : '/api/trips'
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        toast.success(editingId ? 'Mission modifiée avec succès' : 'Mission créée avec succès')
        setOpen(false)
        resetForm()
        fetchTrips()
      } else {
        const err = await res.json()
        toast.error(err.error || 'Erreur lors de la création')
      }
    } catch (error) {
      console.error(error)
      toast.error('Une erreur est survenue')
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({ clientId: '', vehicleId: '', driverId: '', origin: '', destination: '', price: '', status: 'planifié' })
  }

  const handleEdit = (trip: any, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(trip.id)
    setFormData({
      clientId: trip.clientId || '',
      vehicleId: trip.vehicleId || '',
      driverId: trip.driverId || '',
      origin: trip.origin || '',
      destination: trip.destination || '',
      price: trip.price?.toString() || '',
      status: trip.status || 'planifié'
    })
    setOpen(true)
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Supprimer cette mission ?')) return
    try {
      const res = await fetch(`/api/trips/${id}`, { method: 'DELETE' })
      if (res.ok) {
        if (selectedTrip?.id === id) setSelectedTrip(null)
        fetchTrips()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="flex flex-col h-full gap-4 max-h-screen pb-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Missions & Trajets</h1>
        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) resetForm()
        }}>
          <DialogTrigger asChild>
            <button className="bg-[#008060] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#006040] transition shadow-sm">
              + Nouvelle Mission
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Modifier la Mission' : 'Créer une Mission'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Client</Label>
                <Select value={formData.clientId} onValueChange={(val) => setFormData({ ...formData, clientId: val })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un client" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Point de Départ</Label>
                <Input required value={formData.origin} onChange={e => setFormData({ ...formData, origin: e.target.value })} placeholder="Ex: Casablanca" />
              </div>
              <div className="space-y-2">
                <Label>Destination</Label>
                <Input required value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} placeholder="Ex: Tanger" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Véhicule</Label>
                  <Select value={formData.vehicleId} onValueChange={(val) => setFormData({ ...formData, vehicleId: val })}>
                    <SelectTrigger><SelectValue placeholder="Camion" /></SelectTrigger>
                    <SelectContent>
                      {vehicles.map((v: any) => <SelectItem key={v.id} value={v.id}>{v.registration}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Chauffeur</Label>
                  <Select value={formData.driverId} onValueChange={(val) => setFormData({ ...formData, driverId: val })}>
                    <SelectTrigger><SelectValue placeholder="Chauffeur" /></SelectTrigger>
                    <SelectContent>
                      {drivers.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prix du transport (MAD)</Label>
                  <Input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Statut</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                    <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planifié">Planifié</SelectItem>
                      <SelectItem value="en_cours">En cours</SelectItem>
                      <SelectItem value="terminé">Terminé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <button type="submit" className="w-full bg-[#008060] text-white py-2 rounded-lg font-medium hover:bg-[#006040]">
                {editingId ? 'Enregistrer les modifications' : 'Créer la mission'}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-[500px]">
        {/* Trips List - 1/3 width */}
        <div className="col-span-1 border rounded-xl bg-white shadow-sm flex flex-col overflow-hidden h-full">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <span className="font-semibold text-gray-800">Missions Récentes</span>
            <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-medium">{trips.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {loading ? (
              <p className="text-sm text-gray-500 text-center py-10">Chargement...</p>
            ) : trips.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-sm text-gray-500">Aucune mission trouvée.</p>
              </div>
            ) : (
              trips.map((trip: any) => (
                <div
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  className={`border rounded-xl p-4 cursor-pointer transition shadow-sm hover:shadow-md ${selectedTrip?.id === trip.id ? 'border-[#008060] bg-[#008060]/5' : 'hover:border-[#008060]'}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-bold text-gray-800">{trip.reference}</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${trip.status === 'en_cours' ? 'bg-blue-100 text-blue-700' :
                          trip.status === 'terminé' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                        {trip.status}
                      </span>
                      <button
                        onClick={(e) => handleEdit(trip, e)}
                        className="p-1 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(trip.id, e)}
                        className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="truncate">{trip.origin}</span>
                    </div>
                    <div className="flex items-center gap-2 border-l-2 ml-1 pl-3 py-1 text-xs text-gray-400">
                      |
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="truncate font-medium text-gray-800">{trip.destination}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span className="text-xs text-gray-400 font-medium">Prix: {formatCurrency(trip.price)}</span>
                  </div>
                  {trip.vehicle && (
                    <div className="mt-4 pt-3 border-t flex flex-col gap-3">
                      <div className="flex justify-between items-center bg-gray-50/80 p-2 rounded-lg border border-gray-100">
                        <div className="flex items-center gap-2.5">
                          <div className="bg-[#008060]/10 text-[#008060] p-1.5 rounded shadow-sm border border-[#008060]/20">
                            <Truck className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-gray-700 text-xs tracking-wide">{trip.vehicle.registration}</span>
                        </div>
                        {trip.driver && (
                          <div className="flex items-center gap-2.5">
                            <span className="font-semibold text-gray-500 text-xs truncate max-w-[100px]">{trip.driver.name}</span>
                            <div className="bg-blue-50 text-blue-600 p-1.5 rounded shadow-sm border border-blue-100">
                              <User className="w-4 h-4" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Map - 2/3 width */}
        <div className="col-span-1 lg:col-span-2 border rounded-xl bg-white shadow-sm overflow-hidden relative z-0 h-full min-h-[400px]">
          <MapView selectedTrip={selectedTrip} />
        </div>

      </div>
    </div>
  )
}
