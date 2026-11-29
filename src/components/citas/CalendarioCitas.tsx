'use client'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Clock, Loader2, MessageCircle } from 'lucide-react'
import { formatHora, formatFecha, waLink } from '@/lib/utils'

interface Props {
  onSeleccionar: (fecha: string, hora: string) => void
}

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

// Si al mes actual le quedan menos de 3 días hábiles (lunes a sábado),
// el calendario abre directamente en el mes siguiente.
function mesInicial(hoy: Date) {
  const ultimo = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate()
  let habiles = 0
  for (let d = hoy.getDate(); d <= ultimo; d++) {
    if (new Date(hoy.getFullYear(), hoy.getMonth(), d).getDay() !== 0) habiles++
  }
  if (habiles >= 3) return { mes: hoy.getMonth(), anio: hoy.getFullYear() }
  const sig = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1)
  return { mes: sig.getMonth(), anio: sig.getFullYear() }
}

export default function CalendarioCitas({ onSeleccionar }: Props) {
  const hoy = new Date()
  const [inicial] = useState(() => mesInicial(new Date()))
  const [mes, setMes] = useState(inicial.mes)
  const [anio, setAnio] = useState(inicial.anio)
  const esMesActual = mes === hoy.getMonth() && anio === hoy.getFullYear()
  const esHoy = (dia: number) => esMesActual && dia === hoy.getDate()
  const [fechaSel, setFechaSel] = useState<string | null>(null)
  const [horaSel, setHoraSel] = useState<string | null>(null)
  const [horarios, setHorarios] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [diasBloqueados, setDiasBloqueados] = useState<Set<string>>(new Set())

  const primerDia = new Date(anio, mes, 1).getDay()
  const diasEnMes = new Date(anio, mes + 1, 0).getDate()

  function dateStr(dia: number) {
    return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  }

  function esDisponible(dia: number) {
    const d = new Date(anio, mes, dia)
    const dow = d.getDay()
    if (dow === 0) return false // domingo
    if (d < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) return false
    if (diasBloqueados.has(dateStr(dia))) return false // bloqueado desde el admin
    return true
  }

  // Días bloqueados por completo desde el admin (se cargan una vez y se usan para
  // marcar el día como no disponible directamente en el calendario)
  useEffect(() => {
    fetch('/api/dias-bloqueados')
      .then((r) => r.json())
      .then((d) => setDiasBloqueados(new Set<string>(d.fechas || [])))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!fechaSel) return
    setLoading(true)
    setHoraSel(null)
    fetch(`/api/disponibilidad?fecha=${fechaSel}`)
      .then((r) => r.json())
      .then((d) => setHorarios(d.disponibles || []))
      .finally(() => setLoading(false))
  }, [fechaSel])

  function prevMes() {
    if (esMesActual) return
    if (mes === 0) { setMes(11); setAnio(a => a - 1) } else setMes(m => m - 1)
    setFechaSel(null); setHoraSel(null)
  }
  function nextMes() {
    if (mes === 11) { setMes(0); setAnio(a => a + 1) } else setMes(m => m + 1)
    setFechaSel(null); setHoraSel(null)
  }

  return (
    <div className="space-y-8">
      {/* Calendario */}
      <div className="card-dark">
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMes} disabled={esMesActual} aria-label="Mes anterior" className="text-marfil/70 hover:text-dorado transition-colors p-2.5 -ml-2.5 disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:text-marfil/70">
            <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <h2 className="font-cormorant text-xl tracking-wider" aria-live="polite">
            {MESES[mes]} {anio}
          </h2>
          <button onClick={nextMes} aria-label="Mes siguiente" className="text-marfil/70 hover:text-dorado transition-colors p-2.5 -mr-2.5">
            <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DIAS.map((d) => (
            <div key={d} aria-hidden="true" className="text-center text-xs text-marfil/50 tracking-wider py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: primerDia }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: diasEnMes }).map((_, i) => {
            const dia = i + 1
            const ds = dateStr(dia)
            const disp = esDisponible(dia)
            const sel = fechaSel === ds
            return (
              <button
                key={dia}
                disabled={!disp}
                onClick={() => { setFechaSel(ds); setHoraSel(null) }}
                aria-label={`${formatFecha(ds)}${esHoy(dia) ? ', hoy' : ''}${disp ? '' : ', no disponible'}`}
                aria-pressed={sel}
                className={`relative aspect-square flex items-center justify-center text-sm transition-all ${sel ? 'bg-dorado text-negro font-medium' : disp ? 'text-marfil border border-marfil/10 hover:bg-dorado/15 hover:text-dorado hover:border-dorado/40' : 'text-marfil/25 cursor-not-allowed'} ${esHoy(dia) && !sel ? 'after:absolute after:bottom-1 after:w-1 after:h-1 after:bg-dorado after:rounded-full' : ''}`}
              >
                {dia}
              </button>
            )
          })}
        </div>
      </div>

      {/* Horarios */}
      {fechaSel && (
        <div className="card-dark">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-dorado flex-shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <h3 className="text-xs tracking-widest uppercase text-marfil/60">Horarios · <span className="normal-case tracking-normal text-marfil capitalize">{formatFecha(fechaSel)}</span></h3>
          </div>
          <p className="text-marfil/50 text-xs mb-5">Las citas se agendan con un mínimo de 4 horas de antelación.</p>
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 size={20} className="text-dorado animate-spin" aria-label="Cargando horarios" />
            </div>
          ) : horarios.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-marfil/40 text-sm mb-5">
                No hay turnos disponibles este día.<br />
                <span className="text-dorado text-xs">Por favor elegí otra fecha.</span>
              </p>
              <a
                href={waLink(`Hola! Quería consultar disponibilidad para el día ${formatFecha(fechaSel)}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost inline-flex items-center gap-2 px-6 py-2.5 text-xs"
              >
                <MessageCircle size={14} strokeWidth={1.5} /> Consultar disponibilidad por WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {horarios.map((h) => (
                <button
                  key={h}
                  onClick={() => setHoraSel(h)}
                  aria-pressed={horaSel === h}
                  className={`min-h-[44px] py-2.5 text-sm border transition-all ${horaSel === h ? 'border-dorado bg-dorado/10 text-dorado' : 'border-marfil/15 text-marfil/80 hover:border-dorado/40 hover:text-dorado'}`}
                >
                  {formatHora(h)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CTA */}
      {fechaSel && horaSel && (
        <button
          onClick={() => onSeleccionar(fechaSel, horaSel)}
          className="btn-gold-fill w-full justify-center py-4 text-center"
        >
          Continuar · {formatFecha(fechaSel)}, {formatHora(horaSel)}
        </button>
      )}
    </div>
  )
}
