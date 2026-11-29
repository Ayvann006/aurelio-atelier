'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCarrito } from '@/lib/store'
import { ShoppingBag, Menu, X } from 'lucide-react'

const LINKS: [string, string][] = [
  ['Novias', '/colecciones/novias'],
  ['Quinceañeras', '/colecciones/quinceaneras'],
  ['Gala', '/colecciones/gala'],
  ['Miss', '/colecciones/miss'],
  ['Tienda', '/tienda'],
  ['Contacto', '/#contacto'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [montado, setMontado] = useState(false)
  const cantidad = useCarrito((s) => s.cantidad())

  useEffect(() => {
    setMontado(true)
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Menú móvil: bloquear el scroll de fondo y cerrar con Escape
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-4 px-5 md:px-14 transition-all duration-300 ${scrolled ? 'py-3 md:py-4 bg-negro/95 backdrop-blur-md border-b border-dorado/15' : 'py-4 md:py-6 bg-negro/80 backdrop-blur-sm border-b border-dorado/8'}`}>
        <Link href="/" className="font-cormorant text-base sm:text-lg tracking-[0.2em] sm:tracking-[0.3em] uppercase text-marfil whitespace-nowrap">
          Aurelio Martínez
        </Link>
        <ul className="hidden md:flex items-center gap-10 list-none">
          {LINKS.map(([label, href]) => (
            <li key={label}>
              <Link href={href} className="text-marfil/55 text-xs tracking-widest uppercase hover:text-dorado transition-colors">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 md:gap-4">
          <Link
            href="/tienda/carrito"
            aria-label={montado && cantidad > 0 ? `Carrito, ${cantidad} producto${cantidad !== 1 ? 's' : ''}` : 'Carrito'}
            className="relative p-2.5 text-marfil/70 hover:text-dorado transition-colors"
          >
            <ShoppingBag size={20} strokeWidth={1.5} aria-hidden="true" />
            {montado && cantidad > 0 && (
              <span aria-hidden="true" className="absolute top-0.5 right-0.5 bg-dorado text-negro min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-medium">
                {cantidad}
              </span>
            )}
          </Link>
          <Link href="/citas" className="hidden md:inline-flex btn-gold text-xs py-2 px-5">
            Agendar Cita
          </Link>
          <button
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="menu-movil"
            className="md:hidden p-2.5 -mr-2.5 text-marfil/70 hover:text-marfil"
          >
            <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="menu-movil"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        aria-hidden={!open}
        className={`fixed inset-0 z-[60] bg-negro/[0.97] flex flex-col items-center justify-center gap-7 transition-all duration-300 ${open ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
      >
        <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="absolute top-3 right-3 p-3 text-marfil/70 hover:text-marfil">
          <X size={24} strokeWidth={1} aria-hidden="true" />
        </button>
        {LINKS.map(([label, href]) => (
          <Link key={label} href={href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}
            className="font-cormorant text-3xl italic font-light text-marfil hover:text-dorado transition-colors py-1">
            {label}
          </Link>
        ))}
        <Link href="/citas" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="btn-gold-fill mt-4">
          Agendar Cita
        </Link>
      </div>
    </>
  )
}
