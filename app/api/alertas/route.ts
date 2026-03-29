import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const alertas = await prisma.alerta.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(alertas)
  } catch (error) {
    console.error('Error fetching alertas:', error)
    return NextResponse.json(
      { error: 'Error al obtener alertas' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { tipo, mensaje, datos } = body

    const alerta = await prisma.alerta.create({
      data: {
        tipo,
        mensaje,
        datos: datos || null,
      },
    })

    return NextResponse.json(alerta, { status: 201 })
  } catch (error) {
    console.error('Error creating alerta:', error)
    return NextResponse.json(
      { error: 'Error al crear alerta' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, leida } = body

    const alerta = await prisma.alerta.update({
      where: { id },
      data: {
        leida,
      },
    })

    return NextResponse.json(alerta)
  } catch (error) {
    console.error('Error updating alerta:', error)
    return NextResponse.json(
      { error: 'Error al actualizar alerta' },
      { status: 500 }
    )
  }
}
