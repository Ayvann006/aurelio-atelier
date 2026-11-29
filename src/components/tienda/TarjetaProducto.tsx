'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ShoppingBag, Check, Eye } from 'lucide-react'
import { useCarrito } from '@/lib/store'
import { formatPrecio } from '@/lib/utils'
import { toast } from 'sonner'
import type { Producto } from '@/types'

export default function TarjetaProducto({ producto }: { producto: Producto }) {
  const [agregado, setAgregado] = useState(false)
  const [hoverImg, setHoverImg] = useState(false)
  const agregar = useCarrito((s) => s.agregar)

  function handleAgregar(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (producto.stock === 0) return
    agregar(producto)
    setAgregado(true)
    toast.success(`${producto.nombre} agregado al carrito`)
    setTimeout(() => setAgregado(false), 2000)
  }

  const img1 = producto.imagenes?.[0]
  const img2 = producto.imagenes?.[1]
  const sinStock = producto.stock === 0

  return (
    <div className="group relative">
      {/* Imagen + acciones rápidas (las acciones van FUERA del link: no se anidan botones dentro de <a>) */}
      <div
        className="relative overflow-hidden bg-negro2"
        style={{ aspectRatio: '3/4' }}
        onMouseEnter={() => setHoverImg(true)}
        onMouseLeave={() => setHoverImg(false)}
      >
        <Link href={`/tienda/${producto.slug}`} className="absolute inset-0 block" aria-label={producto.nombre} tabIndex={-1}>
          {img1 ? (
            <>
              <img
                src={img1}
                alt={producto.nombre}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ${hoverImg && img2 ? 'opacity-0 scale-105' : 'opacity-100 scale-100'}`}
              />
              {img2 && (
                <img
                  src={img2}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ${hoverImg ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
                />
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-negro3">
              <ShoppingBag size={32} className="text-marfil/20" strokeWidth={0.5} aria-hidden="true" />
            </div>
          )}

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-negro/50 via-transparent to-transparent [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {producto.destacado && (
              <span className="bg-dorado/90 text-negro text-[11px] font-medium px-2.5 py-1 tracking-wider uppercase">
                Destacado
              </span>
            )}
            {producto.stock > 0 && producto.stock <= 3 && (
              <span className="bg-negro/80 text-marfil/80 text-[11px] px-2.5 py-1 backdrop-blur-sm">
                Últimas {producto.stock} unidades
              </span>
            )}
          </div>

          {/* Sin stock overlay */}
          {sinStock && (
            <div className="absolute inset-0 bg-negro/60 flex items-center justify-center backdrop-blur-[2px]">
              <span className="text-marfil/80 text-xs tracking-[0.2em] uppercase border border-marfil/30 px-4 py-2">Agotado</span>
            </div>
          )}
        </Link>

        {/* Acciones rápidas: siempre visibles en pantallas táctiles; en desktop aparecen al pasar el mouse o con teclado */}
        {!sinStock && (
          <div className="absolute bottom-2 left-2 right-2 md:bottom-3 md:left-3 md:right-3 flex gap-2 transition-all duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:focus-within:translate-y-0">
            <button
              onClick={handleAgregar}
              aria-label={`Agregar ${producto.nombre} al carrito`}
              className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 text-xs tracking-wider transition-all backdrop-blur-sm ${
                agregado
                  ? 'bg-dorado text-negro'
                  : 'bg-negro/85 text-marfil hover:bg-dorado hover:text-negro'
              }`}
            >
              {agregado ? <Check size={13} aria-hidden="true" /> : <ShoppingBag size={13} strokeWidth={1.5} aria-hidden="true" />}
              {agregado ? 'Agregado' : 'Agregar'}
            </button>
            <Link
              href={`/tienda/${producto.slug}`}
              aria-label={`Ver detalle de ${producto.nombre}`}
              className="hidden md:flex items-center justify-center w-11 bg-negro/85 text-marfil hover:bg-marfil/10 transition-all backdrop-blur-sm"
            >
              <Eye size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Product info */}
      <Link href={`/tienda/${producto.slug}`} className="block pt-4 pb-2 px-1">
        <p className="text-dorado/70 tracking-[0.15em] uppercase mb-1 text-[11px]">{producto.categoria}</p>
        <h3 className="font-cormorant text-lg font-light leading-tight mb-1.5 group-hover:text-dorado transition-colors duration-300">
          {producto.nombre}
        </h3>
        {producto.descripcion && (
          <p className="text-marfil/50 text-xs leading-relaxed line-clamp-1 mb-2">{producto.descripcion}</p>
        )}
        <p className="text-dorado font-cormorant text-lg">{formatPrecio(producto.precio)}</p>
      </Link>
    </div>
  )
}
