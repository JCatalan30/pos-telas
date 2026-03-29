'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'
import { ShoppingCart, Package, Users, BarChart3, Settings, Layers, LogOut, User } from 'lucide-react'
import { ProtectedLayout } from '@/components/protected-layout'

const navItemsPorRol = {
  ADMIN: [
    { href: '/', icon: ShoppingCart, label: 'Venta' },
    { href: '/productos', icon: Package, label: 'Inventario' },
    { href: '/categorias', icon: Layers, label: 'Categorías' },
    { href: '/clientes', icon: Users, label: 'Clientes' },
    { href: '/reportes', icon: BarChart3, label: 'Reportes' },
    { href: '/configuracion', icon: Settings, label: 'Config' },
    { href: '/usuarios', icon: User, label: 'Usuarios' },
  ],
  GERENTE: [
    { href: '/', icon: ShoppingCart, label: 'Venta' },
    { href: '/productos', icon: Package, label: 'Inventario' },
    { href: '/categorias', icon: Layers, label: 'Categorías' },
    { href: '/clientes', icon: Users, label: 'Clientes' },
    { href: '/reportes', icon: BarChart3, label: 'Reportes' },
    { href: '/configuracion', icon: Settings, label: 'Config' },
  ],
  VENDEDOR: [
    { href: '/', icon: ShoppingCart, label: 'Venta' },
    { href: '/productos', icon: Package, label: 'Inventario' },
    { href: '/categorias', icon: Layers, label: 'Categorías' },
    { href: '/clientes', icon: Users, label: 'Clientes' },
  ],
  CAJERO: [
    { href: '/', icon: ShoppingCart, label: 'Venta' },
    { href: '/clientes', icon: Users, label: 'Clientes' },
  ],
}

const rolLabels = {
  ADMIN: 'Administrador',
  GERENTE: 'Gerente',
  VENDEDOR: 'Vendedor',
  CAJERO: 'Cajero',
}

function POSLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const navItems = user ? navItemsPorRol[user.rol] : []

  const handleLogout = async () => {
    await logout()
    window.location.href = '/login'
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold">Tienda de Telas</h1>
          <p className="text-sm text-slate-400">Sistema POS</p>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    pathname === item.href
                      ? 'bg-slate-800 text-white'
                      : 'hover:bg-slate-800'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-700">
          {user && (
            <div className="mb-4">
              <p className="text-sm font-medium">{user.nombre}</p>
              <p className="text-xs text-slate-400">{rolLabels[user.rol]}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

export default function POSLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedLayout>
      <POSLayoutContent>{children}</POSLayoutContent>
    </ProtectedLayout>
  )
}
