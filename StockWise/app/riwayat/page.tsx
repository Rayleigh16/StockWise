'use client'

import { AppHeader } from '@/components/app-header'
import { BottomNav } from '@/components/bottom-nav'
import { TransactionHistory } from '@/components/transaction-history'

export default function RiwayatPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Riwayat Transaksi" />
      <main className="max-w-lg mx-auto">
        <TransactionHistory />
      </main>
      <BottomNav />
    </div>
  )
}
