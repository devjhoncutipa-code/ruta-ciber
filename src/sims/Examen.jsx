import { useState } from 'react'
import preguntas from 'virtual:preguntas'
import { lineas, lineaPorId } from '../data/lineas.js'
import { leccionPorClave } from '../ui/contenido.js'
import { guardarMarca } from '../ui/almacen.js'
import { Serie, Resultado, Pregunta, Letra, Avance } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'

export default function Examen() {
  const [l, ponL] = useState(lineas.map((x) => x.id))
  const [n, ponN] = useState(20)
  const [q, pon] = useState(null)
  const hay = preguntas.filter((p) => l.includes(p.linea))
  if (q) return <div className="angosta"><Serie key={q[0].id} preguntas={q} dibuja={(p, listo) => <Pregunta p={p} html alResponder={listo} />} alTerminar={(r) => guardarMarca('examen', (r.filter(Boolean).length / r.length) * 100)} final={(r) => {
    const por = l.map((x) => { const k = q.map((p, i) => [p, r[i]]).filter(([p]) => p.linea === x); return [x, k.filter((y) => y[1]).length, k.length] }).filter((x) => x[2])
    const rep = [...new Set(q.filter((_, i) => !r[i]).map((p) => p.leccion))]
    return <Resultado ok={r.filter(Boolean).length} n={r.length} otra={() => pon(null)}><ul className="dims">{por.map(([x, a, b]) => <li key={x}><span>{lineaPorId[x].nombre}</span><Avance v={a} de={b} linea={x} etiqueta={lineaPorId[x].nombre} /><b>{a}/{b}</b></li>)}</ul>{rep.length > 0 && <><h2>Repasa</h2><ul>{rep.map((k) => <li key={k}><a href={`#/tema/${k}`}>{leccionPorClave[k].titulo}</a></li>)}</ul></>}</Resultado>
  }} /></div>
  return (
    <div className="angosta">
      <fieldset className="grupo"><legend>Categorías</legend>{lineas.map((x) => <label key={x.id} className="radio"><input type="checkbox" checked={l.includes(x.id)} onChange={() => ponL(l.includes(x.id) ? l.filter((y) => y !== x.id) : [...l, x.id])} /><span className="con-letra"><Letra l={x.id} chica />{x.nombre}</span></label>)}</fieldset>
      <fieldset className="grupo"><legend>Cantidad</legend><div className="chips">{[10, 20, 40].map((x) => <button type="button" key={x} aria-pressed={n === x} onClick={() => ponN(x)}>{x} preguntas</button>)}</div></fieldset>
      <button type="button" className="boton grande" disabled={!hay.length} onClick={() => { pon(barajar(hay).slice(0, n)); scrollTo(0, 0) }}>{hay.length ? 'Empezar' : 'Elige al menos una categoría'}</button>
    </div>
  )
}
