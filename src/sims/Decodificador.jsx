import { useState } from 'react'
import { X } from 'lucide-react'
import { operaciones, operacionPorId, cocinar } from '../engines/codec.js'
import { retos, aciertaReto } from '../data/casos/retos.js'
import { usar, simDe, guardarHecha } from '../ui/almacen.js'
import { Respuesta, Pistas } from '../ui/piezas.jsx'
import { Selector, primera, Seguir } from './Consola.jsx'

const cl = (r) => r.id
const grupos = [...new Set(operaciones.map((o) => o.g))]
export default function Decodificador() {
  const h = usar((e) => simDe(e, 'decodificador').hechas) || {}
  const [i, ponI] = useState(() => primera(retos, h, cl))
  const r = retos[i]
  const [t, pon] = useState(r.texto)
  const [rec, ponRec] = useState([])
  const ir = (x) => { ponI(x); pon(retos[x].texto); ponRec([]) }
  let s
  try {
    s = cocinar(t, rec)
  } catch (e) {
    s = { salida: '', error: e.message }
  }
  const malo = s.error || s.pasos?.find((p) => p.error)?.error
  return (
    <div className="mesa banda">
      <section className="mision"><div>
        <Selector lista={retos} i={i} pon={ir} hechas={h} clave={cl} etiqueta="Reto" />
        <p className="tenue">{r.contexto}</p><p className="consigna">{r.pregunta}</p></div><div>
        <Respuesta key={r.id} comprueba={(x) => aciertaReto(r, x)} ex={r.ex} hecha={h[r.id]} alAcertar={() => guardarHecha('decodificador', r.id)} />
        {h[r.id] ? <Seguir i={i} n={retos.length} pon={ir} /> : <Pistas key={`p${r.id}`} pistas={[r.pista]} sol={r.receta.map((x) => operacionPorId[x].n).join('\n')} />}
      </div></section>
      <section className="puesto">
        <label className="rotulo">Entrada<textarea className="editor" rows={4} value={t} onChange={(e) => pon(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></label>
        <h2>Receta</h2>
        {rec.length ? <ol className="receta">{rec.map((x, k) => <li key={k}><span>{k + 1}. {operacionPorId[x].n}</span><button type="button" className="icono" aria-label={`Quitar ${operacionPorId[x].n}`} onClick={() => ponRec(rec.filter((_, n) => n !== k))}><X size={18} /></button></li>)}</ol> : <p className="tenue">Agrega operaciones. Se aplican en orden.</p>}
        {malo ? <p className="aviso error" role="alert">{malo}</p> : <figure className="codigo"><figcaption><span>Salida</span><button type="button" data-copiar>Copiar</button></figcaption><pre tabIndex={0}><code>{s.salida}</code></pre></figure>}
        {grupos.map((g) => <div key={g} className="chips" role="group" aria-label={g}><small>{g}</small>{operaciones.filter((o) => o.g === g).map((o) => <button type="button" key={o.id} title={o.ayuda} onClick={() => ponRec([...rec, o.id])}>{o.n}</button>)}</div>)}
      </section>
    </div>
  )
}
