/**
 * =====================================================
 * PÁGINA DE LOGIN
 * =====================================================
 * 
 * Descripción:
 * Página de autenticación para el sistema POS.
 * Permite a los usuarios iniciar sesión con email y contraseña.
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (!loading && user) {
      router.push('/')
    }
  }, [user, loading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    if (!email || !password) {
      setError('Por favor completa todos los campos')
      setSaving(false)
      return
    }

    const success = await login(email, password)
    
    if (success) {
      router.push('/')
    } else {
      setError('Credenciales inválidas')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p>Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="21" r="1"></circle>
              <circle cx="19" cy="21" r="1"></circle>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">POS Telas</h1>
          <p className="text-gray-500 mt-1">Iniciar sesión</p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="mt-1"
              autoComplete="email"
            />
          </div>

          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1"
              autoComplete="current-password"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={saving}
          >
            {saving ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Button>
        </form>

        {/* Credenciales de prueba */}
        <div className="mt-6 pt-6 border-t">
          <p className="text-sm text-gray-500 text-center mb-3">Credenciales de prueba:</p>
          <div className="bg-gray-50 rounded p-3 text-sm font-mono">
            <p><span className="text-gray-500">Admin:</span> admin@pos.com / admin123</p>
            <p><span className="text-gray-500">Vendedor:</span> vendedor@pos.com / venta123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
