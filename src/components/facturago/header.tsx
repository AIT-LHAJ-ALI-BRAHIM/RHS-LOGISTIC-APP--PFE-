'use client'

import { Menu, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface HeaderProps {
  activePage: string
  onMenuClick: () => void
}

const pageLabels: Record<string, string> = {
  dashboard: 'Tableau de bord',
  statistics: 'Statistiques',
  payments: 'Suivi Paiements',
  sales: 'Ventes',
  'purchase-orders': 'Bons de commande',
  stock: 'Stock',
  clients: 'Clients',
  suppliers: 'Fournisseurs',
  products: 'Produits & Services',
  settings: 'Paramètres',
  profile: 'Mon Profil',
  chat: 'Assistant IA',
}

export default function Header({ activePage, onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            {pageLabels[activePage] || activePage}
          </h1>
        </div>
      </div>

      <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Rechercher..."
            className="pl-9 bg-gray-50 border-gray-200"
          />
        </div>
      </div>

    </header>
  )
}
