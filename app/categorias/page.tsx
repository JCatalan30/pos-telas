/**
 * =====================================================
 * PÁGINA DE CATEGORÍAS
 * =====================================================
 * 
 * Descripción:
 * Esta página permite gestionar las categorías de productos.
 * Incluye funcionalidad para:
 * - Ver lista de categorías con conteo de productos
 * - Crear nuevas categorías
 * - Editar categorías existentes
 * - Eliminar categorías (solo si no tienen productos)
 * 
 * Estructura de datos:
 * - Categoria: nombre, descripción y estado (activo/inactivo)
 * 
 * Restricciones:
 * - No se pueden eliminar categorías con productos asociados
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

// ============================================
// INTERFACES / TIPOS DE DATOS
// ============================================

/** Representa una categoría de productos */
interface Categoria {
  id: string
  nombre: string
  descripcion: string | null
  activo: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    productos: number  // Cantidad de productos en esta categoría
  }
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function CategoriasPage() {
  // --------------------------------------------
  // ESTADOS DEL COMPONENTE
  // --------------------------------------------
  
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCategoria, setEditingCategoria] = useState<Categoria | null>(null)
  const [saving, setSaving] = useState(false)

  /** Formulario de categoría */
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    activo: true,
  })

  // --------------------------------------------
  // EFECTOS Y CARGA DE DATOS
  // --------------------------------------------

  /**
   * Efecto que carga las categorías al montar el componente
   */
  useEffect(() => {
    fetchCategorias()
  }, [])

  /**
   * Obtiene la lista de categorías de la API
   */
  const fetchCategorias = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/categorias')
      const data = await res.json()
      setCategorias(data)
    } catch (error) {
      console.error('Error fetching categorias:', error)
    }
    setLoading(false)
  }

  // --------------------------------------------
  // FUNCIONES DE FORMULARIO
  // --------------------------------------------

  /**
   * Abre el modal para crear una nueva categoría
   * Reinicia los campos del formulario
   */
  const openCreate = () => {
    setEditingCategoria(null)
    setForm({
      nombre: '',
      descripcion: '',
      activo: true,
    })
    setShowModal(true)
  }

  /**
   * Abre el modal para editar una categoría existente
   * Carga los datos de la categoría en el formulario
   */
  const openEdit = (categoria: Categoria) => {
    setEditingCategoria(categoria)
    setForm({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion || '',
      activo: categoria.activo,
    })
    setShowModal(true)
  }

  /**
   * Guarda la categoría (crear o actualizar)
   */
  const handleSave = async () => {
    if (!form.nombre.trim()) {
      alert('El nombre es requerido')
      return
    }

    setSaving(true)
    try {
      let res: Response
      if (editingCategoria) {
        // Actualiza categoría existente
        res = await fetch(`/api/categorias/${editingCategoria.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      } else {
        // Crea nueva categoría
        res = await fetch('/api/categorias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }

      if (res.ok) {
        setShowModal(false)
        fetchCategorias()
      } else {
        const err = await res.json()
        alert(err.error || 'Error al guardar')
      }
    } catch (error) {
      console.error('Error saving:', error)
      alert('Error al guardar la categoría')
    }
    setSaving(false)
  }

  /**
   * Elimina una categoría después de confirmación
   * Nota: No permite eliminar categorías con productos asociados
   */
  const handleDelete = async (categoria: Categoria) => {
    if (categoria._count && categoria._count.productos > 0) {
      alert(`No se puede eliminar "${categoria.nombre}" porque tiene ${categoria._count.productos} producto(s) asociados.`)
      return
    }

    if (!confirm(`¿Estás seguro de eliminar "${categoria.nombre}"?`)) return

    try {
      const res = await fetch(`/api/categorias/${categoria.id}`, { method: 'DELETE' })
      if (res.ok) {
        fetchCategorias()
      } else {
        const err = await res.json()
        alert(err.error || 'Error al eliminar')
      }
    } catch (error) {
      console.error('Error deleting:', error)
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
              <a href="/categorias" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 text-white">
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
          <div>
            <h1 className="text-2xl font-bold">Categorías</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gestiona las categorías de tus productos
            </p>
          </div>
          <Button onClick={openCreate}>+ Nueva Categoría</Button>
        </div>

        {/* Lista de categorías */}
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="grid gap-4">
            {categorias.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No hay categorías registradas
              </div>
            ) : (
              categorias.map((categoria) => (
                <div
                  key={categoria.id}
                  className={`bg-white rounded-lg shadow p-4 flex items-center justify-between ${
                    !categoria.activo ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Icono de categoría */}
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-blue-600"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>
                    </div>

                    {/* Información de categoría */}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{categoria.nombre}</h3>
                        {!categoria.activo && (
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                            Inactivo
                          </span>
                        )}
                      </div>
                      {categoria.descripcion && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          {categoria.descripcion}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {categoria._count?.productos || 0} producto(s) asociado(s)
                      </p>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(categoria)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                      onClick={() => handleDelete(categoria)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* ============================================ */}
      {/* MODAL DE CREAR/EDITAR CATEGORÍA */}
      {/* ============================================ */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategoria ? 'Editar Categoría' : 'Nueva Categoría'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Campo: Nombre */}
            <div>
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Ej: Algodón, Seda, Lino..."
              />
            </div>

            {/* Campo: Descripción */}
            <div>
              <Label htmlFor="descripcion">Descripción</Label>
              <Input
                id="descripcion"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Descripción opcional de la categoría"
              />
            </div>

            {/* Campo: Estado (solo para edición) */}
            {editingCategoria && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="activo"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="activo" className="cursor-pointer">
                  Categoría activa
                </Label>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || !form.nombre.trim()}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
