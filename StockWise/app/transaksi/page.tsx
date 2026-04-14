'use client'

import { AppHeader } from '@/components/app-header'
import { BottomNav } from '@/components/bottom-nav'
import { TransactionForm } from '@/components/transaction-form'

export default function TransaksiPage() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Catat Transaksi" />
      <main className="max-w-lg mx-auto">
        <TransactionForm />
      </main>
      <BottomNav />
    </div>
  )
}
