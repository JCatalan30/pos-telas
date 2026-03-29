'use client'

/**
 * Componente TicketVenta
 * Renderiza tickets de venta (80mm) y facturas (A4) para impresión
 */

import { forwardRef } from 'react'
import { formatCurrency } from '@/lib/utils'

/**
 * Interface para detalle de venta
 */
interface DetalleVenta {
  cantidad: number
  metros: number
  precioUnitario: number
  descuento: number
  subtotal: number
  producto: {
    sku: string
    nombre: string
  }
  variante?: {
    color?: string
    diseno?: string
  }
}

/**
 * Interface para datos de venta completos
 */
interface VentaData {
  id: string
  folio: string
  subtotal: number
  descuento: number
  total: number
  metodoPago: string
  efectivoRecibido?: number | null
  cambio?: number | null
  createdAt: string
  cliente?: {
    nombre: string
    telefono?: string
    email?: string
  } | null
  detalles: DetalleVenta[]
}

/**
 * Props del componente TicketVenta
 */
interface TicketVentaProps {
  venta: VentaData
  tipo: 'ticket' | 'factura'
}

/**
 * Componente para imprimir tickets y facturas
 * Usa forwardRef para ser compatible con react-to-print
 */
const TicketVenta = forwardRef<HTMLDivElement, TicketVentaProps>(({ venta, tipo }, ref) => {
  // Formatear fecha y hora de la venta
  const fecha = new Date(venta.createdAt)
  const fechaFormateada = fecha.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
  const horaFormateada = fecha.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit'
  })

  // Mapear métodos de pago a texto legible
  const metodoPagoTexto: Record<string, string> = {
    EFECTIVO: 'Efectivo',
    TARJETA: 'Tarjeta',
    TRANSFERENCIA: 'Transferencia',
    MIXTO: 'Pago Mixto'
  }

  // Renderizar TICKET (formato 80mm)
  if (tipo === 'ticket') {
    return (
      <div
        ref={ref}
        className="bg-white text-black p-4 w-80 font-mono text-sm"
        style={{ fontFamily: 'monospace' }}
      >
        {/* Encabezado de la tienda */}
        <div className="text-center border-b border-dashed border-black pb-2 mb-3">
          <h2 className="text-lg font-bold">TIENDA DE TELAS</h2>
          <p className="text-xs">RFC: XEXX010101000</p>
          <p className="text-xs">Calle Ejemplo #123, Col. Centro</p>
          <p className="text-xs">Tel: (123) 456-7890</p>
        </div>

        {/* Título del ticket */}
        <div className="text-center border-b border-dashed border-black pb-2 mb-3">
          <p className="font-bold text-base">TICKET DE VENTA</p>
          <p className="text-xs">No. {venta.folio}</p>
          <p className="text-xs">{fechaFormateada} {horaFormateada}</p>
        </div>

        {/* Datos del vendedor y cliente */}
        <div className="border-b border-dashed border-black pb-2 mb-3">
          <p className="text-xs">Atendido por: Vendedor</p>
          {venta.cliente && (
            <p className="text-xs">Cliente: {venta.cliente.nombre}</p>
          )}
        </div>

        {/* Lista de productos */}
        <div className="border-b border-dashed border-black pb-2 mb-3">
          <div className="flex justify-between font-bold text-xs border-b border-black mb-1 pb-1">
            <span>PRODUCTO</span>
            <span>IMPORTE</span>
          </div>
          {venta.detalles.map((detalle, index) => (
            <div key={index} className="mb-2 text-xs">
              <p className="font-medium">{detalle.producto.nombre}</p>
              {detalle.variante?.color && (
                <p className="text-gray-600">Color: {detalle.variante.color}</p>
              )}
              <div className="flex justify-between">
                <span>
                  {detalle.metros}m × {formatCurrency(detalle.precioUnitario)}
                  {detalle.descuento > 0 && ` - ${formatCurrency(detalle.descuento)}`}
                </span>
                <span>{formatCurrency(detalle.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Totales */}
        <div className="border-b border-dashed border-black pb-2 mb-3">
          <div className="flex justify-between text-xs">
            <span>Subtotal:</span>
            <span>{formatCurrency(venta.subtotal)}</span>
          </div>
          {venta.descuento > 0 && (
            <div className="flex justify-between text-xs text-red-600">
              <span>Descuento:</span>
              <span>-{formatCurrency(venta.descuento)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base mt-1">
            <span>TOTAL:</span>
            <span>{formatCurrency(venta.total)}</span>
          </div>
        </div>

        {/* Información de pago */}
        <div className="border-b border-dashed border-black pb-2 mb-3 text-xs">
          <p className="text-center">Forma de Pago: {metodoPagoTexto[venta.metodoPago]}</p>
          {venta.metodoPago === 'EFECTIVO' && venta.efectivoRecibido && (
            <>
              <p className="flex justify-between">
                <span>Efectivo:</span>
                <span>{formatCurrency(venta.efectivoRecibido)}</span>
              </p>
              {venta.cambio && venta.cambio > 0 && (
                <p className="flex justify-between font-bold">
                  <span>Cambio:</span>
                  <span>{formatCurrency(venta.cambio)}</span>
                </p>
              )}
            </>
          )}
        </div>

        {/* Pie del ticket */}
        <div className="text-center text-xs">
          <p className="mb-2">¡Gracias por su compra!</p>
          <p className="mb-2">Conserve su ticket para cualquier aclaración</p>
          <p className="border-t border-dashed border-black pt-2">
            www.tiendadetelas.com
          </p>
        </div>
      </div>
    )
  }

  // Renderizar FACTURA (formato A4)
  return (
    <div
      ref={ref}
      className="bg-white text-black p-6 w-full max-w-3xl mx-auto"
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      {/* Encabezado de la empresa */}
      <div className="text-center border-b-2 border-black pb-4 mb-4">
        <h1 className="text-2xl font-bold">TIENDA DE TELAS</h1>
        <p className="text-sm">RFC: XEXX010101000</p>
        <p className="text-sm">Calle Ejemplo #123, Col. Centro, Ciudad, Estado C.P. 12345</p>
        <p className="text-sm">Tel: (123) 456-7890 | email@tiendadetelas.com</p>
      </div>

      {/* Título y folio de factura */}
      <div className="text-center border-b-2 border-black pb-4 mb-4">
        <h2 className="text-xl font-bold">FACTURA</h2>
        <p className="text-sm">Serie: A | Folio: {venta.folio}</p>
        <p className="text-sm">Fecha: {fechaFormateada} Hora: {horaFormateada}</p>
      </div>

      {/* Datos del cliente y empresa */}
      <div className="grid grid-cols-2 gap-4 mb-4 border-b-2 border-black pb-4">
        <div>
          <p className="font-bold text-sm">Datos del Cliente:</p>
          {venta.cliente ? (
            <>
              <p className="text-sm">{venta.cliente.nombre}</p>
              {venta.cliente.email && <p className="text-sm">{venta.cliente.email}</p>}
              {venta.cliente.telefono && <p className="text-sm">Tel: {venta.cliente.telefono}</p>}
            </>
          ) : (
            <p className="text-sm text-gray-600">Cliente mostrador</p>
          )}
        </div>
        <div className="text-right">
          <p className="font-bold text-sm">Datos de la Empresa:</p>
          <p className="text-sm">Tienda de Telas S.A. de C.V.</p>
          <p className="text-sm">RFC: XEXX010101000</p>
        </div>
      </div>

      {/* Tabla de productos */}
      <table className="w-full mb-4 border-collapse">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left p-2 text-sm">Producto</th>
            <th className="text-center p-2 text-sm">Cantidad</th>
            <th className="text-right p-2 text-sm">P. Unitario</th>
            <th className="text-right p-2 text-sm">Importe</th>
          </tr>
        </thead>
        <tbody>
          {venta.detalles.map((detalle, index) => (
            <tr key={index} className="border-b border-gray-300">
              <td className="p-2 text-sm">
                <p>{detalle.producto.nombre}</p>
                <p className="text-xs text-gray-600">
                  SKU: {detalle.producto.sku}
                  {detalle.variante?.color && ` | Color: ${detalle.variante.color}`}
                  {detalle.variante?.diseno && ` | Diseño: ${detalle.variante.diseno}`}
                </p>
              </td>
              <td className="p-2 text-center text-sm">{detalle.metros} m</td>
              <td className="p-2 text-right text-sm">{formatCurrency(detalle.precioUnitario)}</td>
              <td className="p-2 text-right text-sm">{formatCurrency(detalle.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totales */}
      <div className="flex justify-end mb-4">
        <div className="w-64">
          <div className="flex justify-between text-sm border-b border-gray-300 pb-1">
            <span>Subtotal:</span>
            <span>{formatCurrency(venta.subtotal)}</span>
          </div>
          {venta.descuento > 0 && (
            <div className="flex justify-between text-sm text-red-600 border-b border-gray-300 pb-1">
              <span>Descuento:</span>
              <span>-{formatCurrency(venta.descuento)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t-2 border-black pt-1">
            <span>TOTAL:</span>
            <span>{formatCurrency(venta.total)}</span>
          </div>
        </div>
      </div>

      {/* Información de pago */}
      <div className="border-t-2 border-black pt-4 mb-4">
        <p className="font-bold text-sm mb-2">Forma de Pago: {metodoPagoTexto[venta.metodoPago]}</p>
        {venta.metodoPago === 'EFECTIVO' && venta.efectivoRecibido && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Efectivo Recibido:</span> {formatCurrency(venta.efectivoRecibido)}
            </div>
            {venta.cambio && venta.cambio > 0 && (
              <div>
                <span className="font-medium">Cambio:</span> {formatCurrency(venta.cambio)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pie de factura */}
      <div className="text-center text-xs text-gray-600 border-t-2 border-black pt-4">
        <p className="mb-1">Este documento es una representación impresa de un comprobante fiscal digital</p>
        <p>CFDI | Uso: G02 - Gastos en general</p>
        <p className="mt-4">¡Gracias por su compra!</p>
        <p>www.tiendadetelas.com</p>
      </div>
    </div>
  )
})

TicketVenta.displayName = 'TicketVenta'

export default TicketVenta
export type { VentaData }
