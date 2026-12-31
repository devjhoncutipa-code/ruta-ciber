import { useEffect, useMemo, useState } from 'react'
import { motion, useMotionValue, useTransform } from 'motion/react'
import { ArrowRight, Check, CalendarCheck, Layers, ListChecks, Timer, ClipboardCheck } from 'lucide-react'
import { mazos, cartaPorId } from '../data/tarjetas.js'
import { usar, obtener, vencidas, calificarCarta, subir, ESPERAS, dia } from '../ui/almacen.js'
import { lineas } from '../data/lineas.js'
import { iconoMazo, iconoLinea, lineaMazo } from '../ui/categorias.js'
import { Guia } from '../ui/guia.jsx'
import { Bloque, Renglon, RenglonSim } from '../ui/biblioteca.jsx'
import { ir } from '../ui/ruta.js'
import { Pagina, Avance } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'
import { Reinicio, limpiar } from '../ui/reinicio.jsx'

const NUEVAS = 10
const cartasDe = (id) => (id === 'hoy' ? Object.values(cartaPorId) : mazos.find((m) => m.id === id).cartas.map((c) => cartaPorId[c.id]))
function armar(mazo) {
  const e = obtener()
  const v = new Set(vencidas(e))
  const todas = cartasDe(mazo)
  const due = todas.filter((c) => v.has(c.id))
  /* En «hoy» se turnan los mazos para no aprender diez puertos seguidos. */
  const frescas = mazo === 'hoy' ? mazos.flatMap((m) => m.cartas.filter((c) => !e.cartas[c.id]).slice(0, 2).map((c) => cartaPorId[c.id])).slice(0, NUEVAS) : todas.filter((c) => !e.cartas[c.id]).slice(0, NUEVAS)
  return barajar([...due, ...frescas]).slice(0, 40)
}

/* Se puede calificar deslizando: derecha, la sabía; izquierda, no. */
function Carta({ c, ver, muestra, califica }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-7, 7])
  const si = useTransform(x, [30, 110], [0, 1])
  const no = useTransform(x, [-110, -30], [1, 0])
  return (
    <motion.div className="carta" style={{ x, rotate }} drag={ver ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.8} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 110) califica(i.offset.x > 0 ? 2 : 0) }} onTap={() => { if (!ver) muestra() }} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}>
      <motion.span className="sello si" style={{ opacity: si }} aria-hidden="true">La sabía</motion.span>
      <motion.span className="sello no" style={{ opacity: no }} aria-hidden="true">No la sabía</motion.span>
      <p className="carta-f">{c.f}</p>
      {c.sub && <p className="tenue">{c.sub}</p>}
      {ver && <div className="carta-r"><p><strong>{c.r}</strong></p>{c.nota && <p>{c.nota}</p>}{c.leccion && <a href={`#/tema/${c.leccion}`} draggable={false}>Ver la lección</a>}</div>}
    </motion.div>
  )
}

function Sesion({ mazo, salir }) {
  const [cola, ponCola] = useState(() => armar(mazo))
  const [total] = useState(cola.length)
  const [ver, ponVer] = useState(false)
  const [mal, ponMal] = useState(0)
  const c = cola[0]
  const califica = (n) => {
    calificarCarta(c.id, n)
    if (!n) ponMal(mal + 1)
    ponCola(n ? cola.slice(1) : [...cola.slice(1), c])
    ponVer(false)
  }
  useEffect(() => {
    const t = (e) => {
      if (!c || e.target.closest('button, a, input')) return
      if (!ver && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); ponVer(true) }
      else if (ver && '123'.includes(e.key)) califica(+e.key - 1)
    }
    addEventListener('keydown', t)
    return () => removeEventListener('keydown', t)
  })
  if (!c) return (
    <section className="resultado">
      <p className="resultado-n">{total ? <><strong>{total}</strong> {total === 1 ? 'tarjeta repasada' : 'tarjetas repasadas'}</> : 'Estás al día'}</p>
      <p>{total ? (mal ? `Fallaste ${mal}. Volverán mañana para fijarlas.` : 'Sin fallos. Volverán más adelante, cuando empieces a olvidarlas.') : 'No hay tarjetas pendientes ni nuevas en este mazo.'}</p>
      <button type="button" className="boton" onClick={salir}>Volver a los mazos</button>
    </section>
  )
  const caja = usarCaja(c.id)
  return (
    <div className="sesion">
      <div className="serie-cab"><Avance v={total - new Set(cola.map((x) => x.id)).size} de={total} /><span>{cola.length} por repasar</span></div>
      <Carta key={`${c.id}-${cola.length}-${mal}`} c={c} ver={ver} muestra={() => ponVer(true)} califica={califica} />
      <div className="sesion-pie">
        {ver ? (
          <div className="notas">
            <button type="button" onClick={() => califica(0)}>No la sabía<small>otra vez</small></button>
            <button type="button" onClick={() => califica(1)}>Dudé<small>{dias(ESPERAS[Math.max(1, caja)])}</small></button>
            <button type="button" onClick={() => califica(2)}>La sabía<small>{dias(ESPERAS[subir(caja)])}</small></button>
          </div>
        ) : <button type="button" className="boton grande" onClick={() => ponVer(true)}>Mostrar respuesta</button>}
        <p className="tenue pista-d">{ver ? 'También puedes deslizar la tarjeta.' : 'Piensa la respuesta antes de mirar.'}</p>
      </div>
    </div>
  )
}
const usarCaja = (id) => obtener().cartas[id]?.c || 0
const dias = (n) => (n === 1 ? 'en 1 día' : `en ${n} días`)

const SEMANA = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
function Semana({ dias: d }) {
  const l = [-6, -5, -4, -3, -2, -1, 0].map((n) => { const f = new Date(); f.setDate(f.getDate() + n); return [SEMANA[f.getDay()], d[dia(n)] || 0, n] })
  const n = l.filter((x) => x[1]).length
  return <div className="semana" role="img" aria-label={`Estudiaste ${n} de los últimos 7 días`}>{l.map(([t, v, k]) => <span key={k} data-si={v ? '' : undefined} data-hoy={k === 0 || undefined}><i>{v > 0 && <Check size={14} strokeWidth={3} />}</i>{t}</span>)}</div>
}

const GUIA = [
  { n: 'Hoy', icono: CalendarCheck, linea: 'redes', t: 'Lo que toca repasar hoy', d: 'Junta las tarjetas que ya estás por olvidar y algunas nuevas de todos los mazos. Es lo primero que conviene abrir cada día.', a: '#/repaso/hoy', ir: 'Empezar', q: 'Puerto 22 es SSH. ¿Lo sabías?', op: [['No la sabía', 'Vuelve a salir en esta misma sesión, hasta que la recuerdes.'], ['Dudé', 'La verás otra vez mañana, para que se fije.'], ['La sabía', 'Descansa varios días. Cada acierto alarga la espera.']] },
  { n: 'Mazos', icono: Layers, linea: 'sistemas', t: 'Tarjetas de un solo tema', d: 'Funcionan igual que las de hoy, pero tú eliges el tema: puertos, eventos de Windows, siglas, capas OSI y más.', a: '#/repaso/eventos', ir: 'Probar un mazo', q: '¿Qué significa el evento 4625?', op: [['Mostrar respuesta', 'Inicio de sesión fallido. Luego dices si la sabías y pasa a la siguiente.'], ['Ver la barra', 'La barra del mazo crece con cada tarjeta que ya dominas.']] },
  { n: 'Pruebas', icono: ListChecks, linea: 'fundamentos', t: 'Diez preguntas de una categoría', d: 'Eliges entre cuatro respuestas y ves la explicación al momento. Al final puedes practicar solo lo que fallaste.', a: '#/prueba/redes', ir: 'Hacer la de Redes', q: '¿Qué puerto usa HTTPS?', op: [['80', 'No: ese es HTTP. La correcta es 443. Así te explica cada fallo.'], ['443', '¡Correcto! Sumas un punto y se guarda tu mejor resultado.'], ['22', 'No: ese es SSH. La correcta es 443. Así te explica cada fallo.']] },
  { n: 'Sprint', icono: Timer, linea: 'entrevista', t: 'Responde rápido, contra el reloj', d: 'Tienes 60 segundos para contestar todas las que puedas. Sirve para responder puertos y eventos por reflejo.', a: '#/practica/sprint', ir: 'Ir al Sprint', q: '¡Rápido! ¿Qué servicio usa el 53?', op: [['DNS', '¡Bien! Pasa a la siguiente en un instante.'], ['DHCP', 'Era DNS. Te lo marca un segundo y sigue: el reloj no para.']] },
  { n: 'Examen', icono: ClipboardCheck, linea: 'herramientas', t: 'Un examen a tu medida', d: 'Marcas las categorías que quieras y cuántas preguntas. Al terminar ves en cuál estás fuerte y en cuál te falta.', a: '#/practica/examen', ir: 'Armar un examen', q: '¿Cuántas preguntas quieres?', op: [['10', 'Un repaso corto, para un rato libre.'], ['20', 'Lo normal para medirte en varias categorías.'], ['40', 'El más completo. Hazlo cuando ya leíste casi todo.']] },
]

export default function Repaso({ mazo }) {
  const e = usar((x) => x)
  const v = useMemo(() => new Set(vencidas(e)), [e.cartas])
  const [vuelta, ponV] = useState(0)
  const salir = () => ir('/repaso', true)
  if (mazo) {
    const m = mazos.find((x) => x.id === mazo)
    const ids = m?.cartas.map((c) => c.id)
    const limpia = m && (() => { limpiar(`${m.n}: mazo en cero`, [['cartas', ids]]); ponV(vuelta + 1) })
    return <Pagina key={mazo} titulo={m ? m.n : 'Repaso de hoy'} volver="#/repaso" volverA="Repaso" clase="taller" accion={<Reinicio reinicia={() => ponV(vuelta + 1)} limpia={limpia} hay={!!ids?.some((c) => e.cartas[c])} texto="Borrar avance" />}><Sesion key={vuelta} mazo={mazo} salir={salir} /></Pagina>
  }
  const nuevas = Object.keys(cartaPorId).filter((k) => !e.cartas[k]).length
  return (
    <Pagina titulo="Repaso" sub="Tarjetas y pruebas para que lo aprendido no se olvide." ancha clase="taller" accion={<Reinicio limpia={() => limpiar('Tarjetas en cero', [['cartas']])} hay={!!Object.keys(e.cartas).length} texto="Borrar tarjetas" />}>
      <Guia ops={GUIA} />
      <Bloque titulo="Hoy" texto="Unos minutos al día bastan. Los cuadros son tu última semana.">
        <div className="hoy">
          <p><strong>{v.size || Math.min(NUEVAS, nuevas)}</strong><span>{v.size ? `${v.size === 1 ? 'tarjeta pendiente' : 'tarjetas pendientes'}${nuevas ? ` y ${Math.min(NUEVAS, nuevas)} nuevas` : ''}` : nuevas ? 'tarjetas nuevas' : 'pendientes: estás al día'}</span></p>
          <Semana dias={e.dias} />
          <a className="boton grande" href="#/repaso/hoy">Empezar<ArrowRight size={20} aria-hidden="true" /></a>
        </div>
      </Bloque>
      <Bloque titulo="Mazos de tarjetas" texto="La barra crece con las tarjetas que ya dominas."><ul className="renglones">{mazos.map((m) => {
        const firmes = m.cartas.filter((c) => (e.cartas[c.id]?.c || 0) >= 4).length
        const vistas = m.cartas.filter((c) => e.cartas[c.id]).length
        const pend = m.cartas.filter((c) => v.has(c.id)).length
        return <Renglon key={m.id} icono={iconoMazo[m.id]} linea={lineaMazo[m.id]} href={`#/repaso/${m.id}`} titulo={m.n} sub={pend ? `${pend} ${pend === 1 ? 'pendiente' : 'pendientes'} hoy` : !vistas ? 'Sin empezar' : vistas < m.cartas.length ? `${m.cartas.length - vistas} por ver` : 'Al día'} v={firmes} de={m.cartas.length} marca={`${firmes} de ${m.cartas.length}`} />
      })}</ul></Bloque>
      <Bloque titulo="Pruebas por categoría" texto="Diez preguntas mezcladas. Se guarda tu mejor resultado."><ul className="renglones">{lineas.map((l) => {
        const q = e.quiz[l.id]
        const ok = q ? q.mejor ?? q.ok : 0
        return <Renglon key={l.id} icono={iconoLinea[l.id]} linea={l.id} href={`#/prueba/${l.id}`} titulo={l.nombre} sub="10 preguntas" v={ok} de={q?.n || 10} marca={q ? `${ok} de ${q.n}` : 'Sin hacer'} />
      })}</ul></Bloque>
      <Bloque titulo="Contra el reloj y mezclado" texto="Para comprobar que respondes sin pensarlo mucho."><ul className="renglones"><RenglonSim id="sprint" /><RenglonSim id="examen" /></ul></Bloque>
    </Pagina>
  )
}
