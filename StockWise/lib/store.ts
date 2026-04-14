import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type TransactionCategory = 'penjualan' | 'pembelian_stok' | 'operasional'
export type TransactionType = 'pemasukan' | 'pengeluaran'

export interface Transaction {
  id: string
  type: TransactionType
  category: TransactionCategory
  amount: number
  description: string
  date: string
  createdAt: string
}

export interface Product {
  id: string
  name: string
  stock: number
  price: number
  minStock: number
  unit: string
  createdAt: string
}

interface StockWiseState {
  transactions: Transaction[]
  products: Product[]
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void
  deleteTransaction: (id: string) => void
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void
  updateProduct: (id: string, updates: Partial<Product>) => void
  deleteProduct: (id: string) => void
  updateStock: (id: string, quantity: number) => void
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useStore = create<StockWiseState>()(
  persist(
    (set) => ({
      transactions: [],
      products: [],
      
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [
            {
              ...transaction,
              id: generateId(),
              createdAt: new Date().toISOString(),
            },
            ...state.transactions,
          ],
        })),
      
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),
      
      addProduct: (product) =>
        set((state) => ({
          products: [
            {
              ...product,
              id: generateId(),
              createdAt: new Date().toISOString(),
            },
            ...state.products,
          ],
        })),
      
      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),
      
      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),
      
      updateStock: (id, quantity) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, stock: p.stock + quantity } : p
          ),
        })),
    }),
    {
      name: 'stockwise-storage',
    }
  )
)

// Helper functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

export const getCategoryLabel = (category: TransactionCategory): string => {
  const labels: Record<TransactionCategory, string> = {
    penjualan: 'Penjualan',
    pembelian_stok: 'Pembelian Stok',
    operasional: 'Operasional',
  }
  return labels[category]
}

export const isToday = (dateString: string): boolean => {
  const date = new Date(dateString)
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

export const isThisWeek = (dateString: string): boolean => {
  const date = new Date(dateString)
  const today = new Date()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 7)
  
  return date >= startOfWeek && date < endOfWeek
}

export const getWeeklyStats = (transactions: Transaction[]) => {
  const weeklyTransactions = transactions.filter((t) => isThisWeek(t.date))
  
  const totalIncome = weeklyTransactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpense = weeklyTransactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const netProfit = totalIncome - totalExpense
  
  return { totalIncome, totalExpense, netProfit }
}

export const getTodayStats = (transactions: Transaction[]) => {
  const todayTransactions = transactions.filter((t) => isToday(t.date))
  
  const totalIncome = todayTransactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpense = todayTransactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0)
  
  return { totalIncome, totalExpense, transactionCount: todayTransactions.length }
}

export const getLowStockProducts = (products: Product[]) => {
  return products.filter((p) => p.stock <= p.minStock)
}
