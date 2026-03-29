import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret'
const TOKEN_EXPIRY = '8h'

export interface UserPayload {
  id: string
  nombre: string
  email: string
  rol: 'ADMIN' | 'GERENTE' | 'VENDEDOR' | 'CAJERO'
}

export interface AuthToken {
  token: string
  user: UserPayload
}

/**
 * Genera un token JWT para un usuario
 */
export function generateToken(user: UserPayload): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: TOKEN_EXPIRY })
}

/**
 * Verifica y decodifica un token JWT
 */
export function verifyToken(token: string): UserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload
    return decoded
  } catch {
    return null
  }
}

/**
 * Hashea una contraseña
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * Compara una contraseña con un hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Obtiene el usuario actual desde las cookies
 */
export async function getCurrentUser(): Promise<UserPayload | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth_token')?.value
    
    if (!token) return null
    
    return verifyToken(token)
  } catch {
    return null
  }
}

/**
 * Verifica si el usuario tiene uno de los roles permitidos
 */
export function hasRole(userRole: string, allowedRoles: string[]): boolean {
  return allowedRoles.includes(userRole)
}

/**
 * Permisos por rol
 */
export const PERMISOS = {
  // Ventas
  puedeVender: ['ADMIN', 'GERENTE', 'VENDEDOR', 'CAJERO'],
  
  // Inventario (productos)
  puedeVerInventario: ['ADMIN', 'GERENTE', 'VENDEDOR'],
  puedeEditarInventario: ['ADMIN', 'GERENTE'],
  
  // Categorías
  puedeVerCategorias: ['ADMIN', 'GERENTE', 'VENDEDOR'],
  puedeEditarCategorias: ['ADMIN', 'GERENTE'],
  
  // Clientes
  puedeVerClientes: ['ADMIN', 'GERENTE', 'VENDEDOR', 'CAJERO'],
  puedeEditarClientes: ['ADMIN', 'GERENTE', 'VENDEDOR'],
  
  // Reportes
  puedeVerReportes: ['ADMIN', 'GERENTE'],
  
  // Configuración
  puedeVerConfiguracion: ['ADMIN', 'GERENTE'],
  puedeEditarConfiguracion: ['ADMIN'],
  
  // Usuarios
  puedeVerUsuarios: ['ADMIN', 'GERENTE'],
  puedeEditarUsuarios: ['ADMIN'],
}

/**
 * Verifica si el usuario tiene acceso a una ruta específica
 */
export function puedeAccederRuta(userRole: string, ruta: string): boolean {
  const rutasPorRol: Record<string, string[]> = {
    ADMIN: ['/', '/productos', '/categorias', '/clientes', '/reportes', '/configuracion', '/usuarios'],
    GERENTE: ['/', '/productos', '/categorias', '/clientes', '/reportes', '/configuracion'],
    VENDEDOR: ['/', '/productos', '/categorias', '/clientes'],
    CAJERO: ['/', '/clientes'],
  }
  
  const rutasPermitidas = rutasPorRol[userRole] || []
  return rutasPermitidas.includes(ruta)
}
