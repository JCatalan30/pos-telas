/**
 * =====================================================
 * PÁGINA DE CONFIGURACIÓN
 * =====================================================
 * 
 * Descripción:
 * Esta página permite gestionar la configuración del sistema.
 * Incluye:
 * - Información de la tienda
 * - Configuración de caja
 * - Datos de la base de datos
 * - Acciones de mantenimiento
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// ============================================
// INTERFACES / TIPOS DE DATOS
// ============================================

interface DatabaseStats {
  productos: number
  categorias: number
  clientes: number
  ventas: number
  alertas: number
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function ConfiguracionPage() {
  // --------------------------------------------
  // ESTADOS DEL COMPONENTE
  // --------------------------------------------
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  /** Formulario de configuración de tienda */
  const [tienda, setTienda] = useState({
    nombre: 'Tienda de Telas',
    telefono: '',
    email: '',
    direccion: '',
  })

  // --------------------------------------------
  // EFECTOS Y CARGA DE DATOS
  // --------------------------------------------

  useEffect(() => {
    fetchStats()
    // Cargar configuración guardada
    const saved = localStorage.getItem('pos_tienda_config')
    if (saved) {
      try {
        setTienda(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading config:', e)
      }
    }
  }, [])

  /**
   * Obtiene estadísticas de la base de datos
   */
  const fetchStats = async () => {
    setLoading(true)
    try {
      const [prodRes, catRes, cliRes, ventRes, alerRes] = await Promise.all([
        fetch('/api/productos'),
        fetch('/api/categorias'),
        fetch('/api/clientes'),
        fetch('/api/ventas'),
        fetch('/api/alertas'),
      ])
      
      const [productos, categorias, clientes, ventas, alertas] = await Promise.all([
        prodRes.json(),
        catRes.json(),
        cliRes.json(),
        ventRes.json(),
        alerRes.json(),
      ])

      setDbStats({
        productos: Array.isArray(productos) ? productos.length : 0,
        categorias: Array.isArray(categorias) ? categorias.length : 0,
        clientes: Array.isArray(clientes) ? clientes.length : 0,
        ventas: Array.isArray(ventas) ? ventas.length : 0,
        alertas: Array.isArray(alertas) ? alertas.length : 0,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
    setLoading(false)
  }

  /**
   * Guarda la configuración de la tienda
   */
  const handleSaveTienda = () => {
    setSaving(true)
    try {
      localStorage.setItem('pos_tienda_config', JSON.stringify(tienda))
      setMessage({ type: 'success', text: 'Configuración guardada correctamente' })
    } catch (error) {
      console.error('Error saving config:', error)
      setMessage({ type: 'error', text: 'Error al guardar la configuración' })
    }
    setSaving(false)
    setTimeout(() => setMessage(null), 3000)
  }

  /**
   * Ejecuta el seed de la base de datos
   */
  const handleReseed = async () => {
    if (!confirm('¿Estás seguro de reinicializar la base de datos? Esto eliminará todos los datos actuales.')) {
      return
    }

    try {
      const res = await fetch('/api/seed', { method: 'POST' })
      if (res.ok) {
        setMessage({ type: 'success', text: 'Base de datos reinicializada' })
        fetchStats()
      } else {
        setMessage({ type: 'error', text: 'Error al reinicializar' })
      }
    } catch (error) {
      console.error('Error reseeding:', error)
      setMessage({ type: 'error', text: 'Error al reinicializar la base de datos' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  /**
   * Sincroniza el schema de Prisma con la base de datos
   */
  const handleDbPush = async () => {
    if (!confirm('¿Sincronizar el esquema de la base de datos?')) return

    try {
      const res = await fetch('/api/db/push', { method: 'POST' })
      if (res.ok) {
        setMessage({ type: 'success', text: 'Base de datos sincronizada' })
        fetchStats()
      } else {
        setMessage({ type: 'error', text: 'Error al sincronizar' })
      }
    } catch (error) {
      console.error('Error db push:', error)
      setMessage({ type: 'error', text: 'Error al sincronizar la base de datos' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  // --------------------------------------------
  // RENDERIZADO
  // --------------------------------============

  return (
    <div className="flex h-screen bg-gray-100">
      {/* ============================================ */}
      {/* SIDEBAR DE NAVEGACIÓN */}
      {/* ============================================ */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold">Tienda de Telas</h1>
          <p className="text-sm text-slate-400">Sistema POS</p>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <a href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                <span>Venta</span>
              </a>
            </li>
            <li>
              <a href="/productos" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m7.5 4.27 9 5.15"></path><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>
                <span>Inventario</span>
              </a>
            </li>
            <li>
              <a href="/categorias" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>
                <span>Categorías</span>
              </a>
            </li>
            <li>
              <a href="/clientes" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                <span>Clientes</span>
              </a>
            </li>
            <li>
              <a href="/reportes" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>
                <span>Reportes</span>
              </a>
            </li>
            <li>
              <a href="/configuracion" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span>Config</span>
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      {/* ============================================ */}
      {/* ÁREA PRINCIPAL DE CONTENIDO */}
      {/* ============================================ */}
      <main className="flex-1 overflow-auto p-6">
        {/* Encabezado */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Configuración</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gestiona la configuración del sistema
          </p>
        </div>

        {/* Mensaje de confirmación */}
        {message && (
          <div className={`mb-4 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          {/* Configuración de la Tienda */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Información de la Tienda</h2>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre de la Tienda</Label>
                <Input
                  id="nombre"
                  value={tienda.nombre}
                  onChange={(e) => setTienda({ ...tienda, nombre: e.target.value })}
                  placeholder="Nombre de tu tienda"
                />
              </div>
              <div>
                <Label htmlFor="telefono">Teléfono</Label>
                <Input
                  id="telefono"
                  value={tienda.telefono}
                  onChange={(e) => setTienda({ ...tienda, telefono: e.target.value })}
                  placeholder="5512345678"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={tienda.email}
                  onChange={(e) => setTienda({ ...tienda, email: e.target.value })}
                  placeholder="tienda@ejemplo.com"
                />
              </div>
              <div>
                <Label htmlFor="direccion">Dirección</Label>
                <Input
                  id="direccion"
                  value={tienda.direccion}
                  onChange={(e) => setTienda({ ...tienda, direccion: e.target.value })}
                  placeholder="Dirección de la tienda"
                />
              </div>
              <Button onClick={handleSaveTienda} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Configuración'}
              </Button>
            </div>
          </div>

          {/* Estadísticas de la Base de Datos */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Base de Datos</h2>
            </div>
            <div className="p-4">
              {loading ? (
                <p className="text-gray-500">Cargando...</p>
              ) : dbStats ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">Productos</span>
                    <span className="font-bold text-lg">{dbStats.productos}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">Categorías</span>
                    <span className="font-bold text-lg">{dbStats.categorias}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">Clientes</span>
                    <span className="font-bold text-lg">{dbStats.clientes}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">Ventas</span>
                    <span className="font-bold text-lg">{dbStats.ventas}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-gray-600">Alertas</span>
                    <span className="font-bold text-lg">{dbStats.alertas}</span>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 pt-4 border-t space-y-2">
                <Button variant="outline" className="w-full" onClick={handleDbPush}>
                  Sincronizar Base de Datos
                </Button>
                <Button variant="destructive" className="w-full" onClick={handleReseed}>
                  Reinicializar Datos (Seed)
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Información del Sistema */}
        <div className="bg-white rounded-lg shadow mt-6">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Información del Sistema</h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Versión</p>
                <p className="font-medium">1.0.0</p>
              </div>
              <div>
                <p className="text-gray-500">Framework</p>
                <p className="font-medium">Next.js 14</p>
              </div>
              <div>
                <p className="text-gray-500">Base de Datos</p>
                <p className="font-medium">PostgreSQL + Prisma</p>
              </div>
              <div>
                <p className="text-gray-500">Contenedor</p>
                <p className="font-medium">Docker</p>
              </div>
              <div>
                <p className="text-gray-500">Fecha</p>
                <p className="font-medium">{new Date().toLocaleDateString('es-MX')}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
