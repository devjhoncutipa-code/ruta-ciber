import { Avance } from './piezas.jsx'
import { useEffect, useRef } from 'react'
import { Check, LibraryBig, ChevronRight } from 'lucide-react'
import { lineas } from '../data/lineas.js'
import { usar, simDe } from './almacen.js'
import { claveDe } from './contenido.js'
import { iconoLinea, cortoLinea, iconoLeccion, lineaSim } from './categorias.js'
import { simPorId } from '../sims/lista.js'

/* Dibujos de portada: un esquema propio de cada tema. */
const DIBUJO = {
  redes: <><path d="M20 62 58 24 104 52 142 18M58 24 72 80 104 52 140 82M20 62 72 80" /><g className="lleno"><circle cx="20" cy="62" r="7" /><circle cx="58" cy="24" r="9" /><circle cx="104" cy="52" r="11" /><circle cx="142" cy="18" r="6" /><circle cx="72" cy="80" r="7" /><circle cx="140" cy="82" r="8" /></g></>,
  fundamentos: <><circle cx="112" cy="50" r="46" opacity=".45" /><circle cx="112" cy="50" r="33" opacity=".7" /><circle cx="112" cy="50" r="20" /><circle className="lleno" cx="112" cy="50" r="8" /><path d="M18 50h48M26 34h26M26 66h26" /></>,
  sistemas: <><rect x="66" y="10" width="82" height="56" rx="6" opacity=".55" /><path d="M66 24h82" opacity=".55" /><rect className="tapa" x="26" y="32" width="86" height="58" rx="6" /><path d="M26 46h86M38 60l8 7-8 7M54 76h24" /></>,
  soc: <><path d="M14 86h134" /><g className="lleno"><rect x="20" y="66" width="9" height="20" rx="2" /><rect x="36" y="58" width="9" height="28" rx="2" /><rect x="52" y="70" width="9" height="16" rx="2" /><rect x="68" y="62" width="9" height="24" rx="2" /><rect x="84" y="26" width="9" height="60" rx="2" /><rect x="100" y="54" width="9" height="32" rx="2" /><rect x="116" y="68" width="9" height="18" rx="2" /><rect x="132" y="60" width="9" height="26" rx="2" /></g><circle cx="88.500" cy="26" r="16" /></>,
  herramientas: <g>{Array.from({ length: 32 }, (_, i) => <rect key={i} className={[3, 9, 10, 11, 18, 20, 21, 29].includes(i) ? 'lleno' : ''} x={18 + (i % 8) * 16.500} y={16 + Math.floor(i / 8) * 18} width="11" height="12" rx="2.500" />)}</g>,
  entrevista: <><path d="M24 16h70a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H46L32 66V54h-8a7 7 0 0 1-7-7V23a7 7 0 0 1 7-7Z" /><path d="M32 29h52M32 41h32" /><path className="lleno" d="M118 44h20a7 7 0 0 1 7 7v22a7 7 0 0 1-7 7h-6v11L120 80H84a7 7 0 0 1-7-7v-9h20a14 14 0 0 0 14-14v-6Z" /></>,
}
export const Portada = ({ l }) => <svg className="portada" viewBox="0 0 160 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DIBUJO[l]}</svg>

/* Categorías siempre a mano, arriba de la biblioteca. */
export function TiraCategorias({ actual }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const a = c.querySelector('[aria-current]')
    if (a) c.scrollLeft = a.offsetLeft - (c.clientWidth - a.offsetWidth) / 2
  }, [actual])
  return (
    <nav className="tira-cat" aria-label="Categorías"><div ref={ref}>
      <a href="#/biblioteca" aria-current={actual ? undefined : 'page'}><LibraryBig size={18} aria-hidden="true" />Todo</a>
      {lineas.map(({ id }) => { const I = iconoLinea[id]; return <a key={id} data-linea={id} href={`#/linea/${id}`} aria-current={actual === id ? 'page' : undefined}><I size={18} aria-hidden="true" />{cortoLinea[id]}</a> })}
    </div></nav>
  )
}

export function TarjetaLeccion({ l, sig }) {
  const k = claveDe(l)
  const leida = usar((e) => !!e.leidas[k])
  const q = usar((e) => e.quiz[k])
  const p = usar((e) => e.lectura[k])
  const I = iconoLeccion[k]
  return (
    <a className="t-lec" data-linea={l.linea} data-hecha={leida || undefined} href={`#/tema/${k}`}>
      <span className="loseta"><I size={22} aria-hidden="true" />{leida && <b><Check size={12} strokeWidth={4} aria-hidden="true" /></b>}</span>
      <span className="t-lec-t">
        <strong>{l.titulo}</strong>
        <span>{l.resumen}</span>
        <small>{sig ? <em>Sigue aquí</em> : leida ? 'Leída' : p ? `Leído ${p} %` : `${l.minutos} min`}{q ? ` · prueba ${q.mejor ?? q.ok}/${q.n}` : ''}</small>
      </span>
    </a>
  )
}

export function marcaDe(e, s) {
  const x = simDe(e, s.id)
  if (s.total) return Object.keys(x.hechas || {}).length ? `${Object.keys(x.hechas).length} de ${s.total}` : ''
  return x.mejor != null ? `Mejor: ${x.mejor} %` : ''
}
export function TarjetaSim({ id }) {
  const e = usar((x) => x)
  const s = simPorId[id]
  const m = marcaDe(e, s)
  return (
    <a className="t-sim" data-linea={lineaSim[id]} href={`#/practica/${id}`}>
      <span className="loseta"><s.icono size={22} aria-hidden="true" /></span>
      <strong>{s.n}</strong>
      <span className="t-sim-d">{s.d}</span>
      <small>{m || 'Empezar'}<ChevronRight size={16} aria-hidden="true" /></small>
    </a>
  )
}
/* Fila de Simular y Repaso: icono, nombre, barra, marca y flecha, siempre en las mismas columnas. */
export const Renglon = ({ icono: I, linea, href, titulo, sub, v, de, marca }) => (
  <li><a className="renglon" data-linea={linea} href={href}>
    <span className="loseta"><I size={22} aria-hidden="true" /></span>
    <span className="renglon-t"><strong>{titulo}</strong>{sub && <span>{sub}</span>}</span>
    <Avance v={v} de={de} etiqueta={titulo} />
    <span className="renglon-m" data-si={v > 0 || undefined}>{marca}</span>
    <ChevronRight size={20} aria-hidden="true" />
  </a></li>
)
export function RenglonSim({ id }) {
  const e = usar((x) => x)
  const s = simPorId[id]
  const { mejor, hechas } = e.sims[id] || {}
  return <Renglon icono={s.icono} linea={lineaSim[id]} href={`#/practica/${id}`} titulo={s.n} sub={s.d} v={s.total ? Object.keys(hechas || {}).length : mejor || 0} de={s.total || 100} marca={marcaDe(e, s) || 'Sin empezar'} />
}
/* Título y frase a la izquierda; a la derecha, las filas. En el celular, uno debajo del otro. */
export const Bloque = ({ titulo, texto, children }) => <section className="bloque"><header><h2>{titulo}</h2><p>{texto}</p></header>{children}</section>
export const Fila = ({ icono: I, titulo, sub, href, linea, fin, ...r }) => {
  const C = href ? 'a' : 'button'
  return <C className="t-fila" href={href} type={href ? undefined : 'button'} data-linea={linea} {...r}><span className="loseta"><I size={22} aria-hidden="true" /></span><span className="t-fila-t"><strong>{titulo}</strong>{sub && <span>{sub}</span>}</span>{fin ?? <ChevronRight size={18} aria-hidden="true" />}</C>
}
export const TituloSeccion = ({ t, href, a }) => <div className="titulo-fila"><h2>{t}</h2>{href && <a href={href}>{a}<ChevronRight size={16} aria-hidden="true" /></a>}</div>
