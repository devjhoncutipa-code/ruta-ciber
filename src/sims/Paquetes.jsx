import { useMemo, useState } from 'react'
import { capturas, paquetes, compilarFiltro, detalle, flujo, aciertaCaptura, conversaciones } from '../engines/captura.js'
import { usar, simDe, guardarHecha, guardarSim } from '../ui/almacen.js'
import { Respuesta, Nota } from '../ui/piezas.jsx'
import { Selector, primera, Seguir } from './Consola.jsx'

const cl = (c) => c.id
const T = (t) => t.toFixed(t < 100 ? 4 : 2)
const EJEMPLOS = ['http', 'dns', 'arp', 'tcp.flags.syn == 1', 'ip.src == ', 'tcp.port == ', ' && ', ' || ', '!']
export default function Paquetes() {
  const g = usar((e) => simDe(e, 'paquetes'))
  const h = g.hechas || {}
  const parcial = g.parcial || {}
  const [i, pon] = useState(() => primera(capturas, h, cl))
  const [f, ponF] = useState('')
  const [sel, ponSel] = useState(null)
  const [seg, ponSeg] = useState(null)
  const [verFiltro, ponV] = useState({})
  const c = capturas[i]
  const todos = useMemo(() => paquetes(c.id), [c])
  const r = useMemo(() => {
    try {
      return { l: todos.filter(compilarFiltro(f)) }
    } catch (e) {
      return { l: todos, error: e.message }
    }
  }, [f, todos])
  const cambia = (x) => { pon(x); ponF(''); ponSel(null); ponSeg(null) }
  const acerto = (n) => {
    const p = { ...parcial, [`${c.id}${n}`]: 1 }
    guardarSim('paquetes', { parcial: p })
    if (c.preguntas.every((_, k) => p[`${c.id}${k}`])) guardarHecha('paquetes', c.id)
  }
  return (
    <div className="mesa ancha-der">
      <section className="mision">
        <Selector lista={capturas} i={i} pon={cambia} hechas={h} clave={cl} etiqueta="Captura" />
        <p className="consigna">{c.contexto}</p>
        <ol className="cuestionario">{c.preguntas.map((p, n) => (
          <li key={`${c.id}${n}`}><p>{p.p}</p>
            <Respuesta comprueba={(x) => aciertaCaptura(p, x)} ex={p.ex} hecha={parcial[`${c.id}${n}`]} alAcertar={() => acerto(n)} />
            {!parcial[`${c.id}${n}`] && (verFiltro[c.id + n] ? <button type="button" className="enlace mono" onClick={() => ponF(p.filtro)}>{p.filtro}</button> : <button type="button" className="enlace" onClick={() => ponV({ ...verFiltro, [c.id + n]: 1 })}>Sugerir un filtro</button>)}
          </li>))}</ol>
        {h[c.id] && <Seguir i={i} n={capturas.length} pon={cambia} />}
      </section>
      <section className="puesto">
        <input className={`campo mono${r.error ? ' malo' : f ? ' bueno' : ''}`} type="search" value={f} onChange={(e) => ponF(e.target.value)} placeholder="Filtro, por ejemplo: dns" aria-label="Filtro de visualización" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <div className="teclas" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>{EJEMPLOS.map((t) => <button type="button" key={t} onClick={() => ponF(/[&|]/.test(t) || !f || /[=|&!(]\s*$/.test(f) ? f + t : t)}>{t.trim()}</button>)}</div>
        <p className="tenue" role="status">{r.error ? r.error : `${r.l.length} de ${todos.length} paquetes`}</p>
        <ol className="paquetes" tabIndex={0} aria-label="Lista de paquetes">{r.l.map((p) => {
          const n = p.f['frame.number']
          const ab = sel === n
          const fl = ab && seg === n ? flujo(c.id, p) : null
          return (
            <li key={n} data-p={p.proto.startsWith('TLS') ? 'TLS' : p.proto} data-rst={p.f['tcp.flags.reset'] ? '' : undefined}>
              <button type="button" aria-expanded={ab} onClick={() => { ponSel(ab ? null : n); ponSeg(null) }}>
                <span className="pq-n">{n}</span><span className="pq-t">{T(p.f['frame.time_relative'])}</span><span className="pq-d">{p.f['ip.src'] || p.f['eth.src']} → {p.f['ip.dst'] || p.f['eth.dst']}</span><b>{p.proto}</b><span className="pq-i">{p.info}</span>
              </button>
              {ab && <div className="pq-det">
                {detalle(p).map((d) => <details key={d.t} open={!/^(Trama|Ethernet)/.test(d.t)}><summary>{d.t}</summary><ul>{d.c.map(([k, v]) => <li key={k}><button type="button" title="Usar como filtro" onClick={() => ponF(`${k} == ${/^[\w.:/-]+$/.test(v) ? v : JSON.stringify(v)}`)}><code>{k}</code></button><span>{String(v)}</span></li>)}</ul></details>)}
                {p.f['tcp.stream'] !== undefined && <button type="button" className="boton suave" onClick={() => ponSeg(seg === n ? null : n)}>{seg === n ? 'Ocultar flujo' : 'Seguir flujo TCP'}</button>}
                {fl && <div className="flujo">{fl.partes.length ? fl.partes.map((x, k) => <pre key={k} data-c={x.cliente || undefined}>{x.texto}</pre>) : <p>Este flujo no llevó datos: solo hubo saludo o rechazo.</p>}</div>}
              </div>}
            </li>
          )
        })}</ol>
        {!r.l.length && <Nota ok={false} titulo="Ningún paquete coincide.">El filtro es válido, pero no hay tráfico así en esta captura.</Nota>}
        <details><summary>Conversaciones</summary><ul className="conv">{conversaciones(c.id).map((x) => <li key={x.k}><code>{x.k}</code><span>{x.n} paquetes · {x.b.toLocaleString('es-PE')} bytes</span></li>)}</ul></details>
      </section>
    </div>
  )
}
