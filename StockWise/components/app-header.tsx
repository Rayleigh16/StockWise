'use client'

import { Package2 } from 'lucide-react'

interface AppHeaderProps {
  title?: string
}

export function AppHeader({ title = 'StockWise' }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground">
      <div className="flex items-center gap-3 h-14 px-4 max-w-lg mx-auto">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-foreground/10">
          <Package2 className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      </div>
    </header>
  )
}
