'use client'

import { useState } from 'react'
import { useStore, type TransactionCategory, type TransactionType } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TrendingUp, TrendingDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const categories: { value: TransactionCategory; label: string }[] = [
  { value: 'penjualan', label: 'Penjualan' },
  { value: 'pembelian_stok', label: 'Pembelian Stok' },
  { value: 'operasional', label: 'Operasional' },
]

export function TransactionForm() {
  const addTransaction = useStore((state) => state.addTransaction)
  
  const [type, setType] = useState<TransactionType>('pemasukan')
  const [category, setCategory] = useState<TransactionCategory>('penjualan')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [showSuccess, setShowSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!amount || parseFloat(amount) <= 0) return
    
    addTransaction({
      type,
      category,
      amount: parseFloat(amount),
      description,
      date,
    })
    
    // Reset form
    setAmount('')
    setDescription('')
    setShowSuccess(true)
    
    setTimeout(() => setShowSuccess(false), 2000)
  }

  const formatInputCurrency = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    return numbers
  }

  return (
    <div className="p-4 space-y-4">
      {/* Transaction Type Toggle */}
      <Card>
        <CardContent className="p-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setType('pemasukan')
                setCategory('penjualan')
              }}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all',
                type === 'pemasukan'
                  ? 'bg-success text-success-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              <TrendingUp className="h-5 w-5" />
              <span>Pemasukan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('pengeluaran')
                setCategory('pembelian_stok')
              }}
              className={cn(
                'flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all',
                type === 'pengeluaran'
                  ? 'bg-destructive text-destructive-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              <TrendingDown className="h-5 w-5" />
              <span>Pengeluaran</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah (Rp)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                  Rp
                </span>
                <Input
                  id="amount"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={amount ? parseInt(amount).toLocaleString('id-ID') : ''}
                  onChange={(e) => setAmount(formatInputCurrency(e.target.value))}
                  className="pl-10 text-lg font-semibold"
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Select 
                value={category} 
                onValueChange={(value: TransactionCategory) => setCategory(value)}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {type === 'pemasukan' ? (
                    <SelectItem value="penjualan">Penjualan</SelectItem>
                  ) : (
                    <>
                      <SelectItem value="pembelian_stok">Pembelian Stok</SelectItem>
                      <SelectItem value="operasional">Operasional</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="date">Tanggal</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Keterangan (Opsional)</Label>
              <Textarea
                id="description"
                placeholder="Tambahkan catatan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className={cn(
                'w-full h-12 text-base font-semibold',
                type === 'pemasukan' 
                  ? 'bg-success hover:bg-success/90 text-success-foreground' 
                  : 'bg-destructive hover:bg-destructive/90'
              )}
              disabled={!amount || parseFloat(amount) <= 0}
            >
              {showSuccess ? (
                <span className="flex items-center gap-2">
                  <Check className="h-5 w-5" />
                  Tersimpan!
                </span>
              ) : (
                `Simpan ${type === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}`
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recent Transactions Preview */}
      <RecentTransactions />
    </div>
  )
}

function RecentTransactions() {
  const transactions = useStore((state) => state.transactions)
  const recentTransactions = transactions.slice(0, 3)

  if (recentTransactions.length === 0) return null

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Transaksi Terakhir</h3>
        <div className="space-y-2">
          {recentTransactions.map((t) => (
            <div 
              key={t.id} 
              className="flex items-center justify-between py-2 border-b border-border last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'h-8 w-8 rounded-full flex items-center justify-center',
                  t.type === 'pemasukan' ? 'bg-success/10' : 'bg-destructive/10'
                )}>
                  {t.type === 'pemasukan' ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground capitalize">
                    {t.category.replace('_', ' ')}
                  </p>
                  {t.description && (
                    <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {t.description}
                    </p>
                  )}
                </div>
              </div>
              <p className={cn(
                'text-sm font-semibold',
                t.type === 'pemasukan' ? 'text-success' : 'text-destructive'
              )}>
                {t.type === 'pemasukan' ? '+' : '-'}
                Rp{t.amount.toLocaleString('id-ID')}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
