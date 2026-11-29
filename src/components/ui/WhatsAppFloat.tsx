'use client'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { MessageCircle, X } from 'lucide-react'

export default function WhatsAppFloat() {
  const [abierto, setAbierto] = useState(false)
  const pathname = usePathname() || ''
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER || '5491136205098'

  // En la ficha de producto hay una barra fija de compra abajo en móvil:
  // subimos el botón para que no la tape.
  const esFichaProducto = /^\/tienda\/(?!carrito|gracias)[^/]+$/.test(pathname)
  const posicion = esFichaProducto ? 'bottom-24 md:bottom-6' : 'bottom-5 md:bottom-6'

  return (
    <div className={`fixed right-5 md:right-6 z-40 flex flex-col items-end gap-3 ${posicion}`}>
      {abierto && (
        <div id="wa-panel" role="dialog" aria-label="Contacto por WhatsApp" className="bg-negro2 border border-dorado/20 shadow-2xl w-72 max-w-[calc(100vw-2.5rem)] p-5 animate-fade-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 border border-dorado/30 flex items-center justify-center">
                <MessageCircle size={14} className="text-dorado" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium">Aurelio Martínez</p>
                <p className="text-marfil/50 text-xs">Respondemos a la brevedad</p>
              </div>
            </div>
            <button onClick={() => setAbierto(false)} aria-label="Cerrar" className="p-2 -mr-2 text-marfil/50 hover:text-marfil transition-colors">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="bg-negro3 p-3 mb-4 text-sm text-marfil/70 leading-relaxed">
            ¡Hola! ¿Querés saber más sobre nuestros diseños o agendar una cita?
          </div>
          <div className="flex flex-col gap-2">
            <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hola! Me gustaría saber más sobre sus diseños.')}`}
              target="_blank" rel="noopener noreferrer"
              className="btn-gold-fill text-xs py-2.5 justify-center flex">
              Consultar por WhatsApp
            </a>
            <a href="/citas" className="btn-ghost text-xs py-2.5 justify-center flex">
              Agendar una cita
            </a>
          </div>
        </div>
      )}
      <button
        onClick={() => setAbierto(!abierto)}
        className="w-14 h-14 bg-negro2 border border-dorado/50 hover:border-dorado hover:bg-negro3 transition-colors flex items-center justify-center shadow-lg shadow-black/50"
        aria-label={abierto ? 'Cerrar contacto por WhatsApp' : 'Contactar por WhatsApp'}
        aria-expanded={abierto}
        aria-controls="wa-panel"
      >
        {abierto
          ? <X size={22} className="text-dorado" aria-hidden="true" />
          : <svg viewBox="0 0 24 24" className="w-6 h-6" fill="#25D366" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.44 9.44zm8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.7l6.1-1.6a11.33 11.33 0 0 0 5.37 1.37h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.33-8.04z"/></svg>
        }
      </button>
    </div>
  )
}
