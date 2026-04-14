'use client'

import { useStore, formatCurrency, getTodayStats, getWeeklyStats, getLowStockProducts } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  AlertTriangle,
  Calendar,
  Wallet
} from 'lucide-react'
import Link from 'next/link'

export function DashboardContent() {
  const { transactions, products } = useStore()
  const todayStats = getTodayStats(transactions)
  const weeklyStats = getWeeklyStats(transactions)
  const lowStockProducts = getLowStockProducts(products)

  return (
    <div className="p-4 space-y-4">
      {/* Weekly Report Section */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Laporan Mingguan</h2>
        </div>
        
        <div className="grid grid-cols-1 gap-3">
          {/* Total Income Card */}
          <Card className="border-l-4 border-l-success">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Pemasukan</p>
                  <p className="text-xl font-bold text-foreground mt-1">
                    {formatCurrency(weeklyStats.totalIncome)}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Expense Card */}
          <Card className="border-l-4 border-l-destructive">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Pengeluaran</p>
                  <p className="text-xl font-bold text-foreground mt-1">
                    {formatCurrency(weeklyStats.totalExpense)}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <TrendingDown className="h-5 w-5 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Net Profit Card */}
          <Card className="border-l-4 border-l-primary bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Laba Bersih</p>
                  <p className={`text-xl font-bold mt-1 ${
                    weeklyStats.netProfit >= 0 ? 'text-success' : 'text-destructive'
                  }`}>
                    {formatCurrency(weeklyStats.netProfit)}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Today Summary */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Ringkasan Hari Ini</h2>
        </div>
        
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Pemasukan</p>
                <p className="text-sm font-semibold text-success mt-1">
                  {formatCurrency(todayStats.totalIncome)}
                </p>
              </div>
              <div className="border-x border-border px-2">
                <p className="text-xs text-muted-foreground">Pengeluaran</p>
                <p className="text-sm font-semibold text-destructive mt-1">
                  {formatCurrency(todayStats.totalExpense)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Transaksi</p>
                <p className="text-sm font-semibold text-foreground mt-1">
                  {todayStats.transactionCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Stock Overview */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Status Stok</h2>
          </div>
          <Link href="/stok" className="text-xs text-primary font-medium hover:underline">
            Lihat Semua
          </Link>
        </div>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-foreground">{products.length}</p>
                <p className="text-xs text-muted-foreground">Total Produk</p>
              </div>
              {lowStockProducts.length > 0 && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {lowStockProducts.length} Stok Menipis
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h2 className="text-sm font-semibold text-foreground">Peringatan Stok Menipis</h2>
          </div>
          
          <Card className="border-warning/50 bg-warning/5">
            <CardContent className="p-3">
              <div className="space-y-2">
                {lowStockProducts.slice(0, 3).map((product) => (
                  <div 
                    key={product.id} 
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Min: {product.minStock} {product.unit}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-warning border-warning">
                      {product.stock} {product.unit}
                    </Badge>
                  </div>
                ))}
                {lowStockProducts.length > 3 && (
                  <Link 
                    href="/stok" 
                    className="block text-xs text-center text-primary font-medium pt-2 hover:underline"
                  >
                    +{lowStockProducts.length - 3} produk lainnya
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Quick Actions */}
      <section>
        <h2 className="text-sm font-semibold text-foreground mb-3">Aksi Cepat</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/transaksi">
            <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex flex-col items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground">Catat Transaksi</span>
              </CardContent>
            </Card>
          </Link>
          <Link href="/stok">
            <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex flex-col items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground">Kelola Stok</span>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>
    </div>
  )
}
