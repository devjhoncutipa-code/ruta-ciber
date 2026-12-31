import { ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { puertos } from '../data/puertos.js'
import { eventos } from '../data/eventos.js'
import { glosario } from '../data/glosario.js'
import { situaciones, capas } from '../data/osi.js'
import { usar, simDe, guardarSim, guardarMarca, obtener } from '../ui/almacen.js'
import { azarDelMomento } from '../engines/azar.js'

const SEG = 60
const META = 25
const distintos = (az, l, bueno, f, n = 3) => [...new Set(az.barajar(l).map(f))].filter((x) => x !== f(bueno)).slice(0, n)
/* Cada ronda devuelve { q, r, op }. */
export const RONDAS = {
  puertos: ['Puertos', 'Número y servicio, en ambos sentidos.', (az) => {
    const l = puertos.filter((p) => p.k)
    const p = az.elegir(l)
    /* Al preguntar por el número, evita distractores que comparten servicio o puerto. */
    if (az.probable(0.5)) return { q: `Puerto ${p.p}`, r: p.s, op: distintos(az, l.filter((x) => x.p !== p.p), p, (x) => x.s) }
    return { q: p.s, r: p.p, op: distintos(az, l.filter((x) => x.s !== p.s), p, (x) => x.p) }
  }],
  eventos: ['Eventos', 'ID de Windows y qué significan.', (az) => {
    const l = eventos.filter((p) => p.k)
    const p = az.elegir(l)
    if (az.probable(0.5)) return { q: `Evento ${p.id}`, r: p.n, op: distintos(az, l.filter((x) => x.id !== p.id), p, (x) => x.n) }
    return { q: p.n, r: String(p.id), op: distintos(az, l.filter((x) => x.n !== p.n), p, (x) => String(x.id)) }
  }],
  siglas: ['Siglas', 'Qué significa cada una.', (az) => {
    const l = glosario.filter((g) => g.x && g.k)
    const g = az.elegir(l)
    return { q: g.s, r: g.x, op: distintos(az, l.filter((x) => x.a === g.a && x.s !== g.s), g, (x) => x.x) }
  }],
  osi: ['Capas OSI', '¿En qué capa ocurre?', (az) => {
    const s = az.elegir(situaciones)
    const f = (n) => `${n}. ${capas.find((c) => c.n === n).nombre}`
    return { q: s.t, r: f(s.n), op: az.barajar([1, 2, 3, 4, 5, 6, 7].filter((n) => n !== s.n)).slice(0, 3).map(f), orden: true }
  }],
}
export function nuevaPregunta(id, az) {
  const p = RONDAS[id][2](az)
  const todas = [p.r, ...p.op]
  return { ...p, todas: p.orden ? todas.sort() : az.barajar(todas) }
}
function Juego({ id, fin }) {
  const az = useMemo(azarDelMomento, [])
  const [p, ponP] = useState(() => nuevaPregunta(id, az))
  const [e, ponE] = useState(null)
  const [ok, ponOk] = useState(0)
  const [mal, ponMal] = useState([])
  const [t, ponT] = useState(SEG)
  const hasta = useRef(Date.now() + SEG * 1000)
  const pausa = useRef(0)
  useEffect(() => {
    const i = setInterval(() => ponT(Math.max(0, Math.ceil((hasta.current - Date.now()) / 1000))), 200)
    return () => { clearInterval(i); clearTimeout(pausa.current) }
  }, [])
  useEffect(() => { if (t === 0) fin(ok, mal) }, [t])
  const elige = (x) => {
    if (e) return
    ponE(x)
    if (x === p.r) ponOk(ok + 1)
    else ponMal([...mal, p])
    pausa.current = setTimeout(() => { let n = nuevaPregunta(id, az); if (n.q === p.q) n = nuevaPregunta(id, az); ponP(n); ponE(null) }, x === p.r ? 280 : 1300)
  }
  return (
    <div className="angosta sprint">
      <div className="marcador"><span role="timer">{t} s</span><span>{ok} correctas</span></div>
      <p className="consigna grande">{p.q}</p>
      <div className="opciones">{p.todas.map((x) => <button type="button" key={x} className={`opcion${e ? (x === p.r ? ' bien' : x === e ? ' mal' : ' otra') : ''}`} onClick={() => elige(x)}>{x}</button>)}</div>
    </div>
  )
}
export default function Sprint() {
  const s = usar((e) => simDe(e, 'sprint'))
  const [id, pon] = useState(null)
  const [r, ponR] = useState(null)
  if (id && !r) return <Juego id={id} fin={(ok, mal) => { ponR({ ok, mal }); const rec = simDe(obtener(), 'sprint').rec || {}; guardarSim('sprint', { rec: { ...rec, [id]: Math.max(rec[id] || 0, ok) } }); guardarMarca('sprint', Math.min(100, (ok / META) * 100)) }} />
  if (r) {
    const m = [...new Map(r.mal.map((x) => [x.q, x])).values()]
    return <section className="resultado angosta"><p className="resultado-n"><strong>{r.ok}</strong> correctas en {SEG} segundos</p><p>Con {META} respondes por reflejo.</p>{m.length > 0 && <><h2>Lo que fallaste</h2><ul>{m.map((x) => <li key={x.q}>{x.q}: <strong>{x.r}</strong></li>)}</ul></>}<div className="botones"><button type="button" className="boton" onClick={() => ponR(null)}>Otra vez</button><button type="button" className="boton suave" onClick={() => { pon(null); ponR(null) }}>Cambiar tema</button></div></section>
  }
  return <ul className="sims">{Object.entries(RONDAS).map(([k, [n, d]]) => <li key={k}><button type="button" onClick={() => pon(k)}><span><strong>{n}</strong><span>{d}</span></span>{s.rec?.[k] != null && <b>Récord: {s.rec[k]}</b>}<ArrowRight size={18} aria-hidden="true" /></button></li>)}</ul>
}
