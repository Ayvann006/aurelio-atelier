'use client'
import { useState } from 'react'
import Nav from '@/components/ui/Nav'
import Footer from '@/components/ui/Footer'
import CalendarioCitas from '@/components/citas/CalendarioCitas'
import FormularioCita from '@/components/citas/FormularioCita'
import ConfirmacionCita from '@/components/citas/ConfirmacionCita'
import { Check } from 'lucide-react'

export type PasoCita = 'calendario' | 'formulario' | 'confirmacion'

const PASOS: { id: PasoCita; label: string }[] = [
  { id: 'calendario', label: 'Fecha y hora' },
  { id: 'formulario', label: 'Tus datos' },
  { id: 'confirmacion', label: 'Confirmación' },
]

export interface DatosCita {
  fecha: string
  hora: string
  cliente_nombre: string
  cliente_email: string
  cliente_telefono: string
  tipo_evento: string
  tipo_cita: string
  notas: string
}

export default function CitasPage() {
  const [paso, setPaso] = useState<PasoCita>('calendario')
  const [datos, setDatos] = useState<Partial<DatosCita>>({})
  const [citaCreada, setCitaCreada] = useState<{cita:any,waLink?:string,emailEnviado?:boolean,linkCita?:string}|null>(null)

  return (
    <>
      <Nav />
      <main className="min-h-screen pt-28 md:pt-32 pb-20 px-5 md:px-14">
        <div className="max-w-3xl mx-auto">

          {/* Header */}
          <div className="text-center mb-14">
            <span className="section-label">Reserva tu lugar</span>
            <h1 className="font-cormorant text-4xl md:text-5xl italic font-light mb-4">
              Agendar una Cita
            </h1>
            <div className="gold-line mx-auto mb-4" />
            <p className="text-marfil/50 text-sm tracking-wide">
              Lunes a Viernes 11:00 a 19:00 hs<span className="hidden sm:inline"> · </span><br className="sm:hidden" />Sábados 11:00 a 16:00 hs
            </p>
            <p className="text-marfil/50 text-sm tracking-wide">
                El Salvador 5930, Palermo Hollywood, CABA
            </p>
          </div>

          {/* Progress */}
          <ol className="flex items-start justify-center mb-12" aria-label="Pasos de la reserva">
            {PASOS.map((p, i) => {
              const actual = PASOS.findIndex((x) => x.id === paso)
              const estado = i < actual ? 'hecho' : i === actual ? 'actual' : 'pendiente'
              return (
                <li key={p.id} className="flex items-start" aria-current={estado === 'actual' ? 'step' : undefined}>
                  <div className="flex flex-col items-center w-20 sm:w-24">
                    <div className={`w-8 h-8 flex items-center justify-center border text-xs transition-all ${estado === 'actual' ? 'border-dorado bg-dorado text-negro' : estado === 'hecho' ? 'border-dorado/60 text-dorado' : 'border-marfil/25 text-marfil/50'}`}>
                      {estado === 'hecho' ? <Check size={14} aria-hidden="true" /> : i + 1}
                    </div>
                    <span className={`text-xs mt-1.5 tracking-wider text-center leading-tight ${estado === 'actual' ? 'text-marfil' : 'text-marfil/50'}`}>
                      {p.label}
                      {estado === 'hecho' && <span className="sr-only"> (completado)</span>}
                    </span>
                  </div>
                  {i < PASOS.length - 1 && <div aria-hidden="true" className={`w-6 sm:w-16 h-px mt-4 ${i < actual ? 'bg-dorado/50' : 'bg-marfil/15'}`} />}
                </li>
              )
            })}
          </ol>

          {/* Steps */}
          {paso === 'calendario' && (
            <CalendarioCitas
              onSeleccionar={(fecha, hora) => {
                setDatos((d) => ({ ...d, fecha, hora }))
                setPaso('formulario')
              }}
            />
          )}
          {paso === 'formulario' && (
            <FormularioCita
              fecha={datos.fecha!}
              hora={datos.hora!}
              onVolver={() => setPaso('calendario')}
              onConfirmar={(cita, waLink, emailEnviado, linkCita) => {
                setCitaCreada({ cita, waLink, emailEnviado, linkCita })
                setPaso('confirmacion')
              }}
            />
          )}
          {paso === 'confirmacion' && citaCreada && (
            <ConfirmacionCita cita={citaCreada.cita} waClientaLink={citaCreada.waLink} emailEnviado={citaCreada.emailEnviado} linkCita={citaCreada.linkCita} />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
