import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateToken, comparePassword, UserPayload } from '@/lib/auth'

/**
 * POST /api/auth/login
 * Inicia sesión con email y contraseña
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      )
    }

    // Buscar usuario por email
    const usuario = await prisma.usuario.findUnique({
      where: { email },
    })

    if (!usuario) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    if (!usuario.activo) {
      return NextResponse.json(
        { error: 'Usuario desactivado' },
        { status: 401 }
      )
    }

    // Verificar contraseña
    const passwordValida = await comparePassword(password, usuario.password)

    if (!passwordValida) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Actualizar última conexión
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: { ultimaConexion: new Date() },
    })

    // Generar token
    const userPayload: UserPayload = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol as UserPayload['rol'],
    }

    const token = generateToken(userPayload)

    return NextResponse.json({
      token,
      user: userPayload,
    })
  } catch (error) {
    console.error('Error en login:', error)
    return NextResponse.json(
      { error: 'Error al iniciar sesión' },
      { status: 500 }
    )
  }
}
