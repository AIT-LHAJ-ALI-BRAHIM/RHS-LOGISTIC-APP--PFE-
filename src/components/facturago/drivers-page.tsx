'use client'

import { useState, useEffect } from 'react'
import { User, Phone, CreditCard, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', cin: '', phone: '', licenseNumber: '' })

  const fetchDrivers = () => {
    fetch('/api/drivers')
      .then(r => r.json())
      .then(data => setDrivers(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchDrivers()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        setOpen(false)
        setFormData({ name: '', cin: '', phone: '', licenseNumber: '' })
        fetchDrivers()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce chauffeur ?')) return
    try {
      const res = await fetch(`/api/drivers/${id}`, { method: 'DELETE' })
      if (res.ok) fetchDrivers()
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Équipe de Chauffeurs</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="bg-[#008060] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#006040] transition shadow-sm">
              + Ajouter un chauffeur
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau Chauffeur</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom Complet</Label>
                <Input id="name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cin">CIN</Label>
                <Input id="cin" required value={formData.cin} onChange={e => setFormData({...formData, cin: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="license">N° Permis</Label>
                <Input id="license" value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-[#008060] text-white py-2 rounded-lg font-medium hover:bg-[#006040]">
                Enregistrer
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
        {loading ? (
           <p className="text-gray-500 col-span-full text-center py-10">Chargement des chauffeurs...</p>
        ) : drivers.length === 0 ? (
           <div className="col-span-full text-center bg-white border border-dashed border-gray-300 rounded-xl py-16">
             <span className="text-5xl block mb-4">👷‍♂️</span>
             <h3 className="text-lg font-bold text-gray-900">Aucun chauffeur enregistré</h3>
             <p className="text-gray-500 mt-1 max-w-sm mx-auto">Vous n'avez pas encore ajouté de membres à votre équipe de transport.</p>
           </div>
        ) : (
          drivers.map((d: any) => (
            <div key={d.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center hover:shadow-lg hover:border-gray-200 transition-all group relative">
               <button
                 onClick={() => handleDelete(d.id)}
                 className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
               <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 ring-4 ring-white group-hover:bg-emerald-100 transition">
                 <User className="w-10 h-10 text-[#008060]" />
               </div>
               
               <h3 className="font-bold text-lg text-gray-900 mb-1">{d.name}</h3>
               
               <div className="flex flex-col items-center gap-1 mb-6 text-sm text-gray-500 w-full mt-2">
                 <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded w-full justify-center">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{d.phone || 'Non renseigné'}</span>
                 </div>
                 <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded w-full justify-center">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span className="font-mono text-xs font-bold">{d.cin}</span>
                 </div>
               </div>
               
               <div className="w-full flex justify-center border-t border-gray-100 pt-4 mt-auto">
                 <span className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-sm ${
                   d.status === 'disponible' ? 'bg-green-100 text-green-700' : 
                   d.status === 'repos' ? 'bg-orange-100 text-orange-700' :
                   'bg-blue-100 text-blue-700'
                 }`}>
                   {d.status === 'disponible' ? '🟢 Disponible' : 
                    d.status === 'repos' ? '🟠 En Repos' : '🔵 En Mission'}
                 </span>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
