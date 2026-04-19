'use client'

import { useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import Sidebar from '@/components/facturago/sidebar'
import Header from '@/components/facturago/header'
import DashboardPage from '@/components/facturago/dashboard-page'
import PaymentsPage from '@/components/facturago/payments-page'
import ClientsPage from '@/components/facturago/clients-page'
import TripsPage from '@/components/facturago/trips-page'
import VehiclesPage from '@/components/facturago/vehicles-page'
import DriversPage from '@/components/facturago/drivers-page'
import ChatPage from '@/components/facturago/chat-page'

export default function Home() {
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />
      case 'payments':
        return <PaymentsPage />
      case 'trips':
        return <TripsPage />
      case 'vehicles':
        return <VehiclesPage />
      case 'drivers':
        return <DriversPage />
      case 'clients':
        return <ClientsPage />
      case 'chat':
        return <ChatPage />
      default:
        return <DashboardPage onNavigate={setActivePage} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Toaster position="top-right" richColors />

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          activePage={activePage}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
