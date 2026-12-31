import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

/* Lo que se abre está más abajo en la misma página: hay que llevar hasta ahí. */
const baja = () => setTimeout(() => document.querySelector('.guia ~ .pestanas')?.scrollIntoView({ block: 'start' }), 80)

/* «¿Qué hace cada opción?»: eliges una, lees qué hace y la pruebas en pequeño.
   Todos los paneles comparten el mismo lugar, así el alto no cambia al tocar. */
export function Guia({ ops }) {
  const [k, pon] = useState(0)
  const [r, ponR] = useState({})
  return (
    <section className="guia" aria-label="Qué hace cada opción">
      <h2>¿Qué hace cada opción?</h2>
      <div className="guia-t" role="group" aria-label="Opciones" style={{ '--n': ops.length }}>{ops.map((o, i) => <button type="button" key={o.n} data-linea={o.linea} aria-pressed={i === k} onClick={() => pon(i)}><o.icono size={22} aria-hidden="true" /><span>{o.n}</span></button>)}</div>
      <div className="pila">{ops.map((o, i) => (
        <div key={o.n} className="guia-c" data-linea={o.linea} data-ver={i === k || undefined} inert={i !== k}>
          <div className="guia-d"><h3>{o.t}</h3><p>{o.d}</p><a className="boton" href={o.a} onClick={o.baja ? baja : undefined}>{o.ir}<ArrowRight size={18} aria-hidden="true" /></a></div>
          <div className="guia-p">
            <p><small>Pruébalo aquí</small><strong>{o.q}</strong></p>
            <div className="guia-o">{o.op.map(([t], j) => <button type="button" key={t} aria-pressed={r[i] === j} onClick={() => ponR({ ...r, [i]: j })}>{t}</button>)}</div>
            <div className="pila" role="status">{[['', 'Toca una opción y mira qué pasa.'], ...o.op].map(([t, d], j) => <p key={t} data-ver={(r[i] ?? -1) === j - 1 || undefined} aria-hidden={(r[i] ?? -1) !== j - 1}>{d}</p>)}</div>
          </div>
        </div>
      ))}</div>
    </section>
  )
}
