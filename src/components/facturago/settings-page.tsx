'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Settings, Save } from 'lucide-react'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    companyName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Maroc',
    ice: '',
    ifiscal: '',
    rc: '',
    tvaDefault: 20,
    currency: 'MAD',
  })

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d) {
          setForm({
            companyName: d.companyName || '',
            email: d.email || '',
            phone: d.phone || '',
            address: d.address || '',
            city: d.city || '',
            country: d.country || 'Maroc',
            ice: d.ice || '',
            ifiscal: d.ifiscal || '',
            rc: d.rc || '',
            tvaDefault: d.tvaDefault || 20,
            currency: d.currency || 'MAD',
          })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      toast.success('Paramètres enregistrés avec succès')
    } catch {
      toast.error('Erreur lors de l\'enregistrement')
    }
  }

  if (loading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Paramètres</h2>
        <p className="text-sm text-muted-foreground">Informations de votre entreprise</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="w-5 h-5 text-[#008060]" />
            Informations de l&apos;entreprise
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nom de l&apos;entreprise *</Label>
              <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Ville</Label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Pays</Label>
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>ICE</Label>
              <Input value={form.ice} onChange={(e) => setForm({ ...form, ice: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Identifiant Fiscal</Label>
              <Input value={form.ifiscal} onChange={(e) => setForm({ ...form, ifiscal: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Registre de Commerce</Label>
              <Input value={form.rc} onChange={(e) => setForm({ ...form, rc: e.target.value })} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Paramètres de facturation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>TVA par défaut (%)</Label>
              <Input type="number" value={form.tvaDefault} onChange={(e) => setForm({ ...form, tvaDefault: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Devise</Label>
              <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MAD">MAD - Dirham marocain</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="USD">USD - Dollar américain</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button className="bg-[#008060] hover:bg-[#006040]" onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Enregistrer les paramètres
        </Button>
      </div>
    </div>
  )
}
