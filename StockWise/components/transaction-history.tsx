'use client'

import { useState, useMemo } from 'react'
import { useStore, formatCurrency, formatDate, getCategoryLabel, type TransactionType } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  Trash2,
  Receipt,
  Filter
} from 'lucide-react'
import { cn } from '@/lib/utils'

type FilterType = 'semua' | 'pemasukan' | 'pengeluaran'

export function TransactionHistory() {
  const { transactions, deleteTransaction } = useStore()
  const [filter, setFilter] = useState<FilterType>('semua')
  const [dateFilter, setDateFilter] = useState<string>('semua')

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions]
    
    // Filter by type
    if (filter !== 'semua') {
      filtered = filtered.filter((t) => t.type === filter)
    }
    
    // Filter by date
    if (dateFilter !== 'semua') {
      const today = new Date()
      const filterDate = new Date()
      
      switch (dateFilter) {
        case 'hari_ini':
          filtered = filtered.filter((t) => {
            const tDate = new Date(t.date)
            return tDate.toDateString() === today.toDateString()
          })
          break
        case 'minggu_ini':
          const startOfWeek = new Date(today)
          startOfWeek.setDate(today.getDate() - today.getDay())
          startOfWeek.setHours(0, 0, 0, 0)
          filtered = filtered.filter((t) => new Date(t.date) >= startOfWeek)
          break
        case 'bulan_ini':
          filtered = filtered.filter((t) => {
            const tDate = new Date(t.date)
            return (
              tDate.getMonth() === today.getMonth() &&
              tDate.getFullYear() === today.getFullYear()
            )
          })
          break
      }
    }
    
    return filtered
  }, [transactions, filter, dateFilter])

  // Group transactions by date
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, typeof transactions> = {}
    
    filteredTransactions.forEach((t) => {
      const dateKey = t.date
      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(t)
    })
    
    return Object.entries(groups).sort((a, b) => 
      new Date(b[0]).getTime() - new Date(a[0]).getTime()
    )
  }, [filteredTransactions])

  // Calculate totals for filtered transactions
  const totals = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === 'pemasukan')
      .reduce((sum, t) => sum + t.amount, 0)
    const expense = filteredTransactions
      .filter((t) => t.type === 'pengeluaran')
      .reduce((sum, t) => sum + t.amount, 0)
    return { income, expense, net: income - expense }
  }, [filteredTransactions])

  return (
    <div className="p-4 space-y-4">
      {/* Summary Card */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs text-muted-foreground">Pemasukan</p>
              <p className="text-sm font-semibold text-success">
                {formatCurrency(totals.income)}
              </p>
            </div>
            <div className="border-x border-border">
              <p className="text-xs text-muted-foreground">Pengeluaran</p>
              <p className="text-sm font-semibold text-destructive">
                {formatCurrency(totals.expense)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Saldo</p>
              <p className={cn(
                'text-sm font-semibold',
                totals.net >= 0 ? 'text-success' : 'text-destructive'
              )}>
                {formatCurrency(totals.net)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Select value={filter} onValueChange={(v: FilterType) => setFilter(v)}>
            <SelectTrigger className="h-9">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Tipe</SelectItem>
              <SelectItem value="pemasukan">Pemasukan</SelectItem>
              <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="h-9">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Periode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Waktu</SelectItem>
              <SelectItem value="hari_ini">Hari Ini</SelectItem>
              <SelectItem value="minggu_ini">Minggu Ini</SelectItem>
              <SelectItem value="bulan_ini">Bulan Ini</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-4">
        {groupedTransactions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                Belum ada transaksi
              </p>
            </CardContent>
          </Card>
        ) : (
          groupedTransactions.map(([date, dayTransactions]) => (
            <div key={date}>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  {formatDate(date)}
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {dayTransactions.length} transaksi
                </Badge>
              </div>
              <div className="space-y-2">
                {dayTransactions.map((transaction) => (
                  <TransactionCard 
                    key={transaction.id}
                    transaction={transaction}
                    onDelete={() => deleteTransaction(transaction.id)}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

interface TransactionCardProps {
  transaction: {
    id: string
    type: TransactionType
    category: string
    amount: number
    description: string
    date: string
  }
  onDelete: () => void
}

function TransactionCard({ transaction, onDelete }: TransactionCardProps) {
  const isIncome = transaction.type === 'pemasukan'
  
  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          <div className={cn(
            'h-10 w-10 rounded-full flex items-center justify-center shrink-0',
            isIncome ? 'bg-success/10' : 'bg-destructive/10'
          )}>
            {isIncome ? (
              <TrendingUp className="h-5 w-5 text-success" />
            ) : (
              <TrendingDown className="h-5 w-5 text-destructive" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">
                {getCategoryLabel(transaction.category as any)}
              </p>
            </div>
            {transaction.description && (
              <p className="text-xs text-muted-foreground truncate">
                {transaction.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <p className={cn(
              'text-sm font-bold',
              isIncome ? 'text-success' : 'text-destructive'
            )}>
              {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
            </p>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus Transaksi?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Transaksi ini akan dihapus secara permanen dan tidak dapat dikembalikan.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={onDelete}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Hapus
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
