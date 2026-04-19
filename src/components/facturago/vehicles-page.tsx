'use client'

import { useState, useEffect } from 'react'
import { Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({ registration: '', brand: '', model: '', type: 'camion', capacity: '' })

  const fetchVehicles = () => {
    fetch('/api/vehicles')
      .then(r => r.json())
      .then(data => setVehicles(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchVehicles()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { ...formData, capacity: formData.capacity ? Number(formData.capacity) : null }
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        setOpen(false)
        setFormData({ registration: '', brand: '', model: '', type: 'camion', capacity: '' })
        fetchVehicles()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce véhicule ?')) return
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' })
      if (res.ok) fetchVehicles()
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Flotte de Véhicules</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="bg-[#008060] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#006040] transition shadow-sm">
              + Ajouter un véhicule
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Nouveau Véhicule</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="reg">Immatriculation</Label>
                <Input id="reg" required value={formData.registration} onChange={e => setFormData({...formData, registration: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">Marque</Label>
                  <Input id="brand" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Modèle</Label>
                  <Input id="model" value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="camion">Camion</SelectItem>
                      <SelectItem value="fourgon">Fourgon</SelectItem>
                      <SelectItem value="voiture">Voiture</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cap">Capacité (T)</Label>
                  <Input id="cap" type="number" step="0.1" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#008060] text-white py-2 rounded-lg font-medium hover:bg-[#006040]">
                Enregistrer
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Immatriculation</th>
                <th className="px-6 py-4 font-semibold">Marque & Modèle</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Capacité</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-500">Chargement de la flotte...</td></tr>
              ) : vehicles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                     <span className="text-4xl mb-4 block">🚚</span>
                     <p className="text-gray-500 font-medium text-lg">Aucun véhicule enregistré.</p>
                     <p className="text-gray-400 mt-1">Commencez par ajouter votre premier camion.</p>
                  </td>
                </tr>
              ) : (
                vehicles.map((v: any) => (
                  <tr key={v.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <span className="bg-gray-100 border px-3 py-1 font-mono font-bold tracking-wider rounded-md text-gray-800">
                        {v.registration}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{v.brand || '-'} {v.model || ''}</td>
                    <td className="px-6 py-4 capitalize text-gray-600">{v.type}</td>
                    <td className="px-6 py-4 text-gray-600">{v.capacity ? `${v.capacity} T` : '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        v.status === 'disponible' ? 'bg-green-100 text-green-700 border border-green-200' : 
                        v.status === 'maintenance' ? 'bg-red-100 text-red-700 border border-red-200' :
                        'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(v.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
