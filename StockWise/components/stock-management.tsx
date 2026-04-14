'use client'

import { useState } from 'react'
import { useStore, formatCurrency, getLowStockProducts, type Product } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
  Plus, 
  Minus,
  Package, 
  AlertTriangle, 
  Pencil, 
  Trash2,
  Search,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function StockManagement() {
  const { products, addProduct, updateProduct, deleteProduct, updateStock } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
  const lowStockProducts = getLowStockProducts(products)
  
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="p-4 space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Package className="h-6 w-6 mx-auto text-primary mb-2" />
            <p className="text-2xl font-bold text-foreground">{products.length}</p>
            <p className="text-xs text-muted-foreground">Total Produk</p>
          </CardContent>
        </Card>
        <Card className={cn(lowStockProducts.length > 0 && 'border-warning')}>
          <CardContent className="p-4 text-center">
            <AlertTriangle className={cn(
              'h-6 w-6 mx-auto mb-2',
              lowStockProducts.length > 0 ? 'text-warning' : 'text-muted-foreground'
            )} />
            <p className={cn(
              'text-2xl font-bold',
              lowStockProducts.length > 0 ? 'text-warning' : 'text-foreground'
            )}>
              {lowStockProducts.length}
            </p>
            <p className="text-xs text-muted-foreground">Stok Menipis</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Add */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Produk Baru</DialogTitle>
            </DialogHeader>
            <ProductForm 
              onSubmit={(data) => {
                addProduct(data)
                setIsAddDialogOpen(false)
              }}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Product List */}
      <div className="space-y-3">
        {filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'Produk tidak ditemukan' : 'Belum ada produk'}
              </p>
              {!searchQuery && (
                <Button 
                  variant="link" 
                  className="mt-2 text-primary"
                  onClick={() => setIsAddDialogOpen(true)}
                >
                  Tambah produk pertama
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product}
              onEdit={() => setEditingProduct(product)}
              onDelete={() => deleteProduct(product.id)}
              onAddStock={() => updateStock(product.id, 1)}
              onReduceStock={() => updateStock(product.id, -1)}
              isLowStock={product.stock <= product.minStock}
              isCriticalStock={product.stock < 5}
            />
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Produk</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <ProductForm 
              initialData={editingProduct}
              onSubmit={(data) => {
                updateProduct(editingProduct.id, data)
                setEditingProduct(null)
              }}
              onCancel={() => setEditingProduct(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface ProductCardProps {
  product: Product
  onEdit: () => void
  onDelete: () => void
  onAddStock: () => void
  onReduceStock: () => void
  isLowStock: boolean
  isCriticalStock: boolean
}

function ProductCard({ product, onEdit, onDelete, onAddStock, onReduceStock, isLowStock, isCriticalStock }: ProductCardProps) {
  return (
    <Card className={cn(
      isCriticalStock && 'border-destructive/50',
      isLowStock && !isCriticalStock && 'border-warning/50'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground truncate">{product.name}</h3>
              {isCriticalStock && (
                <Badge className="bg-destructive text-destructive-foreground text-xs shrink-0">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Kritis
                </Badge>
              )}
              {isLowStock && !isCriticalStock && (
                <Badge variant="outline" className="text-warning border-warning text-xs shrink-0">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Menipis
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <div>
                <span className="text-muted-foreground">Stok: </span>
                <span className={cn(
                  'font-medium',
                  isCriticalStock ? 'text-destructive' : isLowStock ? 'text-warning' : 'text-foreground'
                )}>
                  {product.stock} {product.unit}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Min: </span>
                <span className="font-medium text-foreground">{product.minStock} {product.unit}</span>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">Harga: </span>
                <span className="font-medium text-primary">{formatCurrency(product.price)}</span>
              </div>
            </div>
            
            {/* Stock Control Buttons */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
              <Button 
                variant="outline" 
                size="sm"
                className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                onClick={onReduceStock}
                disabled={product.stock <= 0}
              >
                <Minus className="h-4 w-4 mr-1" />
                Kurangi
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                className="flex-1 text-primary border-primary/30 hover:bg-primary/10 hover:text-primary"
                onClick={onAddStock}
              >
                <Plus className="h-4 w-4 mr-1" />
                Tambah
              </Button>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={onEdit}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Produk &quot;{product.name}&quot; akan dihapus secara permanen.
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

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: Omit<Product, 'id' | 'createdAt'>) => void
  onCancel: () => void
}

function ProductForm({ initialData, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(initialData?.name || '')
  const [stock, setStock] = useState(initialData?.stock?.toString() || '')
  const [price, setPrice] = useState(initialData?.price?.toString() || '')
  const [minStock, setMinStock] = useState(initialData?.minStock?.toString() || '5')
  const [unit, setUnit] = useState(initialData?.unit || 'pcs')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name || !stock || !price) return
    
    onSubmit({
      name,
      stock: parseInt(stock),
      price: parseInt(price),
      minStock: parseInt(minStock) || 5,
      unit,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nama Produk</Label>
        <Input
          id="name"
          placeholder="Masukkan nama produk"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="stock">Jumlah Stok</Label>
          <Input
            id="stock"
            type="number"
            placeholder="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit">Satuan</Label>
          <Input
            id="unit"
            placeholder="pcs, kg, liter"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="price">Harga Satuan (Rp)</Label>
          <Input
            id="price"
            type="number"
            placeholder="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="minStock">Stok Minimum</Label>
          <Input
            id="minStock"
            type="number"
            placeholder="5"
            value={minStock}
            onChange={(e) => setMinStock(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Batal
        </Button>
        <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90">
          {initialData ? 'Simpan' : 'Tambah'}
        </Button>
      </div>
    </form>
  )
}
