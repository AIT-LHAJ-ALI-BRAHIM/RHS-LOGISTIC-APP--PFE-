'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertTriangle, Package, Search } from 'lucide-react'
import { formatCurrency } from '@/lib/helpers'

export default function StockPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { setProducts(d || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const lowStock = products.filter((p: any) => p.stock <= p.minStock && p.type === 'produit')
  const filtered = products.filter((p: any) => p.name.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="space-y-4"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Stock</h2>
        <p className="text-sm text-muted-foreground">{products.length} produits dans le catalogue</p>
      </div>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base text-amber-800">
              <AlertTriangle className="w-5 h-5" />
              Alertes de stock bas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStock.map((p: any) => (
                <Badge key={p.id} variant="secondary" className="bg-amber-200 text-amber-900">
                  {p.name}: {p.stock} / {p.minStock}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Rechercher un produit..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {/* Stock Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Produit</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Prix</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Stock actuel</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Stock min.</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p: any) => {
                  const isLow = p.type === 'produit' && p.stock <= p.minStock
                  const isOut = p.type === 'produit' && p.stock === 0
                  return (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{p.name}</p>
                          {p.description && <p className="text-xs text-muted-foreground">{p.description}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className={p.type === 'service' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}>
                          {p.type === 'service' ? 'Service' : 'Produit'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">{formatCurrency(p.price)}</td>
                      <td className="px-4 py-3 text-sm font-medium">{p.type === 'service' ? '-' : p.stock}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.type === 'service' ? '-' : p.minStock}</td>
                      <td className="px-4 py-3">
                        {p.type === 'service' ? (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-600">N/A</Badge>
                        ) : isOut ? (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">Rupture</Badge>
                        ) : isLow ? (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-800">Bas</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">OK</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" /><p>Aucun produit trouvé</p>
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
