'use client'

import { AppHeader } from '@/components/app-header'
import { BottomNav } from '@/components/bottom-nav'
import { StockManagement } from '@/components/stock-management'

export default function StokPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Manajemen Stok" />
      <main className="max-w-lg mx-auto">
        <StockManagement />
      </main>
      <BottomNav />
    </div>
  )
}
