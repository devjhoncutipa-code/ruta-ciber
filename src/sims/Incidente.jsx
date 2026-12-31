import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { incidentes, mejorPuntaje } from '../data/casos/incidentes.js'
import { usar, simDe, guardarHecha, guardarSim } from '../ui/almacen.js'
import { Rico } from '../ui/piezas.jsx'
import { crearAzar } from '../engines/azar.js'

const CAL = ['Agrava el caso', 'Ayuda poco', 'Bien, con costo', 'La mejor decisión']
function Caso({ c, salir }) {
  const [pasos, pon] = useState([])
  const [id, ponId] = useState(c.inicio)
  const [e, ponE] = useState(null)
  const n = c.nodos[id]
  const ops = useMemo(() => n && crearAzar(c.id + id).barajar(n.op), [id])
  const pts = pasos.reduce((a, x) => a + x.o.p, 0)
  const max = mejorPuntaje(c)
  const avanza = () => {
    const l = [...pasos, { n, o: e }]
    pon(l)
    ponE(null)
    ponId(e.va)
    scrollTo(0, 0)
    if (e.va === null) {
      const m = Math.round((l.reduce((a, x) => a + x.o.p, 0) / max) * 100)
      guardarHecha('incidente', c.id)
      guardarSim('incidente', (s) => ({ notas: { ...s.notas, [c.id]: Math.max(s.notas?.[c.id] || 0, m) } }))
    }
  }
  if (!n) return (
    <section className="resultado angosta">
      <p className="resultado-n"><strong>{Math.round((pts / max) * 100)}</strong> de 100</p>
      <p>{pts === max ? 'Dirigiste el caso sin errores.' : pts / max >= 0.7 ? 'Buen manejo. Mira dónde perdiste tiempo o evidencia.' : 'El atacante tuvo ventaja en varios momentos. Revisa la línea de tiempo y repítelo.'}</p>
      <h2>Línea de tiempo</h2>
      <ol className="cronologia">{pasos.map((x, i) => <li key={i} data-p={x.o.p}><b>{x.n.hora}</b><div><strong>{x.o.t}</strong><small>{CAL[x.o.p]}</small><p>{x.o.r}</p>{x.o.p < 3 && x.n.op.some((o) => o.p === 3) && <p><strong>Mejor:</strong> {x.n.op.find((o) => o.p === 3).t}</p>}</div></li>)}</ol>
      <h2>Para recordar</h2><ul>{c.lecciones.map((l) => <li key={l}>{l}</li>)}</ul>
      <p><a href={`#/tema/${c.leccion}`}>Repasar la lección relacionada</a></p>
      <div className="botones"><button type="button" className="boton" onClick={salir}>Ver otros casos</button><button type="button" className="boton suave" onClick={() => { pon([]); ponId(c.inicio) }}>Repetir</button></div>
    </section>
  )
  return (
    <div className="angosta">
      <p className="hora">{n.hora}</p>
      <p className="escena"><Rico t={n.t} /></p>
      <fieldset className="pregunta"><legend>{n.p}</legend><div className="opciones">{ops.map((o) => <button type="button" key={o.t} disabled={!!e} className={`opcion${e ? (e === o ? (o.p >= 2 ? ' bien' : ' mal') : ' otra') : ''}`} onClick={() => ponE(o)}>{o.t}</button>)}</div></fieldset>
      {e && <><div className="consecuencia" role="status"><strong>{CAL[e.p]}.</strong> {e.r}</div><button type="button" className="boton siguiente" autoFocus onClick={avanza}>{e.va === null ? 'Ver la evaluación' : 'Continuar'}<ArrowRight size={18} aria-hidden="true" /></button></>}
    </div>
  )
}
export default function Incidente() {
  const s = usar((e) => simDe(e, 'incidente'))
  const [c, pon] = useState(null)
  if (c) return <Caso key={c.id} c={c} salir={() => pon(null)} />
  return <ul className="sims">{incidentes.map((x) => <li key={x.id}><button type="button" onClick={() => { pon(x); scrollTo(0, 0) }}><span><strong>{x.titulo}</strong><span>{x.resumen}</span><small>{x.nivel}</small></span>{s.notas?.[x.id] != null ? <b>{s.notas[x.id]} %</b> : <ArrowRight size={18} aria-hidden="true" />}</button></li>)}</ul>
}
