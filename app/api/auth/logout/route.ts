import { NextResponse } from 'next/server'

/**
 * POST /api/auth/logout
 * Cierra la sesión del usuario
 */
export async function POST() {
  const response = NextResponse.json({ success: true })
  
  // Eliminar la cookie de auth
  response.cookies.set('auth_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: new Date(0),
  })

  return response
}
