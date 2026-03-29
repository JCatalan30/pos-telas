'use client'

/**
 * Página de Punto de Venta (POS)
 * Permite realizar ventas, procesar pagos e imprimir tickets/facturas
 */

import { useState, useMemo, useRef, useEffect } from 'react'
import { useReactToPrint } from 'react-to-print'
import Swal from 'sweetalert2'
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Split, X, ShoppingBag, Printer, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import TicketVenta, { VentaData } from '@/components/ticket/ticket-venta'

/**
 * Interface para variantes de producto (colores/diseños)
 */
interface Variante {
  id: string
  color?: string | null
  diseno?: string | null
  stock: number
}

/**
 * Interface para producto obtenido de la API
 */
interface Producto {
  id: string
  sku: string
  nombre: string
  metros: number
  precioVenta: number
  activo: boolean
  categoria: {
    nombre: string
  }
  variantes: Variante[]
}

/**
 * Interface para items en el carrito de venta
 */
interface ItemVenta {
  producto: Producto
  cantidad: number
  precioUnitario: number
  descuento: number
}

/**
 * Página principal de ventas
 */
export default function VentaPage() {
  // Estado para búsqueda de productos
  const [searchTerm, setSearchTerm] = useState('')
  
  // Estado para productos cargados desde la API
  const [productos, setProductos] = useState<Producto[]>([])
  const [loadingProductos, setLoadingProductos] = useState(true)
  
  // Estado para items en el carrito
  const [items, setItems] = useState<ItemVenta[]>([])
  
  // Estado para método de pago
  const [metodoPago, setMetodoPago] = useState<'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'MIXTO'>('EFECTIVO')
  
  // Estado para efectivo recibido (pago en efectivo)
  const [efectivoRecibido, setEfectivoRecibido] = useState('')
  
  // Estado para modales
  const [showPagoModal, setShowPagoModal] = useState(false)
  const [showPrintModal, setShowPrintModal] = useState(false)
  
  // Estado para venta completada (para imprimir)
  const [ventaCompletada, setVentaCompletada] = useState<VentaData | null>(null)
  
  // Estado de carga y errores
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Referencia para el componente de ticket (usado por react-to-print)
  const ticketRef = useRef<HTMLDivElement>(null)

  /**
   * Efecto para cargar productos desde la API al montar el componente
   */
  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const response = await fetch('/api/productos')
        if (response.ok) {
          const data = await response.json()
          // Filtrar solo productos activos
          setProductos(data.filter((p: Producto) => p.activo))
        }
      } catch (err) {
        console.error('Error cargando productos:', err)
      } finally {
        setLoadingProductos(false)
      }
    }
    fetchProductos()
  }, [])

  /**
   * Calcula productos filtrados según búsqueda
   */
  const productosFiltrados = useMemo(() => {
    if (!searchTerm) return productos
    const term = searchTerm.toLowerCase()
    return productos.filter(
      p =>
        p.nombre.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.categoria.nombre.toLowerCase().includes(term)
    )
  }, [productos, searchTerm])

  /**
   * Calcula el subtotal de la venta
   */
  const subtotal = items.reduce((acc, item) => {
    return acc + (item.cantidad * item.precioUnitario - item.descuento)
  }, 0)

  // Total es igual al subtotal (puede扩展 para descuentos globales)
  const total = subtotal

  /**
   * Agrega un producto al carrito
   * Si ya existe, incrementa la cantidad en 1 metro
   */
  const agregarProducto = (producto: Producto) => {
    const existe = items.find(item => item.producto.id === producto.id)
    if (existe) {
      setItems(items.map(item =>
        item.producto.id === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ))
    } else {
      setItems([...items, { producto, cantidad: 1, precioUnitario: producto.precioVenta, descuento: 0 }])
    }
  }

  /**
   * Actualiza la cantidad de un producto en el carrito
   * @param productoId - ID del producto
   * @param delta - Cambio en cantidad (positivo o negativo)
   */
  const actualizarCantidad = (productoId: string, delta: number) => {
    setItems(items.map(item => {
      if (item.producto.id === productoId) {
        const nuevaCantidad = Math.max(0.1, item.cantidad + delta)
        return { ...item, cantidad: Math.round(nuevaCantidad * 10) / 10 }
      }
      return item
    }))
  }

  /**
   * Elimina un producto del carrito
   */
  const eliminarItem = (productoId: string) => {
    setItems(items.filter(item => item.producto.id !== productoId))
  }

  /**
   * Abre el modal de pago
   */
  const procesarVenta = () => {
    if (items.length === 0) return
    setError(null)
    setShowPagoModal(true)
  }

  /**
   * Hook para imprimir usando react-to-print
   */
  const handlePrint = useReactToPrint({ contentRef: ticketRef })

  /**
   * Completa la venta: envía datos a la API, muestra SweetAlert y abre modal de impresión
   */
  const completarVenta = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Preparar detalles de la venta
      const detalles = items.map(item => ({
        productoId: item.producto.id,
        varianteId: item.producto.variantes?.[0]?.id || null,
        cantidad: item.cantidad,
        metros: item.cantidad,
        precioUnitario: item.precioUnitario,
        descuento: item.descuento,
      }))

      // Enviar venta a la API
      const response = await fetch('/api/ventas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metodoPago,
          efectivoRecibido: metodoPago === 'EFECTIVO' ? parseFloat(efectivoRecibido) || null : null,
          detalles,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error al procesar la venta')
      }

      // Obtener respuesta con folio generado
      const venta: VentaData = await response.json()
      
      // Actualizar estados
      setVentaCompletada(venta)
      setShowPagoModal(false)
      setShowPrintModal(true)
      setItems([])
      setEfectivoRecibido('')
      
      // Mostrar SweetAlert de éxito
      await Swal.fire({
        icon: 'success',
        title: '¡Venta exitosa!',
        text: `Folio: ${venta.folio}`,
        confirmButtonText: 'Continuar',
        timer: 2000,
        timerProgressBar: true,
      })
    } catch (err) {
      // Mostrar SweetAlert de error
      const errorMessage = err instanceof Error ? err.message : 'Error al procesar la venta'
      setError(errorMessage)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonText: 'OK',
      })
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Cierra el modal de impresión y limpia la venta completada
   */
  const cerrarPrintModal = () => {
    setShowPrintModal(false)
    setVentaCompletada(null)
  }

  // Calcula el cambio para pago en efectivo
  const cambio = efectivoRecibido ? parseFloat(efectivoRecibido) - total : 0

  return (
    <div className="flex h-full">
      {/* Panel izquierdo: Catálogo de productos */}
      <div className="flex-1 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">Nueva Venta</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Buscar por nombre, SKU o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        {/* Indicador de carga */}
        {loadingProductos ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-500">Cargando productos...</span>
          </div>
        ) : (
          /* Grid de productos */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {productosFiltrados.map((producto) => (
              <Card
                key={producto.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => agregarProducto(producto)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-gray-100 rounded-lg p-3">
                      <ShoppingBag className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{producto.nombre}</p>
                      <p className="text-sm text-gray-500">{producto.categoria.nombre}</p>
                      {producto.variantes?.[0]?.color && (
                        <p className="text-xs text-gray-400">{producto.variantes[0].color}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex justify-between items-center">
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(producto.precioVenta)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {producto.metros}m disponibles
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Panel derecho: Carrito de compras */}
      <div className="w-96 bg-white border-l flex flex-col">
        <Card className="rounded-none border-0 h-full flex flex-col">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center justify-between">
              <span>Carrito</span>
              <span className="text-sm font-normal text-gray-500">
                {items.length} productos
              </span>
            </CardTitle>
          </CardHeader>

          {/* Lista de items en carrito */}
          <CardContent className="flex-1 overflow-auto p-0">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <ShoppingBag className="w-16 h-16 mb-4" />
                <p>Sin productos agregados</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-right">Importe</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.producto.id}>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => actualizarCantidad(item.producto.id, -0.5)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-12 text-center text-sm">
                            {item.cantidad}m
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => actualizarCantidad(item.producto.id, 0.5)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium">{item.producto.nombre}</p>
                        <p className="text-xs text-gray-500">
                          {formatCurrency(item.precioUnitario)}/m
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <p className="font-medium">
                          {formatCurrency(item.cantidad * item.precioUnitario - item.descuento)}
                        </p>
                        {item.descuento > 0 && (
                          <p className="text-xs text-red-500">
                            -{formatCurrency(item.descuento)}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-red-500"
                          onClick={() => eliminarItem(item.producto.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>

          {/* Resumen y botones de pago */}
          <div className="border-t p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-lg">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-2xl font-bold">
                <span>Total</span>
                <span className="text-green-600">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Botones de método de pago */}
            <div className="flex gap-2">
              <Button
                variant={metodoPago === 'EFECTIVO' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => setMetodoPago('EFECTIVO')}
              >
                <Banknote className="w-4 h-4 mr-1" />
                Efectivo
              </Button>
              <Button
                variant={metodoPago === 'TARJETA' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => setMetodoPago('TARJETA')}
              >
                <CreditCard className="w-4 h-4 mr-1" />
                Tarjeta
              </Button>
              <Button
                variant={metodoPago === 'MIXTO' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => setMetodoPago('MIXTO')}
              >
                <Split className="w-4 h-4 mr-1" />
                Mixto
              </Button>
            </div>

            {/* Botón de cobrar */}
            <Button
              className="w-full h-12 text-lg"
              disabled={items.length === 0}
              onClick={procesarVenta}
            >
              Cobrar {formatCurrency(total)}
            </Button>
          </div>
        </Card>
      </div>

      {/* Modal de pago */}
      {showPagoModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Procesar Pago</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowPagoModal(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Mensaje de error */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}
              
              {/* Total a pagar */}
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">Total a pagar</p>
                <p className="text-4xl font-bold text-green-600">{formatCurrency(total)}</p>
              </div>

              {/* Campo para efectivo recibido */}
              {metodoPago === 'EFECTIVO' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Efectivo recibido</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={efectivoRecibido}
                      onChange={(e) => setEfectivoRecibido(e.target.value)}
                      className="text-xl h-12"
                    />
                  </div>
                  {/* Mostrar cambio */}
                  {cambio > 0 && (
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <p className="text-sm text-blue-600">Cambio</p>
                      <p className="text-2xl font-bold text-blue-700">{formatCurrency(cambio)}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Indicador para pago con tarjeta */}
              {metodoPago === 'TARJETA' && (
                <div className="text-center py-8 text-gray-500">
                  <CreditCard className="w-16 h-16 mx-auto mb-4" />
                  <p>Pase la tarjeta del cliente</p>
                  <p className="text-sm">Esperando confirmación...</p>
                </div>
              )}

              {/* Campos para pago mixto */}
              {metodoPago === 'MIXTO' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Efectivo</Label>
                    <Input type="number" placeholder="0.00" className="h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tarjeta</Label>
                    <Input type="number" placeholder="0.00" className="h-12" />
                  </div>
                </div>
              )}

              {/* Botón para completar venta */}
              <Button
                className="w-full h-12"
                onClick={completarVenta}
                disabled={isLoading}
              >
                {isLoading ? 'Procesando...' : 'Completar Venta'}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de impresión post-venta */}
      {showPrintModal && ventaCompletada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-[500px]">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Venta Completada</CardTitle>
              <Button variant="ghost" size="icon" onClick={cerrarPrintModal}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Folio y total */}
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">Folio de venta</p>
                <p className="text-3xl font-bold text-green-600">{ventaCompletada.folio}</p>
                <p className="text-lg font-semibold mt-2">Total: {formatCurrency(ventaCompletada.total)}</p>
              </div>

              {/* Opciones de impresión */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Seleccione documento a imprimir:</p>
                
                {/* Botón para imprimir ticket */}
                <Button
                  variant="outline"
                  className="w-full h-14 justify-start"
                  onClick={handlePrint}
                >
                  <Printer className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">Ticket de Venta</p>
                    <p className="text-xs text-gray-500">Formato ticket (80mm)</p>
                  </div>
                </Button>

                {/* Botón para imprimir factura */}
                <Button
                  variant="outline"
                  className="w-full h-14 justify-start"
                  onClick={handlePrint}
                >
                  <FileText className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">Factura</p>
                    <p className="text-xs text-gray-500">Formato A4/Carta</p>
                  </div>
                </Button>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={cerrarPrintModal}
                >
                  Omitir impresión
                </Button>
                <Button
                  className="flex-1"
                  onClick={cerrarPrintModal}
                >
                  Finalizar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Componente oculto para impresión */}
      {ventaCompletada && (
        <div style={{ display: 'none' }}>
          <TicketVenta
            ref={ticketRef}
            venta={ventaCompletada}
            tipo="ticket"
          />
        </div>
      )}
    </div>
  )
}
