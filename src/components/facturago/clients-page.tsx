'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, Search, MoreVertical, Pencil, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/helpers'

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteId, setDeleteId] = useState('')

  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', country: 'Maroc', ice: '', ifiscal: '', rc: '', notes: '',
  })

  const loadData = useCallback(() => {
    fetch('/api/clients')
      .then((r) => r.json())
      .then((d) => { setClients(d || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const resetForm = () => setForm({ name: '', email: '', phone: '', address: '', city: '', country: 'Maroc', ice: '', ifiscal: '', rc: '', notes: '' })

  const handleSubmit = async () => {
    if (!form.name) { toast.error('Le nom est obligatoire'); return }
    try {
      if (editId) {
        await fetch(`/api/clients/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Client mis à jour')
      } else {
        await fetch('/api/clients', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Client créé avec succès')
      }
      setDialogOpen(false)
      resetForm()
      setEditId(null)
      loadData()
    } catch { toast.error('Erreur') }
  }

  const handleEdit = (client: any) => {
    setEditId(client.id)
    setForm({ name: client.name, email: client.email || '', phone: client.phone || '', address: client.address || '', city: client.city || '', country: client.country || 'Maroc', ice: client.ice || '', ifiscal: client.ifiscal || '', rc: client.rc || '', notes: client.notes || '' })
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    try {
      await fetch(`/api/clients/${deleteId}`, { method: 'DELETE' })
      toast.success('Client supprimé')
      setDeleteOpen(false)
      loadData()
    } catch { toast.error('Erreur') }
  }

  const filtered = clients.filter((c: any) => {
    const s = search.toLowerCase()
    return !s || c.name.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s) || c.city?.toLowerCase().includes(s)
  })

  if (loading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Clients</h2>
          <p className="text-sm text-muted-foreground">{clients.length} clients enregistrés</p>
        </div>
        <Button className="bg-[#008060] hover:bg-[#006040]" onClick={() => { resetForm(); setEditId(null); setDialogOpen(true) }}>
          <Plus className="w-4 h-4 mr-2" /> Nouveau client
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Nom</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">Ville</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">ICE</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Factures</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c: any) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => { setSelectedClient(c); setDetailOpen(true) }}>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{c.name}</p>
                      {c.phone && <p className="text-xs text-muted-foreground">{c.phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{c.email || '-'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{c.city || '-'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{c.ice || '-'}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">{c._count?.invoices || 0}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedClient(c); setDetailOpen(true) }}>Voir détails</DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEdit(c) }}><Pencil className="w-4 h-4 mr-2" /> Modifier</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={(e) => { e.stopPropagation(); setDeleteId(c.id); setDeleteOpen(true) }}><Trash2 className="w-4 h-4 mr-2" /> Supprimer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" /><p>Aucun client trouvé</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) { resetForm(); setEditId(null) } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editId ? 'Modifier le client' : 'Nouveau client'}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Nom *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>Téléphone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>Ville</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
              <div className="space-y-2"><Label>ICE</Label><Input value={form.ice} onChange={(e) => setForm({ ...form, ice: e.target.value })} /></div>
              <div className="space-y-2"><Label>IF</Label><Input value={form.ifiscal} onChange={(e) => setForm({ ...form, ifiscal: e.target.value })} /></div>
              <div className="space-y-2"><Label>RC</Label><Input value={form.rc} onChange={(e) => setForm({ ...form, rc: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Adresse</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); setEditId(null) }}>Annuler</Button>
              <Button className="bg-[#008060] hover:bg-[#006040]" onClick={handleSubmit}>{editId ? 'Mettre à jour' : 'Créer'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{selectedClient?.name}</DialogTitle></DialogHeader>
          {selectedClient && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-muted-foreground">Email</p><p>{selectedClient.email || '-'}</p></div>
                <div><p className="text-muted-foreground">Téléphone</p><p>{selectedClient.phone || '-'}</p></div>
                <div><p className="text-muted-foreground">Adresse</p><p>{selectedClient.address || '-'}</p></div>
                <div><p className="text-muted-foreground">Ville</p><p>{selectedClient.city || '-'}</p></div>
                <div><p className="text-muted-foreground">ICE</p><p>{selectedClient.ice || '-'}</p></div>
                <div><p className="text-muted-foreground">IF</p><p>{selectedClient.ifiscal || '-'}</p></div>
              </div>
              {selectedClient.invoices && selectedClient.invoices.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Factures ({selectedClient.invoices.length})</p>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {selectedClient.invoices.map((inv: any) => (
                      <div key={inv.id} className="flex justify-between text-sm py-1 border-b">
                        <span>{inv.number}</span>
                        <span className="font-medium">{formatCurrency(inv.total)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmer</AlertDialogTitle><AlertDialogDescription>Supprimer ce client supprimera aussi toutes ses factures et paiements.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Supprimer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
