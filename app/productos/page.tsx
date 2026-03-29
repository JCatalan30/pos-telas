/**
 * =====================================================
 * PÁGINA DE INVENTARIO / PRODUCTOS
 * =====================================================
 * 
 * Descripción:
 * Esta página permite gestionar el inventario de productos (telas).
 * Incluye funcionalidad para:
 * - Ver lista de productos con búsqueda
 * - Crear nuevos productos
 * - Editar productos existentes
 * - Eliminar productos
 * - Gestionar variantes (colores/diseños) por producto
 * 
 * Estructura de datos:
 * - Producto: información general (SKU, nombre, precio, stock)
 * - Variante: colores/diseños específicos con stock individual
 * 
 * Flujo principal:
 * 1. Carga inicial: obtiene productos, categorías y proveedores
 * 2. Búsqueda: filtra productos por nombre, SKU o categoría
 * 3. Crear/Editar: formulario modal con datos del producto
 * 4. Variantes: permite agregar colores/diseños con stock
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

// ============================================
// INTERFACES / TIPOS DE DATOS
// ============================================

/** Representa una categoría de productos (ej: Algodón, Seda, Lino) */
interface Categoria {
  id: string
  nombre: string
}

/** Representa un proveedor de telas */
interface Proveedor {
  id: string
  nombre: string
}

/** 
 * Representa una variante de producto (color/diseño específico)
 * Cada producto puede tener múltiples variantes para diferentes colores
 */
interface Variante {
  id: string
  color: string | null      // Color de la tela (ej: "Rojo", "Azul Marino")
  diseno: string | null     // Diseño opcional (ej: "Estampado", "Liso")
  stock: number             // Cantidad en metros disponibles
  activo: boolean           // Si la variante está activa
}

/** 
 * Representa un producto completo (tela)
 * Un producto puede tener variantes (colores) o no
 */
interface Producto {
  id: string
  sku: string               // Código único del producto (ej: "TEL-001")
  nombre: string
  descripcion: string | null
  metros: number            // Stock total en metros
  metrosMinimos: number     // Mínimo para venta (ej: 5m)
  precioVenta: number
  precioCompra: number | null
  activo: boolean
  categoriaId: string | null
  categoria: Categoria | null
  proveedorId: string | null
  variantes: Variante[]
}

/** 
 * Estructura para el formulario de variante
 * Usa strings para los inputs del formulario
 */
interface VarianteForm {
  color: string
  diseno: string
  stock: string
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function ProductosPage() {
  // --------------------------------------------
  // ESTADOS DEL COMPONENTE
  // --------------------------------------------
  
  const [productos, setProductos] = useState<Producto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  
  // Estados para el modal de producto
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Estado para el modal de variantes
  const [showVariants, setShowVariants] = useState<Producto | null>(null)

  /**
   * Estado del formulario de producto
   * Campos del formulario: SKU, nombre, descripción, metros, precios, etc.
   */
  const [form, setForm] = useState({
    sku: '',
    nombre: '',
    descripcion: '',
    metros: '',
    metrosMinimos: '5',
    precioVenta: '',
    precioCompra: '',
    categoriaId: '',
    proveedorId: '',
  })

  /**
   * Estado para gestionar variantes (colores/diseños)
   * Array de variantes para permitir múltiples colores por producto
   */
  const [variantes, setVariantes] = useState<VarianteForm[]>([
    { color: '', diseno: '', stock: '' }
  ])

  // --------------------------------------------
  // EFECTOS Y CARGA DE DATOS
  // --------------------------------------------

  /**
   * Efecto que carga los datos iniciales al montar el componente
   * Obtiene: productos, categorías y proveedores
   */
  useEffect(() => {
    fetchData()
  }, [])

  /**
   * Obtiene productos, categorías y proveedores de las APIs
   * Usa Promise.all para cargar todo en paralelo
   */
  const fetchData = async () => {
    setLoading(true)
    try {
      const [prodRes, catRes, provRes] = await Promise.all([
        fetch('/api/productos'),
        fetch('/api/categorias'),
        fetch('/api/proveedores'),
      ])
      const prods = await prodRes.json()
      const cats = await catRes.json()
      const provs = await provRes.json()
      setProductos(prods)
      setCategorias(Array.isArray(cats) ? cats : [])
      setProveedores(Array.isArray(provs) ? provs : [])
    } catch (error) {
      console.error('Error fetching data:', error)
    }
    setLoading(false)
  }

  /**
   * Busca productos según el término de búsqueda
   * Filtra por nombre, SKU o categoría
   */
  const handleSearch = async (value: string) => {
    setSearch(value)
    try {
      const res = await fetch(`/api/productos?search=${encodeURIComponent(value)}`)
      const data = await res.json()
      setProductos(data)
    } catch (error) {
      console.error('Error searching:', error)
    }
  }

  // --------------------------------------------
  // FUNCIONES DE FORMULARIO
  // --------------------------------------------

  /**
   * Abre el modal para crear un nuevo producto
   * Reinicia todos los campos del formulario
   */
  const openCreate = () => {
    setEditingProduct(null)
    setForm({
      sku: '',
      nombre: '',
      descripcion: '',
      metros: '',
      metrosMinimos: '5',
      precioVenta: '',
      precioCompra: '',
      categoriaId: '',
      proveedorId: '',
    })
    setVariantes([{ color: '', diseno: '', stock: '' }])
    setShowModal(true)
  }

  /**
   * Abre el modal para editar un producto existente
   * Carga los datos del producto en el formulario
   */
  const openEdit = (producto: Producto) => {
    setEditingProduct(producto)
    setForm({
      sku: producto.sku,
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      metros: producto.metros.toString(),
      metrosMinimos: producto.metrosMinimos.toString(),
      precioVenta: producto.precioVenta.toString(),
      precioCompra: producto.precioCompra?.toString() || '',
      categoriaId: producto.categoriaId || '',
      proveedorId: producto.proveedorId || '',
    })
    // Carga las variantes existentes o deja una vacía
    setVariantes(producto.variantes.length > 0
      ? producto.variantes.map(v => ({
          color: v.color || '',
          diseno: v.diseno || '',
          stock: v.stock.toString(),
        }))
      : [{ color: '', diseno: '', stock: '' }]
    )
    setShowModal(true)
  }

  /**
   * Guarda el producto (crear o actualizar)
   * Valida campos requeridos y envía a la API
   */
  const handleSave = async () => {
    setSaving(true)
    try {
      // Filtra variantes válidas (que tengan color o diseño)
      const validVariantes = variantes.filter(v => v.color || v.diseno)

      // Prepara el payload con conversión de tipos
      const payload = {
        ...form,
        metros: parseFloat(form.metros) || 0,
        metrosMinimos: parseFloat(form.metrosMinimos) || 5,
        precioVenta: parseFloat(form.precioVenta),
        precioCompra: form.precioCompra ? parseFloat(form.precioCompra) : null,
        categoriaId: form.categoriaId || null,
        proveedorId: form.proveedorId || null,
        variantes: validVariantes.map(v => ({
          color: v.color || null,
          diseno: v.diseno || null,
          stock: parseFloat(v.stock) || 0,
        })),
      }

      let res: Response
      if (editingProduct) {
        // Actualiza producto existente
        res = await fetch(`/api/productos/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        // Crea nuevo producto
        res = await fetch('/api/productos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (res.ok) {
        setShowModal(false)
        fetchData() // Refresca la lista
      } else {
        const err = await res.json()
        alert(err.error || 'Error al guardar')
      }
    } catch (error) {
      console.error('Error saving:', error)
      alert('Error al guardar el producto')
    }
    setSaving(false)
  }

  /**
   * Elimina un producto después de confirmación
   */
  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return
    try {
      const res = await fetch(`/api/productos/${id}`, { method: 'DELETE' })
      if (res.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Error deleting:', error)
    }
  }

  // --------------------------------------------
  // FUNCIONES DE VARIANTES
  // --------------------------------------------

  /** Agrega una nueva variante (color/diseño) al formulario */
  const addVariante = () => {
    setVariantes([...variantes, { color: '', diseno: '', stock: '' }])
  }

  /** Elimina una variante del formulario */
  const removeVariante = (index: number) => {
    setVariantes(variantes.filter((_, i) => i !== index))
  }

  /** Actualiza un campo específico de una variante */
  const updateVariante = (index: number, field: keyof VarianteForm, value: string) => {
    const updated = [...variantes]
    updated[index][field] = value
    setVariantes(updated)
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
              <a href="/productos" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 text-white">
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
        {/* Encabezado con título y botón de crear */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Inventario</h1>
          <Button onClick={openCreate}>+ Nuevo Producto</Button>
        </div>

        {/* Campo de búsqueda */}
        <div className="mb-4">
          <Input
            placeholder="Buscar por nombre, SKU o categoría..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Tabla de productos */}
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">SKU</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Producto</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Categoría</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Stock (m)</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Precio Venta</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {productos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No hay productos
                    </td>
                  </tr>
                ) : (
                  productos.map((producto) => (
                    <tr key={producto.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-mono">{producto.sku}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{producto.nombre}</p>
                        {producto.descripcion && (
                          <p className="text-sm text-gray-500 truncate max-w-xs">{producto.descripcion}</p>
                        )}
                        {/* Enlace para ver variantes */}
                        {producto.variantes.length > 0 && (
                          <button
                            onClick={() => setShowVariants(producto)}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            {producto.variantes.length} variante(s)
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">{producto.categoria?.nombre || '-'}</td>
                      <td className="px-4 py-3 text-right text-sm">{producto.metros.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium">
                        {formatCurrency(producto.precioVenta)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(producto)}>
                          Editar
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(producto.id)}>
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* ============================================ */}
      {/* MODAL DE CREAR/EDITAR PRODUCTO */}
      {/* ============================================ */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Campos: SKU y Nombre */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>SKU *</Label>
                <Input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="TEL-001"
                />
              </div>
              <div>
                <Label>Nombre *</Label>
                <Input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Nombre del producto"
                />
              </div>
            </div>

            {/* Campo: Descripción */}
            <div>
              <Label>Descripción</Label>
              <Input
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Descripción opcional"
              />
            </div>

            {/* Campos: Metros, Mínimo, Precio Compra */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Metros en Stock</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.metros}
                  onChange={(e) => setForm({ ...form, metros: e.target.value })}
                />
              </div>
              <div>
                <Label>Mín. metros venta</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.metrosMinimos}
                  onChange={(e) => setForm({ ...form, metrosMinimos: e.target.value })}
                />
              </div>
              <div>
                <Label>Precio Compra</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.precioCompra}
                  onChange={(e) => setForm({ ...form, precioCompra: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Campos: Precio Venta y Categoría */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Precio Venta *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.precioVenta}
                  onChange={(e) => setForm({ ...form, precioVenta: e.target.value })}
                />
              </div>
              <div>
                <Label>Categoría</Label>
                <Select value={form.categoriaId} onValueChange={(v) => setForm({ ...form, categoriaId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Campo: Proveedor */}
            <div>
              <Label>Proveedor</Label>
              <Select value={form.proveedorId} onValueChange={(v) => setForm({ ...form, proveedorId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar..." />
                </SelectTrigger>
                <SelectContent>
                  {proveedores.map((prov) => (
                    <SelectItem key={prov.id} value={prov.id}>{prov.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sección: Variantes (Colores/Diseños) */}
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-2">
                <Label>Variantes (Colores/Diseños)</Label>
                <Button type="button" variant="outline" size="sm" onClick={addVariante}>
                  + Agregar Variante
                </Button>
              </div>
              {/* Lista de variantes */}
              {variantes.map((variante, index) => (
                <div key={index} className="flex gap-2 mb-2 items-end">
                  <div className="flex-1">
                    <Input
                      placeholder="Color (ej: Rojo)"
                      value={variante.color}
                      onChange={(e) => updateVariante(index, 'color', e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      placeholder="Diseño (opcional)"
                      value={variante.diseno}
                      onChange={(e) => updateVariante(index, 'diseno', e.target.value)}
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Stock"
                      value={variante.stock}
                      onChange={(e) => updateVariante(index, 'stock', e.target.value)}
                    />
                  </div>
                  {variantes.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeVariante(index)}>
                      ✕
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button 
              onClick={handleSave} 
              disabled={saving || !form.sku || !form.nombre || !form.precioVenta}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================ */}
      {/* MODAL DE VER VARIANTES */}
      {/* ============================================ */}
      <Dialog open={!!showVariants} onOpenChange={() => setShowVariants(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Variantes de {showVariants?.nombre}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {showVariants?.variantes.length === 0 ? (
              <p className="text-gray-500">No hay variantes</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500">
                    <th className="pb-2">Color</th>
                    <th className="pb-2">Diseño</th>
                    <th className="pb-2 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {showVariants?.variantes.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2">{v.color || '-'}</td>
                      <td className="py-2">{v.diseno || '-'}</td>
                      <td className="py-2 text-right">{v.stock.toFixed(2)} m</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
