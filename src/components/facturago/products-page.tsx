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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Plus, Search, MoreVertical, Pencil, Trash2, Box } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/helpers'

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('tous')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteId, setDeleteId] = useState('')

  const [form, setForm] = useState({
    name: '', description: '', price: 0, tva: 20, unit: 'unité', type: 'produit', stock: 0, minStock: 5,
  })

  const loadData = useCallback(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { setProducts(d || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const resetForm = () => setForm({ name: '', description: '', price: 0, tva: 20, unit: 'unité', type: 'produit', stock: 0, minStock: 5 })

  const handleSubmit = async () => {
    if (!form.name) { toast.error('Le nom est obligatoire'); return }
    try {
      if (editId) {
        await fetch(`/api/products/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Produit mis à jour')
      } else {
        await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Produit créé')
      }
      setDialogOpen(false)
      resetForm()
      setEditId(null)
      loadData()
    } catch { toast.error('Erreur') }
  }

  const handleEdit = (p: any) => {
    setEditId(p.id)
    setForm({ name: p.name, description: p.description || '', price: p.price, tva: p.tva, unit: p.unit, type: p.type, stock: p.stock, minStock: p.minStock })
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    try {
      await fetch(`/api/products/${deleteId}`, { method: 'DELETE' })
      toast.success('Supprimé')
      setDeleteOpen(false)
      loadData()
    } catch { toast.error('Erreur') }
  }

  const filtered = products.filter((p: any) => {
    const q = search.toLowerCase()
    const matchType = typeFilter === 'tous' || p.type === typeFilter
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  if (loading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Produits & Services</h2>
          <p className="text-sm text-muted-foreground">{products.length} articles dans le catalogue</p>
        </div>
        <Button className="bg-[#008060] hover:bg-[#006040]" onClick={() => { resetForm(); setEditId(null); setDialogOpen(true) }}>
          <Plus className="w-4 h-4 mr-2" /> Nouveau produit
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2">
          {['tous', 'produit', 'service'].map((t) => (
            <Button key={t} variant={typeFilter === t ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter(t)} className={typeFilter === t ? 'bg-[#008060]' : ''}>
              {t === 'tous' ? 'Tous' : t === 'produit' ? 'Produits' : 'Services'}
            </Button>
          ))}
        </div>
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Nom</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Prix</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">TVA</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Unité</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground hidden md:table-cell">Stock</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p: any) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{p.name}</p>
                      {p.description && <p className="text-xs text-muted-foreground">{p.description}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={p.type === 'service' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}>
                        {p.type === 'service' ? 'Service' : 'Produit'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(p.price)}</td>
                    <td className="px-4 py-3 text-sm">{p.tva}%</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{p.unit}</td>
                    <td className="px-4 py-3 text-sm hidden md:table-cell">{p.type === 'service' ? '-' : p.stock}</td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(p)}><Pencil className="w-4 h-4 mr-2" /> Modifier</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => { setDeleteId(p.id); setDeleteOpen(true) }}><Trash2 className="w-4 h-4 mr-2" /> Supprimer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    <Box className="w-12 h-12 mx-auto mb-3 text-gray-300" /><p>Aucun produit trouvé</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) { resetForm(); setEditId(null) } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editId ? 'Modifier' : 'Nouveau produit/service'}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2"><Label>Nom *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="produit">Produit</SelectItem><SelectItem value="service">Service</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Unité</Label>
                <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unité">Unité</SelectItem><SelectItem value="heure">Heure</SelectItem><SelectItem value="projet">Projet</SelectItem><SelectItem value="jour">Jour</SelectItem><SelectItem value="mois">Mois</SelectItem><SelectItem value="kg">Kg</SelectItem><SelectItem value="litre">Litre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Prix (MAD) *</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} /></div>
              <div className="space-y-2"><Label>TVA (%)</Label><Input type="number" value={form.tva} onChange={(e) => setForm({ ...form, tva: parseFloat(e.target.value) || 0 })} /></div>
              {form.type === 'produit' && (
                <>
                  <div className="space-y-2"><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} /></div>
                  <div className="space-y-2"><Label>Stock min.</Label><Input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: parseInt(e.target.value) || 0 })} /></div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); setEditId(null) }}>Annuler</Button>
              <Button className="bg-[#008060] hover:bg-[#006040]" onClick={handleSubmit}>{editId ? 'Mettre à jour' : 'Créer'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmer</AlertDialogTitle><AlertDialogDescription>Supprimer cet article ?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Supprimer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
