import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { obtenerPago } from '@/lib/mercadopago'
import { enviarNotificacionSenaPagada, enviarNotificacionPedidoPagado, enviarEmailCliente, generarEmailPedido } from '@/lib/notificaciones'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const supabase = createServiceClient()

    if (body.type === 'payment' && body.data?.id) {
      const pago = await obtenerPago(body.data.id.toString())
      const ref = pago.external_reference

      if (ref?.startsWith('cita-')) {
        const citaId = ref.replace('cita-', '')
        const senaPagada = pago.status === 'approved'
        await supabase.from('citas').update({
          sena_pagada: senaPagada,
          mp_payment_id: pago.id?.toString(),
        }).eq('id', citaId)

        if (senaPagada) {
          const { data: cita } = await supabase.from('citas').select('cliente_nombre, cliente_telefono, fecha, hora').eq('id', citaId).single()
          if (cita) await enviarNotificacionSenaPagada(cita)
        }
      } else if (ref) {
        const nuevoEstado = pago.status === 'approved' ? 'pagado' : 'pendiente'
        await supabase.from('pedidos').update({
          estado: nuevoEstado,
          mp_payment_id: pago.id?.toString(),
          mp_status: pago.status,
          mp_status_detail: pago.status_detail || null,
          mp_payment_method: pago.payment_method_id || null,
          mp_payment_type: pago.payment_type_id || null,
          mp_transaction_amount: pago.transaction_amount || null,
          mp_net_received: pago.transaction_details?.net_received_amount || null,
          mp_fee_amount: pago.fee_details?.[0]?.amount || null,
          mp_date_approved: pago.date_approved || null,
          mp_payer_email: pago.payer?.email || null,
        }).eq('id', ref)

        if (pago.status === 'approved') {
          const { data: pedido } = await supabase.from('pedidos')
            .select('numero, cliente_nombre, cliente_email, cliente_telefono, items, subtotal, descuento, costo_envio, total, direccion_envio, ciudad_envio, provincia_envio')
            .eq('id', ref).single()
          if (pedido?.items) {
            for (const item of pedido.items as any[]) {
              const { data: prod } = await supabase.from('productos').select('stock').eq('id', item.producto_id).single()
              if (prod) {
                await supabase.from('productos').update({ stock: Math.max(0, prod.stock - item.cantidad) }).eq('id', item.producto_id)
              }
            }
          }
          if (pedido) {
            await enviarNotificacionPedidoPagado(pedido)

            // Email de confirmación de compra a la clienta (se espera/await a
            // propósito: en Vercel serverless la función puede cortarse si no
            // se espera una llamada async antes de responder).
            if (pedido.cliente_email) {
              try {
                const direccionCompleta = pedido.direccion_envio
                  ? `${pedido.direccion_envio}, ${pedido.ciudad_envio || ''} ${pedido.provincia_envio || ''}`.trim()
                  : null
                const { html, subject } = generarEmailPedido({
                  numero: pedido.numero,
                  cliente_nombre: pedido.cliente_nombre,
                  items: pedido.items as any[],
                  subtotal: pedido.subtotal,
                  descuento: pedido.descuento,
                  costo_envio: pedido.costo_envio,
                  total: pedido.total,
                  direccion_envio: direccionCompleta,
                })
                await enviarEmailCliente({ to: pedido.cliente_email, subject, html })
              } catch (e) {
                console.error('Error email pedido:', e)
              }
            }
          }
        }
      }
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}