import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { viajes } from '../data/casos/viajes.js'
import { usar, simDe, guardarHecha } from '../ui/almacen.js'
import { Pregunta, Pestanas } from '../ui/piezas.jsx'

const CAMPOS = [['macO', 'MAC origen'], ['macD', 'MAC destino'], ['ipO', 'IP origen'], ['ipD', 'IP destino'], ['ttl', 'TTL'], ['extra', 'Contenido']]
export default function Viaje() {
  const h = usar((e) => simDe(e, 'viaje').hechas) || {}
  const [id, ponId] = useState(viajes[0].id)
  const [i, pon] = useState(0)
  const [lista, ponL] = useState({})
  const v = viajes.find((x) => x.id === id)
  const p = v.pasos[i]
  const antes = v.pasos.slice(0, i).reverse().find((x) => x.cab)?.cab
  const libre = !p.q || lista[id + i]
  const fin = i === v.pasos.length - 1
  const elige = (x) => { ponId(x); pon(0) }
  return (
    <div className="angosta">
      <Pestanas etiqueta="Recorrido" valor={id} cambia={elige} ops={viajes.map((x) => [x.id, `${h[x.id] ? '✓ ' : ''}${x.titulo}`])} />
      <p className="tenue">{v.d}</p>
      <ol className="trayecto" style={{ '--n': v.nodos.length }} aria-label={`El paquete está en ${v.nodos[p.en]}`}>{v.nodos.map((n, k) => <li key={k} data-aqui={k === p.en || undefined}><i /><span>{n}</span></li>)}</ol>
      <div className="parrafo-paso"><h2>{i + 1}. {p.t}</h2><p>{p.d}</p></div>
      {p.cab && <dl className="datos cabeceras">{CAMPOS.map(([k, n]) => <div key={k} data-cambio={antes && antes[k] !== p.cab[k] ? '' : undefined}><dt>{n}</dt><dd>{p.cab[k]}{antes && antes[k] !== p.cab[k] && <small> cambió</small>}</dd></div>)}</dl>}
      {p.q && <Pregunta key={id + i} p={p.q} alResponder={() => ponL({ ...lista, [id + i]: 1 })} />}
      <div className="botones"><button type="button" className="boton suave" disabled={!i} onClick={() => pon(i - 1)}>Anterior</button>
        {fin ? <button type="button" className="boton" disabled={!libre} onClick={() => { guardarHecha('viaje', id); const k = viajes.indexOf(v) + 1; elige((viajes[k] || viajes[0]).id) }}>Terminar</button> : <button type="button" className="boton" disabled={!libre} onClick={() => pon(i + 1)}>Avanzar<ArrowRight size={18} aria-hidden="true" /></button>}</div>
    </div>
  )
}
