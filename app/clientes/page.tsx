/**
 * =====================================================
 * PÁGINA DE CLIENTES
 * =====================================================
 * 
 * Descripción:
 * Esta página permite gestionar los clientes del negocio.
 * Incluye funcionalidad para:
 * - Ver lista de clientes con búsqueda
 * - Crear nuevos clientes
 * - Editar clientes existentes
 * - Eliminar clientes (solo si no tienen ventas)
 * 
 * Estructura de datos:
 * - Cliente: nombre, teléfono, email, dirección
 * 
 * Restricciones:
 * - No se pueden eliminar clientes con ventas asociadas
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

/** Representa un cliente */
interface Cliente {
  id: string
  nombre: string
  telefono: string | null
  email: string | null
  direccion: string | null
  createdAt: string
  updatedAt: string
  _count?: {
    ventas: number  // Cantidad de ventas de este cliente
  }
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function ClientesPage() {
  // --------------------------------------------
  // ESTADOS DEL COMPONENTE
  // --------------------------------------------
  
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [saving, setSaving] = useState(false)

  /** Formulario de cliente */
  const [form, setForm] = useState({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
  })

  // --------------------------------------------
  // EFECTOS Y CARGA DE DATOS
  // --------------------------------------------

  /**
   * Efecto que carga los clientes al montar el componente
   */
  useEffect(() => {
    fetchClientes()
  }, [])

  /**
   * Obtiene la lista de clientes de la API
   */
  const fetchClientes = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/clientes')
      const data = await res.json()
      setClientes(data)
    } catch (error) {
      console.error('Error fetching clientes:', error)
    }
    setLoading(false)
  }

  /**
   * Busca clientes según el término de búsqueda
   */
  const handleSearch = async (value: string) => {
    setSearch(value)
    try {
      const res = await fetch(`/api/clientes?search=${encodeURIComponent(value)}`)
      const data = await res.json()
      setClientes(data)
    } catch (error) {
      console.error('Error searching:', error)
    }
  }

  // --------------------------------------------
  // FUNCIONES DE FORMULARIO
  // --------------------------------------------

  /**
   * Abre el modal para crear un nuevo cliente
   * Reinicia los campos del formulario
   */
  const openCreate = () => {
    setEditingCliente(null)
    setForm({
      nombre: '',
      telefono: '',
      email: '',
      direccion: '',
    })
    setShowModal(true)
  }

  /**
   * Abre el modal para editar un cliente existente
   * Carga los datos del cliente en el formulario
   */
  const openEdit = (cliente: Cliente) => {
    setEditingCliente(cliente)
    setForm({
      nombre: cliente.nombre,
      telefono: cliente.telefono || '',
      email: cliente.email || '',
      direccion: cliente.direccion || '',
    })
    setShowModal(true)
  }

  /**
   * Guarda el cliente (crear o actualizar)
   */
  const handleSave = async () => {
    if (!form.nombre.trim()) {
      alert('El nombre es requerido')
      return
    }

    setSaving(true)
    try {
      let res: Response
      if (editingCliente) {
        // Actualiza cliente existente
        res = await fetch(`/api/clientes/${editingCliente.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      } else {
        // Crea nuevo cliente
        res = await fetch('/api/clientes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
      }

      if (res.ok) {
        setShowModal(false)
        fetchClientes()
      } else {
        const err = await res.json()
        alert(err.error || 'Error al guardar')
      }
    } catch (error) {
      console.error('Error saving:', error)
      alert('Error al guardar el cliente')
    }
    setSaving(false)
  }

  /**
   * Elimina un cliente después de confirmación
   * Nota: No permite eliminar clientes con ventas asociadas
   */
  const handleDelete = async (cliente: Cliente) => {
    if (cliente._count && cliente._count.ventas > 0) {
      alert(`No se puede eliminar "${cliente.nombre}" porque tiene ${cliente._count.ventas} venta(s) asociada(s).`)
      return
    }

    if (!confirm(`¿Estás seguro de eliminar a "${cliente.nombre}"?`)) return

    try {
      const res = await fetch(`/api/clientes/${cliente.id}`, { method: 'DELETE' })
      if (res.ok) {
        fetchClientes()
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
              <a href="/categorias" className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>
                <span>Categorías</span>
              </a>
            </li>
            <li>
              <a href="/clientes" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800 text-white">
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
            <h1 className="text-2xl font-bold">Clientes</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gestiona los clientes del negocio
            </p>
          </div>
          <Button onClick={openCreate}>+ Nuevo Cliente</Button>
        </div>

        {/* Campo de búsqueda */}
        <div className="mb-4">
          <Input
            placeholder="Buscar por nombre, teléfono o email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Lista de clientes */}
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nombre</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Teléfono</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Dirección</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Ventas</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {clientes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No hay clientes registrados
                    </td>
                  </tr>
                ) : (
                  clientes.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="bg-purple-100 p-2 rounded-full">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-purple-600"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                          </div>
                          <span className="font-medium">{cliente.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">{cliente.telefono || '-'}</td>
                      <td className="px-4 py-3 text-sm">{cliente.email || '-'}</td>
                      <td className="px-4 py-3 text-sm truncate max-w-xs">{cliente.direccion || '-'}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          (cliente._count?.ventas || 0) > 0 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {cliente._count?.ventas || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(cliente)}>
                          Editar
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-600"
                          onClick={() => handleDelete(cliente)}
                        >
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
      {/* MODAL DE CREAR/EDITAR CLIENTE */}
      {/* ============================================ */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCliente ? 'Editar Cliente' : 'Nuevo Cliente'}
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
                placeholder="Nombre completo del cliente"
              />
            </div>

            {/* Campo: Teléfono */}
            <div>
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                type="tel"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                placeholder="Ej: 5512345678"
              />
            </div>

            {/* Campo: Email */}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="cliente@ejemplo.com"
              />
            </div>

            {/* Campo: Dirección */}
            <div>
              <Label htmlFor="direccion">Dirección</Label>
              <Input
                id="direccion"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                placeholder="Dirección completa del cliente"
              />
            </div>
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
