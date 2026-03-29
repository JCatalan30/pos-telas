/**
 * =====================================================
 * PÁGINA DE REPORTES
 * =====================================================
 * 
 * Descripción:
 * Esta página muestra estadísticas y reportes de ventas.
 * Incluye:
 * - Resumen de ventas (total, monto, promedio)
 * - Lista de ventas del período
 * - Productos más vendidos
 * - Ventas por método de pago
 * 
 * Filtros:
 * - Período: día, semana, mes, año
 * - Rango de fechas personalizado
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/utils'

// ============================================
// INTERFACES / TIPOS DE DATOS
// ============================================

interface Venta {
  id: string
  folio: string
  subtotal: number
  descuento: number
  total: number
  metodoPago: string
  efectivoRecibido: number | null
  cambio: number | null
  createdAt: string
  cliente?: { nombre: string } | null
  detalles: Array<{
    cantidad: number
    metros: number
    precioUnitario: number
    producto: { nombre: string }
  }>
}

interface ProductoVendido {
  id: string
  nombre: string
  sku: string
  cantidad: number
  metros: number
}

interface VentasPorMetodo {
  metodoPago: string
  _count: number
  _sum: { total: number | null }
}

interface ReporteData {
  periodo: { inicio: string; fin: string }
  resumen: {
    totalVentas: number
    montoTotal: number
    promedioVenta: number
  }
  ventas: Venta[]
  productosMasVendidos: ProductoVendido[]
  ventasPorMetodo: VentasPorMetodo[]
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function ReportesPage() {
  // --------------------------------------------
  // ESTADOS DEL COMPONENTE
  // --------------------------------------------
  
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ReporteData | null>(null)
  const [periodo, setPeriodo] = useState('semana')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [usarRango, setUsarRango] = useState(false)

  // --------------------------------------------
  // EFECTOS Y CARGA DE DATOS
  // --------------------------------------------

  useEffect(() => {
    fetchReportes()
  }, [periodo])

  /**
   * Obtiene los reportes de ventas
   */
  const fetchReportes = async () => {
    setLoading(true)
    try {
      let url = `/api/reportes?periodo=${periodo}`
      if (usarRango && fechaInicio && fechaFin) {
        url = `/api/reportes?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`
      }
      
      const res = await fetch(url)
      const result = await res.json()
      setData(result)
    } catch (error) {
      console.error('Error fetching reportes:', error)
    }
    setLoading(false)
  }

  /**
   * Aplica los filtros y actualiza los reportes
   */
  const aplicarFiltros = () => {
    fetchReportes()
  }

  /**
   * Formatea una fecha ISO a formato legible
   */
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  /**
   * Obtiene el color del método de pago
   */
  const getMetodoPagoColor = (metodo: string) => {
    switch (metodo) {
      case 'EFECTIVO':
        return 'bg-green-100 text-green-700'
      case 'TARJETA':
        return 'bg-blue-100 text-blue-700'
      case 'TRANSFERENCIA':
        return 'bg-purple-100 text-purple-700'
      case 'MIXTO':
        return 'bg-orange-100 text-orange-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  // --------------------------------------------
  // RENDERIZADO
  // --------------------------------------------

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
              <a href="/reportes" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>
                <span>Reportes</span>
              </a>
            </li>
            <li>
              <a href="/configuracion" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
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
          <h1 className="text-2xl font-bold">Reportes</h1>
          <p className="text-sm text-gray-500 mt-1">
            Estadísticas y análisis de ventas
          </p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            {/* Período rápido */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Período</label>
              <div className="flex gap-2">
                {['dia', 'semana', 'mes', 'ano'].map((p) => (
                  <Button
                    key={p}
                    variant={periodo === p && !usarRango ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setPeriodo(p)
                      setUsarRango(false)
                    }}
                  >
                    {p === 'dia' ? 'Día' : p === 'semana' ? 'Semana' : p === 'mes' ? 'Mes' : 'Año'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Rango de fechas */}
            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={usarRango}
                  onChange={(e) => setUsarRango(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Rango personalizado</span>
              </label>
              {usarRango && (
                <>
                  <Input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-40"
                  />
                  <span className="text-gray-500">a</span>
                  <Input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-40"
                  />
                </>
              )}
            </div>

            <Button onClick={aplicarFiltros}>Aplicar</Button>
          </div>
        </div>

        {loading ? (
          <p>Cargando...</p>
        ) : data ? (
          <>
            {/* Resumen */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-500 mb-1">Total de Ventas</p>
                <p className="text-3xl font-bold text-blue-600">{data.resumen.totalVentas}</p>
                <p className="text-xs text-gray-400 mt-1">transacciones</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-500 mb-1">Monto Total</p>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(data.resumen.montoTotal)}</p>
                <p className="text-xs text-gray-400 mt-1">ingresos</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm text-gray-500 mb-1">Promedio por Venta</p>
                <p className="text-3xl font-bold text-purple-600">{formatCurrency(data.resumen.promedioVenta)}</p>
                <p className="text-xs text-gray-400 mt-1">por transacción</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Productos más vendidos */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b">
                  <h2 className="font-semibold">Productos Más Vendidos</h2>
                </div>
                <div className="p-4">
                  {data.productosMasVendidos.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Sin datos</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500">
                          <th className="pb-2">Producto</th>
                          <th className="pb-2 text-right">Metros</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.productosMasVendidos.map((p, i) => (
                          <tr key={p.id}>
                            <td className="py-2">
                              <span className="font-medium">#{i + 1}</span> {p.nombre}
                            </td>
                            <td className="py-2 text-right font-medium">{p.metros.toFixed(2)} m</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Ventas por método de pago */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b">
                  <h2 className="font-semibold">Ventas por Método de Pago</h2>
                </div>
                <div className="p-4">
                  {data.ventasPorMetodo.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Sin datos</p>
                  ) : (
                    <div className="space-y-3">
                      {data.ventasPorMetodo.map((m) => (
                        <div key={m.metodoPago} className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-sm ${getMetodoPagoColor(m.metodoPago)}`}>
                            {m.metodoPago}
                          </span>
                          <div className="text-right">
                            <p className="font-medium">{m._count} ventas</p>
                            <p className="text-sm text-gray-500">{formatCurrency(m._sum.total || 0)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Lista de ventas */}
            <div className="bg-white rounded-lg shadow mt-6">
              <div className="p-4 border-b">
                <h2 className="font-semibold">Detalle de Ventas</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Folio</th>
                      <th className="px-4 py-3 text-left">Fecha</th>
                      <th className="px-4 py-3 text-left">Cliente</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3 text-center">Método</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.ventas.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                          No hay ventas en este período
                        </td>
                      </tr>
                    ) : (
                      data.ventas.map((venta) => (
                        <tr key={venta.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono">{venta.folio}</td>
                          <td className="px-4 py-3">{formatDate(venta.createdAt)}</td>
                          <td className="px-4 py-3">{venta.cliente?.nombre || 'Mostrador'}</td>
                          <td className="px-4 py-3 text-right font-medium">{formatCurrency(venta.total)}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${getMetodoPagoColor(venta.metodoPago)}`}>
                              {venta.metodoPago}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  )
}
