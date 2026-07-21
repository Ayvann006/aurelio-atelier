import { formatPrecio } from './utils'

// Envía un email a la clienta usando Resend. No hace nada si no está
// configurado RESEND_API_KEY (no rompe el flujo si falta la env var).
export async function enviarEmailCliente({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!process.env.RESEND_API_KEY) return false
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'hola@aureliomartinez.com',
        to,
        subject,
        html,
      }),
    })
    return res.ok
  } catch (e) {
    console.error('Error email:', e)
    return false
  }
}

export function generarEmailPedido(pedido: {
  numero: string
  cliente_nombre: string
  items: { nombre: string; precio: number; cantidad: number; variante?: string }[]
  subtotal: number
  descuento?: number
  costo_envio?: number
  total: number
  direccion_envio?: string | null
}) {
  const filasItems = pedido.items.map((i) => `
        <tr>
          <td style="padding:8px 0;color:#F5F0E8;font-size:14px;border-bottom:0.5px solid rgba(245,240,232,0.06)">${i.nombre}${i.variante ? ` <span style="color:rgba(245,240,232,0.4)">(${i.variante})</span>` : ''} × ${i.cantidad}</td>
          <td style="padding:8px 0;color:#F5F0E8;font-size:14px;text-align:right;border-bottom:0.5px solid rgba(245,240,232,0.06)">${formatPrecio(i.precio * i.cantidad)}</td>
        </tr>`).join('')

  const filasTotales = [
    ['Subtotal', formatPrecio(pedido.subtotal)],
    ...(pedido.descuento ? [['Descuento', `-${formatPrecio(pedido.descuento)}`]] : []),
    ...(pedido.costo_envio ? [['Envío', formatPrecio(pedido.costo_envio)]] : []),
  ].map(([label, val]) => `
        <tr>
          <td style="padding:6px 0;color:rgba(245,240,232,0.5);font-size:13px">${label}</td>
          <td style="padding:6px 0;color:rgba(245,240,232,0.5);font-size:13px;text-align:right">${val}</td>
        </tr>`).join('')

  return {
    subject: `Compra confirmada #${pedido.numero} — Aurelio Martínez Atelier`,
    html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#090909;font-family:'Georgia',serif">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px">
    <div style="text-align:center;margin-bottom:40px;border-bottom:0.5px solid rgba(201,169,110,0.3);padding-bottom:30px">
      <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:300;color:#F5F0E8;letter-spacing:6px;margin:0;text-transform:uppercase">Aurelio Martínez</h1>
      <p style="color:rgba(201,169,110,0.7);font-size:11px;letter-spacing:4px;margin:8px 0 0;text-transform:uppercase">Atelier de Alta Costura</p>
    </div>

    <h2 style="font-family:Georgia,serif;font-size:22px;font-style:italic;font-weight:300;color:#F5F0E8;margin:0 0 8px">¡Gracias por tu compra!</h2>
    <p style="color:rgba(245,240,232,0.5);font-size:14px;margin:0 0 30px">Hola ${pedido.cliente_nombre}, confirmamos tu pedido #${pedido.numero}.</p>

    <div style="background:#111;border:0.5px solid rgba(201,169,110,0.2);padding:24px;margin-bottom:16px">
      <table style="width:100%;border-collapse:collapse">${filasItems}</table>
    </div>

    <div style="background:#111;border:0.5px solid rgba(201,169,110,0.2);padding:24px;margin-bottom:24px">
      <table style="width:100%;border-collapse:collapse">
        ${filasTotales}
        <tr>
          <td style="padding:10px 0 0;color:#C9A96E;font-size:15px;letter-spacing:1px;text-transform:uppercase;border-top:0.5px solid rgba(245,240,232,0.1)">Total</td>
          <td style="padding:10px 0 0;color:#C9A96E;font-size:16px;font-weight:bold;text-align:right;border-top:0.5px solid rgba(245,240,232,0.1)">${formatPrecio(pedido.total)}</td>
        </tr>
      </table>
    </div>

    ${pedido.direccion_envio ? `
    <div style="margin-bottom:24px">
      <p style="color:rgba(201,169,110,0.7);font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:0 0 6px">Envío a</p>
      <p style="color:#F5F0E8;font-size:14px;margin:0">${pedido.direccion_envio}</p>
    </div>` : ''}

    <div style="border-top:0.5px solid rgba(201,169,110,0.15);padding-top:24px;text-align:center">
      <p style="color:rgba(245,240,232,0.25);font-size:12px;margin:0">Ante cualquier consulta escribinos por WhatsApp al +54 9 11 3620-5098</p>
      <p style="color:rgba(245,240,232,0.15);font-size:11px;margin:8px 0 0">© 2025 Aurelio Martínez Atelier · Palermo Hollywood, CABA</p>
    </div>
  </div>
</body>
</html>`,
  }
}

export function generarLinkGoogleCalendar(cita: {
  fecha: string
  hora: string
  tipo_cita: string
  tipo_evento: string
  cliente_nombre: string
}) {
  const fecha = cita.fecha.replace(/-/g, '')
  const hora = cita.hora.replace(':', '') + '00'
  const horaFin = String(parseInt(hora.substring(0, 2)) + 1).padStart(2, '0') + hora.substring(2)
  
  const inicio = `${fecha}T${hora}`
  const fin = `${fecha}T${horaFin}`
  
  const titulo = `Cita Aurelio Martínez — ${cita.tipo_cita.replace('-', ' ')}`
  const descripcion = `Tipo de evento: ${cita.tipo_evento}\nAtelier: El Salvador 5930, Palermo Hollywood, CABA\nTel: +54 9 11 3620-5098`
  const lugar = 'El Salvador 5930, Palermo Hollywood, CABA'

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: titulo,
    dates: `${inicio}/${fin}`,
    details: descripcion,
    location: lugar,
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function generarLinkAppleCalendar(cita: {
  fecha: string
  hora: string
  tipo_cita: string
  tipo_evento: string
}) {
  const fecha = cita.fecha.replace(/-/g, '')
  const hora = cita.hora.replace(':', '') + '00'
  const horaFin = String(parseInt(hora.substring(0, 2)) + 1).padStart(2, '0') + hora.substring(2)
  
  // ICS format para Apple Calendar
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `DTSTART:${fecha}T${hora}`,
    `DTEND:${fecha}T${horaFin}`,
    `SUMMARY:Cita Aurelio Martínez — ${cita.tipo_cita.replace('-', ' ')}`,
    `DESCRIPTION:Tipo de evento: ${cita.tipo_evento}`,
    `LOCATION:El Salvador 5930\\, Palermo Hollywood\\, CABA`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\n')

  const blob = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`
  return blob
}

export function generarMensajeWA(cita: {
  cliente_nombre: string
  fecha: string
  hora: string
  tipo_cita: string
  tipo_evento: string
  id: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const linkCita = `${appUrl}/mi-cita/${cita.id}`
  const gcal = generarLinkGoogleCalendar(cita)

  return `🌹 *Aurelio Martínez Atelier*

Hola *${cita.cliente_nombre}*! Tu cita fue confirmada.

📅 *Fecha:* ${cita.fecha}
🕐 *Hora:* ${cita.hora} hs
✂️ *Tipo:* ${cita.tipo_cita.replace(/-/g, ' ')}
👗 *Evento:* ${cita.tipo_evento}

📍 *Dónde:* El Salvador 5930, Palermo Hollywood, CABA

🗓️ Agendalo en Google Calendar:
${gcal}

Ver detalles de tu cita:
${linkCita}

Ante cualquier consulta escribinos. ¡Nos vemos pronto! 💛`
}

export function generarEmailCita(cita: {
  cliente_nombre: string
  fecha: string
  hora: string
  tipo_cita: string
  tipo_evento: string
  id: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const linkCita = `${appUrl}/mi-cita/${cita.id}`
  const gcal = generarLinkGoogleCalendar(cita)

  return {
    subject: `Cita confirmada — Aurelio Martínez Atelier`,
    html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#090909;font-family:'Georgia',serif">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px">
    <!-- Logo -->
    <div style="text-align:center;margin-bottom:40px;border-bottom:0.5px solid rgba(201,169,110,0.3);padding-bottom:30px">
      <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:300;color:#F5F0E8;letter-spacing:6px;margin:0;text-transform:uppercase">Aurelio Martínez</h1>
      <p style="color:rgba(201,169,110,0.7);font-size:11px;letter-spacing:4px;margin:8px 0 0;text-transform:uppercase">Atelier de Alta Costura</p>
    </div>
    
    <!-- Saludo -->
    <h2 style="font-family:Georgia,serif;font-size:22px;font-style:italic;font-weight:300;color:#F5F0E8;margin:0 0 8px">Tu cita está confirmada</h2>
    <p style="color:rgba(245,240,232,0.5);font-size:14px;margin:0 0 30px">Hola ${cita.cliente_nombre}, te esperamos en el atelier.</p>
    
    <!-- Detalles -->
    <div style="background:#111;border:0.5px solid rgba(201,169,110,0.2);padding:24px;margin-bottom:24px">
      <table style="width:100%;border-collapse:collapse">
        ${[
          ['📅 Fecha', cita.fecha],
          ['🕐 Hora', `${cita.hora} hs`],
          ['✂️ Tipo de cita', cita.tipo_cita.replace(/-/g, ' ')],
          ['👗 Evento', cita.tipo_evento],
          ['📍 Dirección', 'El Salvador 5930, Palermo Hollywood, CABA'],
        ].map(([label, val]) => `
        <tr>
          <td style="padding:8px 0;color:rgba(201,169,110,0.7);font-size:12px;letter-spacing:1px;text-transform:uppercase;width:40%;border-bottom:0.5px solid rgba(245,240,232,0.06)">${label}</td>
          <td style="padding:8px 0;color:#F5F0E8;font-size:14px;border-bottom:0.5px solid rgba(245,240,232,0.06)">${val}</td>
        </tr>`).join('')}
      </table>
    </div>

    <!-- Botones calendario -->
    <div style="text-align:center;margin-bottom:24px">
      <p style="color:rgba(245,240,232,0.4);font-size:12px;margin:0 0 12px;letter-spacing:1px;text-transform:uppercase">Agendá tu cita en tu calendario</p>
      <a href="${gcal}" style="display:inline-block;margin:0 6px;background:transparent;border:0.5px solid rgba(201,169,110,0.4);color:#C9A96E;padding:10px 20px;text-decoration:none;font-size:11px;letter-spacing:2px;text-transform:uppercase">Google Calendar</a>
      <a href="${linkCita}" style="display:inline-block;margin:0 6px;background:rgba(201,169,110,0.1);border:0.5px solid rgba(201,169,110,0.4);color:#C9A96E;padding:10px 20px;text-decoration:none;font-size:11px;letter-spacing:2px;text-transform:uppercase">Ver mi cita</a>
    </div>

    <!-- Footer -->
    <div style="border-top:0.5px solid rgba(201,169,110,0.15);padding-top:24px;text-align:center">
      <p style="color:rgba(245,240,232,0.25);font-size:12px;margin:0">Ante cualquier consulta escribinos por WhatsApp al +54 9 11 3620-5098</p>
      <p style="color:rgba(245,240,232,0.15);font-size:11px;margin:8px 0 0">© 2025 Aurelio Martínez Atelier · Palermo Hollywood, CABA</p>
    </div>
  </div>
</body>
</html>`,
  }
}

export function generarEmailRecordatorio(cita: {
  cliente_nombre: string
  fecha: string
  hora: string
  tipo_cita: string
  tipo_evento: string
  id: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const linkCita = `${appUrl}/mi-cita/${cita.id}`

  return {
    subject: `Recordatorio: tu cita es mañana — Aurelio Martínez Atelier`,
    html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#090909;font-family:'Georgia',serif">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px">
    <div style="text-align:center;margin-bottom:40px;border-bottom:0.5px solid rgba(201,169,110,0.3);padding-bottom:30px">
      <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:300;color:#F5F0E8;letter-spacing:6px;margin:0;text-transform:uppercase">Aurelio Martínez</h1>
      <p style="color:rgba(201,169,110,0.7);font-size:11px;letter-spacing:4px;margin:8px 0 0;text-transform:uppercase">Atelier de Alta Costura</p>
    </div>

    <h2 style="font-family:Georgia,serif;font-size:22px;font-style:italic;font-weight:300;color:#F5F0E8;margin:0 0 8px">Te esperamos mañana</h2>
    <p style="color:rgba(245,240,232,0.5);font-size:14px;margin:0 0 30px">Hola ${cita.cliente_nombre}, este es un recordatorio de tu cita.</p>

    <div style="background:#111;border:0.5px solid rgba(201,169,110,0.2);padding:24px;margin-bottom:24px">
      <table style="width:100%;border-collapse:collapse">
        ${[
          ['📅 Fecha', cita.fecha],
          ['🕐 Hora', `${cita.hora} hs`],
          ['✂️ Tipo de cita', cita.tipo_cita.replace(/-/g, ' ')],
          ['👗 Evento', cita.tipo_evento],
          ['📍 Dirección', 'El Salvador 5930, Palermo Hollywood, CABA'],
        ].map(([label, val]) => `
        <tr>
          <td style="padding:8px 0;color:rgba(201,169,110,0.7);font-size:12px;letter-spacing:1px;text-transform:uppercase;width:40%;border-bottom:0.5px solid rgba(245,240,232,0.06)">${label}</td>
          <td style="padding:8px 0;color:#F5F0E8;font-size:14px;border-bottom:0.5px solid rgba(245,240,232,0.06)">${val}</td>
        </tr>`).join('')}
      </table>
    </div>

    <div style="text-align:center;margin-bottom:24px">
      <a href="${linkCita}" style="display:inline-block;margin:0 6px;background:rgba(201,169,110,0.1);border:0.5px solid rgba(201,169,110,0.4);color:#C9A96E;padding:10px 20px;text-decoration:none;font-size:11px;letter-spacing:2px;text-transform:uppercase">Ver mi cita</a>
    </div>

    <div style="border-top:0.5px solid rgba(201,169,110,0.15);padding-top:24px;text-align:center">
      <p style="color:rgba(245,240,232,0.25);font-size:12px;margin:0">¿No podés venir? Avisanos por WhatsApp al +54 9 11 3620-5098 con anticipación.</p>
      <p style="color:rgba(245,240,232,0.15);font-size:11px;margin:8px 0 0">© 2025 Aurelio Martínez Atelier · Palermo Hollywood, CABA</p>
    </div>
  </div>
</body>
</html>`,
  }
}

// Envío genérico de un mensaje de texto al atelier por Telegram.
// Requiere TELEGRAM_BOT_TOKEN (token del bot creado con @BotFather) y
// TELEGRAM_CHAT_ID (tu chat_id personal, obtenido una vez via /getUpdates).
// Si no están configurados, no hace nada (no rompe ningún flujo).
export async function enviarTelegram(mensaje: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  // TELEGRAM_CHAT_ID admite uno o varios chat_id separados por coma, ej:
  // "1367024466,987654321" para mandarle el mismo aviso a varias cuentas.
  const chatIds = (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
  if (!token || chatIds.length === 0) return

  await Promise.all(chatIds.map(async (chatId) => {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: mensaje }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) {
        console.error(`Telegram respondio con error para chat_id ${chatId}:`, res.status, await res.text().catch(() => ''))
      }
    } catch (e) {
      console.error(`Error enviando notificacion Telegram a chat_id ${chatId} (revisa TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID):`, e)
    }
  }))
}

// Notificación al atelier cuando se agenda una cita.
export async function enviarNotificacionPushCita(cita: {
  cliente_nombre: string
  cliente_telefono: string
  fecha: string
  hora: string
  tipo_evento: string
  tipo_cita: string
  notas?: string
}) {
  const mensaje = [
    '🌹 Nueva cita agendada',
    '',
    `Cliente: ${cita.cliente_nombre}`,
    `Fecha: ${cita.fecha} a las ${cita.hora} hs`,
    `Evento: ${cita.tipo_evento} · Cita: ${cita.tipo_cita.replace(/-/g, ' ')}`,
    `Tel: ${cita.cliente_telefono}`,
    cita.notas ? `Notas: ${cita.notas}` : null,
  ].filter(Boolean).join('\n')

  await enviarTelegram(mensaje)
}

// Notificación al atelier cuando se confirma el pago de una seña de cita.
export async function enviarNotificacionSenaPagada(cita: {
  cliente_nombre: string
  cliente_telefono: string
  fecha: string
  hora: string
}) {
  const mensaje = [
    '💰 Seña de cita pagada',
    '',
    `Cliente: ${cita.cliente_nombre}`,
    `Cita: ${cita.fecha} a las ${cita.hora?.substring(0, 5)} hs`,
    `Tel: ${cita.cliente_telefono}`,
  ].join('\n')

  await enviarTelegram(mensaje)
}

// Notificación al atelier cuando se confirma el pago de un pedido de la tienda.
export async function enviarNotificacionPedidoPagado(pedido: {
  numero: string
  cliente_nombre: string
  cliente_telefono: string
  total: number
}) {
  const mensaje = [
    '🛍️ Pedido pagado',
    '',
    `Pedido: #${pedido.numero}`,
    `Cliente: ${pedido.cliente_nombre}`,
    `Total: $${pedido.total.toLocaleString('es-AR')}`,
    `Tel: ${pedido.cliente_telefono}`,
  ].join('\n')

  await enviarTelegram(mensaje)
}
