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
import { Plus, Search, MoreVertical, Eye, Trash2, Edit, ShoppingCart, X } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/helpers'

interface InvoiceItem {
  productId?: string
  description: string
  quantity: number
  unitPrice: number
  tvaRate: number
}

const emptyItem = (): InvoiceItem => ({
  description: '',
  quantity: 1,
  unitPrice: 0,
  tvaRate: 20,
})

export default function SalesPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('tous')
  const [typeFilter, setTypeFilter] = useState('tous')
  const [createOpen, setCreateOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteId, setDeleteId] = useState('')

  // Form state
  const [form, setForm] = useState({
    clientId: '',
    type: 'facture' as string,
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    notes: '',
    tvaRate: 20,
    discountType: 'pourcentage' as string,
    discountValue: 0,
  })
  const [items, setItems] = useState<InvoiceItem[]>([emptyItem()])
  const [newClient, setNewClient] = useState(false)
  const [clientForm, setClientForm] = useState({ name: '', email: '', phone: '', address: '', city: '', ice: '' })

  const loadData = useCallback(() => {
    Promise.all([
      fetch('/api/invoices').then((r) => r.json()),
      fetch('/api/clients').then((r) => r.json()),
      fetch('/api/products').then((r) => r.json()),
    ])
      .then(([inv, cl, pr]) => {
        setInvoices(inv || [])
        setClients(cl || [])
        setProducts(pr || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleProductSelect = (idx: number, productId: string) => {
    const product = products.find((p: any) => p.id === productId)
    if (product) {
      const newItems = [...items]
      newItems[idx] = {
        ...newItems[idx],
        productId: product.id,
        description: product.name,
        unitPrice: product.price,
        tvaRate: product.tva,
      }
      setItems(newItems)
    }
  }

  const addItem = () => setItems([...items, emptyItem()])
  const removeItem = (idx: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== idx))
  }
  const updateItem = (idx: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items]
    ;(newItems[idx] as any)[field] = value
    setItems(newItems)
  }

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const tvaAmount = items.reduce((s, i) => s + i.quantity * i.unitPrice * (i.tvaRate / 100), 0)
  const discountAmount = form.discountType === 'pourcentage'
    ? subtotal * (form.discountValue / 100)
    : form.discountValue
  const total = subtotal + tvaAmount - discountAmount

  const handleCreate = async () => {
    if (!newClient && !form.clientId) {
      toast.error('Veuillez sélectionner un client')
      return
    }
    if (items.some((i) => !i.description)) {
      toast.error('Veuillez remplir la description de tous les articles')
      return
    }
    try {
      const clientData = newClient
        ? { name: clientForm.name, email: clientForm.email || undefined, phone: clientForm.phone || undefined, city: clientForm.city || undefined, ice: clientForm.ice || undefined }
        : { id: form.clientId }

      await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          dueDate: new Date(form.dueDate).toISOString(),
          client: clientData,
          items,
        }),
      })
      toast.success(form.type === 'devis' ? 'Devis créé avec succès' : 'Facture créée avec succès')
      setCreateOpen(false)
      resetForm()
      loadData()
    } catch {
      toast.error('Erreur lors de la création')
    }
  }

  const resetForm = () => {
    setForm({ clientId: '', type: 'facture', dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), notes: '', tvaRate: 20, discountType: 'pourcentage', discountValue: 0 })
    setItems([emptyItem()])
    setNewClient(false)
    setClientForm({ name: '', email: '', phone: '', address: '', city: '', ice: '' })
  }

  const handleDelete = async () => {
    try {
      await fetch(`/api/invoices/${deleteId}`, { method: 'DELETE' })
      toast.success('Supprimé avec succès')
      setDeleteOpen(false)
      loadData()
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  const handleStatusChange = async (invoiceId: string, status: string) => {
    try {
      await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      toast.success('Statut mis à jour')
      loadData()
    } catch {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const filtered = invoices.filter((inv: any) => {
    const s = search.toLowerCase()
    const matchSearch = !s || inv.number?.toLowerCase().includes(s) || inv.client?.name?.toLowerCase().includes(s)
    const matchStatus = filter === 'tous' || inv.status === filter
    const matchType = typeFilter === 'tous' || inv.type === typeFilter
    return matchSearch && matchStatus && matchType
  })

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Ventes</h2>
          <p className="text-sm text-muted-foreground">{invoices.length} factures et devis</p>
        </div>
        <Button className="bg-[#008060] hover:bg-[#006040]" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle facture
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">
          {['tous', 'facture', 'devis'].map((t) => (
            <Button
              key={t}
              variant={typeFilter === t ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter(t)}
              className={typeFilter === t ? 'bg-[#008060]' : ''}
            >
              {t === 'tous' ? 'Tous' : t === 'facture' ? 'Factures' : 'Devis'}
            </Button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {['tous', 'en_attente', 'payée', 'partiellement_payée', 'annulée'].map((s) => (
            <Button key={s} variant={filter === s ? 'default' : 'outline'} size="sm" onClick={() => setFilter(s)} className={filter === s ? 'bg-[#008060]' : ''}>
              {s === 'tous' ? 'Tous' : getStatusLabel(s)}
            </Button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">N°</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Client</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Échéance</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Montant</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Statut</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv: any) => (
                  <tr key={inv.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium">{inv.number}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={inv.type === 'devis' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}>
                        {getStatusLabel(inv.type)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm">{inv.client?.name || '-'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(inv.dueDate)}</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(inv.total)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={getStatusColor(inv.status)}>
                        {getStatusLabel(inv.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedInvoice(inv); setViewOpen(true) }}>
                            <Eye className="w-4 h-4 mr-2" /> Voir détails
                          </DropdownMenuItem>
                          {inv.status !== 'payée' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(inv.id, 'payée')}>
                              Marquer payée
                            </DropdownMenuItem>
                          )}
                          {inv.status !== 'annulée' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(inv.id, 'annulée')}>
                              Annuler
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-red-600" onClick={() => { setDeleteId(inv.id); setDeleteOpen(true) }}>
                            <Trash2 className="w-4 h-4 mr-2" /> Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>Aucune facture trouvée</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) resetForm() }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Créer une facture</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-2">
            {/* Type & Client */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="facture">Facture</SelectItem>
                    <SelectItem value="devis">Devis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date d&apos;échéance</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Client *</Label>
                <Button variant="link" size="sm" onClick={() => setNewClient(!newClient)}>
                  {newClient ? 'Sélectionner existant' : '+ Nouveau client'}
                </Button>
              </div>
              {newClient ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg">
                  <Input placeholder="Nom *" value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} />
                  <Input placeholder="Email" value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} />
                  <Input placeholder="Téléphone" value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} />
                  <Input placeholder="ICE" value={clientForm.ice} onChange={(e) => setClientForm({ ...clientForm, ice: e.target.value })} />
                </div>
              ) : (
                <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un client" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Articles</Label>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                    <div className="col-span-4">
                      {idx === 0 && <Label className="text-xs text-muted-foreground">Description</Label>}
                      <Select value={item.productId || ''} onValueChange={(v) => handleProductSelect(idx, v)}>
                        <SelectTrigger className="mt-0.5"><SelectValue placeholder="Produit ou saisir" /></SelectTrigger>
                        <SelectContent>
                          {products.map((p: any) => (
                            <SelectItem key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateItem(idx, 'description', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="col-span-2">
                      {idx === 0 && <Label className="text-xs text-muted-foreground">Quantité</Label>}
                      <Input type="number" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 0)} className="mt-0.5" />
                    </div>
                    <div className="col-span-2">
                      {idx === 0 && <Label className="text-xs text-muted-foreground">Prix unit.</Label>}
                      <Input type="number" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', parseFloat(e.target.value) || 0)} className="mt-0.5" />
                    </div>
                    <div className="col-span-2">
                      {idx === 0 && <Label className="text-xs text-muted-foreground">TVA %</Label>}
                      <Input type="number" value={item.tvaRate} onChange={(e) => updateItem(idx, 'tvaRate', parseFloat(e.target.value) || 0)} className="mt-0.5" />
                    </div>
                    <div className="col-span-1">
                      {idx === 0 && <Label className="text-xs text-muted-foreground">Total</Label>}
                      <p className="text-sm font-medium mt-2">{formatCurrency(item.quantity * item.unitPrice)}</p>
                    </div>
                    <div className="col-span-1 flex items-end">
                      {items.length > 1 && (
                        <Button variant="ghost" size="sm" onClick={() => removeItem(idx)} className="text-red-500 mt-0.5">
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="w-4 h-4 mr-1" /> Ajouter un article
              </Button>
            </div>

            {/* Totals */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2 max-w-xs ml-auto">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sous-total HT</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">TVA</span>
                <span>{formatCurrency(tvaAmount)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-red-600">
                  <span>Remise</span>
                  <span>- {formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total TTC</span>
                <span className="text-[#008060]">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes optionnelles..." rows={2} />
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setCreateOpen(false); resetForm() }}>Annuler</Button>
              <Button className="bg-[#008060] hover:bg-[#006040]" onClick={handleCreate}>
                {form.type === 'devis' ? 'Créer le devis' : 'Créer la facture'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedInvoice?.number}
              <Badge variant="secondary" className={getStatusColor(selectedInvoice?.status)}>
                {getStatusLabel(selectedInvoice?.status)}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Client</p>
                  <p className="font-medium">{selectedInvoice.client?.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedInvoice.client?.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-medium">{formatDate(selectedInvoice.date)}</p>
                  <p className="text-xs text-muted-foreground">Échéance: {formatDate(selectedInvoice.dueDate)}</p>
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Description</th>
                    <th className="text-right py-2">Qté</th>
                    <th className="text-right py-2">Prix unit.</th>
                    <th className="text-right py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items?.map((item: any, i: number) => (
                    <tr key={i} className="border-b">
                      <td className="py-2">{item.description}</td>
                      <td className="py-2 text-right">{item.quantity}</td>
                      <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-2 text-right font-medium">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="bg-gray-50 rounded-lg p-4 space-y-1 max-w-xs ml-auto text-sm">
                <div className="flex justify-between"><span>Sous-total</span><span>{formatCurrency(selectedInvoice.subtotal)}</span></div>
                <div className="flex justify-between"><span>TVA</span><span>{formatCurrency(selectedInvoice.tvaAmount)}</span></div>
                {selectedInvoice.discountAmount > 0 && (
                  <div className="flex justify-between text-red-600"><span>Remise</span><span>-{formatCurrency(selectedInvoice.discountAmount)}</span></div>
                )}
                <div className="flex justify-between font-bold text-base pt-2 border-t"><span>Total</span><span className="text-[#008060]">{formatCurrency(selectedInvoice.total)}</span></div>
                <div className="flex justify-between text-muted-foreground pt-1"><span>Payé</span><span>{formatCurrency(selectedInvoice.paidAmount)}</span></div>
                {selectedInvoice.total - selectedInvoice.paidAmount > 0 && (
                  <div className="flex justify-between font-medium text-red-600"><span>Reste</span><span>{formatCurrency(selectedInvoice.total - selectedInvoice.paidAmount)}</span></div>
                )}
              </div>

              {selectedInvoice.payments?.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Paiements reçus</p>
                  {selectedInvoice.payments.map((p: any) => (
                    <div key={p.id} className="flex justify-between text-sm py-1 border-b last:border-0">
                      <span>{formatDate(p.date)} - {p.reference || getPaymentMethodLabel(p.method)}</span>
                      <span className="text-emerald-600 font-medium">{formatCurrency(p.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>Cette action est irréversible. Voulez-vous vraiment supprimer cette facture ?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = { espèces: 'Espèces', chèque: 'Chèque', virement: 'Virement', carte: 'Carte' }
  return labels[method] || method
}
