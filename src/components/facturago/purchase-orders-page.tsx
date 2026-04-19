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
import { Plus, Search, MoreVertical, Eye, Trash2, FileText, X } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/helpers'

interface OrderItem {
  productId?: string
  description: string
  quantity: number
  unitPrice: number
}

const emptyItem = (): OrderItem => ({
  description: '',
  quantity: 1,
  unitPrice: 0,
})

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteId, setDeleteId] = useState('')

  const [form, setForm] = useState({
    supplierId: '',
    expectedDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    notes: '',
  })
  const [items, setItems] = useState<OrderItem[]>([emptyItem()])

  const loadData = useCallback(() => {
    Promise.all([
      fetch('/api/purchase-orders').then((r) => r.json()),
      fetch('/api/suppliers').then((r) => r.json()),
      fetch('/api/products').then((r) => r.json()),
    ])
      .then(([o, s, p]) => {
        setOrders(o || [])
        setSuppliers(s || [])
        setProducts(p || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleProductSelect = (idx: number, productId: string) => {
    const product = products.find((p: any) => p.id === productId)
    if (product) {
      const newItems = [...items]
      newItems[idx] = { ...newItems[idx], productId: product.id, description: product.name, unitPrice: product.price }
      setItems(newItems)
    }
  }

  const addItem = () => setItems([...items, emptyItem()])
  const removeItem = (idx: number) => { if (items.length > 1) setItems(items.filter((_, i) => i !== idx)) }
  const updateItem = (idx: number, field: keyof OrderItem, value: any) => {
    const newItems = [...items]
    ;(newItems[idx] as any)[field] = value
    setItems(newItems)
  }

  const total = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)

  const handleCreate = async () => {
    if (!form.supplierId) { toast.error('Veuillez sélectionner un fournisseur'); return }
    if (items.some((i) => !i.description)) { toast.error('Veuillez remplir tous les articles'); return }
    try {
      await fetch('/api/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          expectedDate: form.expectedDate ? new Date(form.expectedDate).toISOString() : null,
          items,
        }),
      })
      toast.success('Bon de commande créé avec succès')
      setCreateOpen(false)
      resetForm()
      loadData()
    } catch {
      toast.error('Erreur lors de la création')
    }
  }

  const resetForm = () => {
    setForm({ supplierId: '', expectedDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), notes: '' })
    setItems([emptyItem()])
  }

  const handleDelete = async () => {
    try {
      await fetch(`/api/purchase-orders/${deleteId}`, { method: 'DELETE' })
      toast.success('Supprimé avec succès')
      setDeleteOpen(false)
      loadData()
    } catch { toast.error('Erreur lors de la suppression') }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await fetch(`/api/purchase-orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      toast.success('Statut mis à jour')
      loadData()
    } catch { toast.error('Erreur') }
  }

  const filtered = orders.filter((o: any) => {
    const s = search.toLowerCase()
    return !s || o.number?.toLowerCase().includes(s) || o.supplier?.name?.toLowerCase().includes(s)
  })

  if (loading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Bons de commande</h2>
          <p className="text-sm text-muted-foreground">{orders.length} bons de commande</p>
        </div>
        <Button className="bg-[#008060] hover:bg-[#006040]" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Nouveau bon de commande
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
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">N°</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Fournisseur</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Livraison prévue</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Montant</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Statut</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order: any) => (
                  <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium">{order.number}</td>
                    <td className="px-4 py-3 text-sm">{order.supplier?.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(order.date)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{order.expectedDate ? formatDate(order.expectedDate) : '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={getStatusColor(order.status)}>{getStatusLabel(order.status)}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedOrder(order); setViewOpen(true) }}><Eye className="w-4 h-4 mr-2" /> Voir détails</DropdownMenuItem>
                          {order.status === 'en_attente' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'reçue')}>Marquer reçue</DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-red-600" onClick={() => { setDeleteId(order.id); setDeleteOpen(true) }}><Trash2 className="w-4 h-4 mr-2" /> Supprimer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" /><p>Aucun bon de commande</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) resetForm() }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nouveau bon de commande</DialogTitle></DialogHeader>
          <div className="space-y-6 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fournisseur *</Label>
                <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date de livraison prévue</Label>
                <Input type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-semibold">Articles</Label>
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-5">
                    <Select value={item.productId || ''} onValueChange={(v) => handleProductSelect(idx, v)}>
                      <SelectTrigger><SelectValue placeholder="Produit" /></SelectTrigger>
                      <SelectContent>{products.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</SelectItem>)}</SelectContent>
                    </Select>
                    <Input placeholder="Description" value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="mt-1" />
                  </div>
                  <div className="col-span-2">
                    <Input type="number" placeholder="Qté" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 0)} />
                  </div>
                  <div className="col-span-3">
                    <Input type="number" placeholder="Prix unit." value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="col-span-1 text-sm font-medium pt-2">{formatCurrency(item.quantity * item.unitPrice)}</div>
                  <div className="col-span-1">{items.length > 1 && <Button variant="ghost" size="sm" onClick={() => removeItem(idx)} className="text-red-500"><X className="w-4 h-4" /></Button>}</div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addItem}><Plus className="w-4 h-4 mr-1" /> Ajouter</Button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 flex justify-between">
              <span className="font-medium">Total</span>
              <span className="text-lg font-bold text-[#008060]">{formatCurrency(total)}</span>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setCreateOpen(false); resetForm() }}>Annuler</Button>
              <Button className="bg-[#008060] hover:bg-[#006040]" onClick={handleCreate}>Créer</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedOrder?.number}
              <Badge variant="secondary" className={getStatusColor(selectedOrder?.status)}>{getStatusLabel(selectedOrder?.status)}</Badge>
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-muted-foreground">Fournisseur</p><p className="font-medium">{selectedOrder.supplier?.name}</p></div>
                <div className="text-right"><p className="text-muted-foreground">Date</p><p className="font-medium">{formatDate(selectedOrder.date)}</p></div>
              </div>
              <table className="w-full text-sm">
                <thead><tr className="border-b"><th className="text-left py-2">Article</th><th className="text-right py-2">Qté</th><th className="text-right py-2">Prix</th><th className="text-right py-2">Total</th></tr></thead>
                <tbody>
                  {selectedOrder.items?.map((item: any, i: number) => (
                    <tr key={i} className="border-b"><td className="py-2">{item.description}</td><td className="py-2 text-right">{item.quantity}</td><td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td><td className="py-2 text-right font-medium">{formatCurrency(item.total)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-gray-50 rounded-lg p-3 flex justify-between font-bold"><span>Total</span><span className="text-[#008060]">{formatCurrency(selectedOrder.total)}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmer</AlertDialogTitle><AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Supprimer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
