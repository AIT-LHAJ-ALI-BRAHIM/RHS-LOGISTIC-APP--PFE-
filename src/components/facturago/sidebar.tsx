'use client'

import { useState } from 'react'
import {
  LayoutDashboard,
  CreditCard,
  Users,
  Bot,
  LogOut,
  X,
  Truck,
  Map,
  Contact,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  activePage: string
  setActivePage: (page: string) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

const navItems = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'trips', label: 'Missions / Trajets', icon: Map },
  { id: 'vehicles', label: 'Véhicules', icon: Truck },
  { id: 'drivers', label: 'Chauffeurs', icon: Contact },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'payments', label: 'Paiements', icon: CreditCard },
  { id: 'chat', label: 'Talk with AI', icon: Bot },
]

export default function Sidebar({ activePage, setActivePage, isOpen, setIsOpen }: SidebarProps) {
  const handleNavClick = (pageId: string) => {
    setActivePage(pageId)
    setIsOpen(false)
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-[#008060] text-white flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand */}
        <div className="relative flex items-center justify-center px-4 py-0 border-b border-white/20 overflow-hidden">
          <img src="/rhs-logo.png" alt="Logo" className="w-48 h-auto object-contain drop-shadow-lg transition-transform hover:scale-105 duration-300 transform scale-110" />
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden absolute right-4 p-1 hover:bg-white/20 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/20">
          <button
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  )
}
