import { useMemo, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { misiones, aciertaMision } from '../engines/consulta/misiones.js'
import { ejecutarSpl } from '../engines/consulta/spl.js'
import { ejecutarKql } from '../engines/consulta/kql.js'
import { indices, tablas } from '../engines/consulta/datos.js'
import { fecha } from '../engines/consulta/util.js'
import { columnasKql } from '../engines/consulta/datos.js'
import { usar, simDe, guardarHecha, guardarSim, obtener } from '../ui/almacen.js'
import { Pestanas, Respuesta, Pistas } from '../ui/piezas.jsx'
import { Selector, primera, Seguir } from './Consola.jsx'

const cl = (m) => m.id
const VER = 60
const INICIAL = { spl: 'index=windows EventCode=4625\n| stats count by src_ip', kql: 'SecurityEvent\n| where EventID == 4625\n| summarize count() by IpAddress' }

export function texto(v, col) {
  if (v === null || v === undefined) return ''
  if (v instanceof Date) return fecha(v.getTime())
  if (Array.isArray(v)) return v.map((x) => texto(x)).join(', ')
  if (typeof v === 'number') return col === '_time' ? fecha(v) : Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100)
  return String(v)
}

function Barras({ r }) {
  const [x, ...ys] = r.columnas
  const y = ys.find((c) => r.filas.some((f) => typeof f[c] === 'number'))
  if (!y || r.filas.length < 2) return null
  const suma = (f) => ys.reduce((a, c) => a + (typeof f[c] === 'number' ? f[c] : 0), 0)
  const max = Math.max(...r.filas.map(suma), 1)
  const pico = r.filas.find((f) => suma(f) === max)
  return (
    <figure className="grafica">
      <figcaption>Máximo: <strong>{max.toLocaleString('es-PE')}</strong> a las {texto(pico[x], '_time').slice(11, 16)}</figcaption>
      <div role="img" aria-label={`Barras por hora. Máximo ${max}.`}>{r.filas.map((f, i) => <i key={i} style={{ height: `${(suma(f) / max) * 100}%` }} title={`${texto(f[x], '_time')}: ${suma(f)}`} data-pico={f === pico || undefined} />)}</div>
      <p><span>{texto(r.filas[0][x], '_time').slice(5, 16)}</span><span>{texto(r.filas.at(-1)[x], '_time').slice(5, 16)}</span></p>
    </figure>
  )
}

function Resultados({ r }) {
  const [n, pon] = useState(VER)
  return (
    <div className="resultados">
      <p className="tenue" role="status">{r.filas.length.toLocaleString('es-PE')} {r.tipo === 'eventos' ? 'eventos' : 'filas'}{r.encontrados > r.filas.length && r.tipo !== 'eventos' ? ` de ${r.encontrados.toLocaleString('es-PE')} eventos` : ''}</p>
      {r.avisos?.map((a) => <p key={a} className="aviso">{a}</p>)}
      {r.tipo === 'serie' && <Barras r={r} />}
      {r.filas.length > 0 ? (
        <div className="tabla fija" tabIndex={0} role="region" aria-label="Resultados"><table><thead><tr>{r.columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{r.filas.slice(0, n).map((f, i) => <tr key={i}>{r.columnas.map((c) => <td key={c} className={typeof f[c] === 'number' && c !== '_time' ? 'n' : ''}>{texto(f[c], c)}</td>)}</tr>)}</tbody></table></div>
      ) : <p className="vacio">Sin resultados. Revisa los nombres de campo y los valores entre comillas.</p>}
      {r.filas.length > n && <button type="button" className="enlace" onClick={() => pon(n + 200)}>Ver más filas</button>}
    </div>
  )
}

export default function Siem() {
  const guardado = usar((e) => simDe(e, 'siem'))
  const h = guardado.hechas || {}
  const [i, pon] = useState(() => primera(misiones, h, cl))
  const [len, ponLen] = useState(() => simDe(obtener(), 'siem').len || 'spl')
  const [q, ponQ] = useState({ ...INICIAL })
  const [r, ponR] = useState(null)
  const area = useRef(null)
  const m = misiones[i]
  const corre = () => {
    try {
      ponR({ ...(len === 'spl' ? ejecutarSpl : ejecutarKql)(q[len]), id: Date.now() })
    } catch (e) {
      ponR({ error: e.message })
    }
  }
  const inserta = (t) => {
    const c = area.current
    const [a, b] = [c.selectionStart, c.selectionEnd]
    ponQ({ ...q, [len]: q[len].slice(0, a) + t + q[len].slice(b) })
    requestAnimationFrame(() => { c.focus(); c.setSelectionRange(a + t.length, a + t.length) })
  }
  const campos = useMemo(() => (len === 'spl' ? Object.entries(indices).map(([n, x]) => [`index=${n}`, x.d, x.cols.filter((c) => c !== '_time')]) : Object.keys(tablas).map((n) => [n, tablas[n].d || '', columnasKql(n)])), [len])
  const filas = Math.min(9, Math.max(3, q[len].split('\n').length + 1))
  return (
    <div className="mesa banda">
      <section className="mision"><div>
        <Selector lista={misiones} i={i} pon={(x) => { pon(x); ponR(null) }} hechas={h} clave={cl} />
        <p className="tenue">{m.contexto}</p>
        <p className="consigna">{m.pregunta}</p></div><div>
        <Respuesta key={m.id} comprueba={(x) => aciertaMision(m, x)} ex={m.ex} hecha={h[m.id]} alAcertar={() => guardarHecha('siem', m.id)} />
        {h[m.id] ? <Seguir i={i} n={misiones.length} pon={(x) => { pon(x); ponR(null) }} /> : <Pistas key={`p${m.id}${len}`} pistas={m.pistas} sol={m[len]} />}
        <details className="campos"><summary>Datos disponibles</summary><p className="tenue">Un día completo: 14 de diciembre de 2026, UTC.</p><ul>{campos.map(([n, d, c]) => <li key={n}><button type="button" className="enlace mono" onClick={() => inserta(n + ' ')}>{n}</button>{d && <span>{d}</span>}<code>{c.join(', ')}</code></li>)}</ul></details>
      </div></section>
      <section className="puesto">
        <Pestanas etiqueta="Lenguaje" valor={len} cambia={(x) => { ponLen(x); ponR(null); guardarSim('siem', { len: x }) }} ops={[['spl', 'SPL (Splunk)'], ['kql', 'KQL (Sentinel)']]} />
        <textarea ref={area} className="editor" rows={filas} value={q[len]} onChange={(e) => ponQ({ ...q, [len]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); corre() } }} aria-label={`Consulta ${len.toUpperCase()}`} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <div className="teclas" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>{(len === 'spl' ? ['| ', '=', '"', '*', 'stats count by ', 'where ', 'sort - count', '(', ')'] : ['| ', '==', '"', 'where ', 'summarize count() by ', 'order by ', 'has ', '(', ')']).map((t) => <button type="button" key={t} onClick={() => inserta(t)}>{t.trim()}</button>)}</div>
        <button type="button" className="boton grande" onClick={corre}><Play size={18} aria-hidden="true" />Buscar</button>
        {r?.error && <p className="aviso error" role="alert">{r.error}</p>}
        {r && !r.error && <Resultados key={r.id} r={r} />}
      </section>
    </div>
  )
}
