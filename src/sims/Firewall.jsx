import { useMemo, useState } from 'react'
import { ArrowUp, ArrowDown, Check, X, Plus, Trash2, ChevronDown } from 'lucide-react'
import { escenarios, verificar, aFortiOS, rastreo, interfaces, direcciones, servicios, textoVeredicto, nombreServicio } from '../engines/cortafuegos.js'
import { usar, simDe, guardarHecha } from '../ui/almacen.js'
import { Nota, Pistas } from '../ui/piezas.jsx'
import { Selector, primera, Seguir } from './Consola.jsx'

const cl = (e) => e.id
const copia = (l) => structuredClone(l)
const Sel = ({ t, v, ops, pon }) => <label className="rotulo">{t}<select value={v} onChange={(e) => pon(e.target.value)}>{ops.map((o) => <option key={o}>{o}</option>)}</select></label>
const Marca = ({ t, v, pon }) => <label className="radio chico"><input type="checkbox" checked={v} onChange={(e) => pon(e.target.checked)} /><span>{t}</span></label>

function Politica({ p, i, n, cambia, mueve, borra }) {
  const [ab, pon] = useState(false)
  const c = (k) => (v) => cambia({ ...p, [k]: v })
  const dirs = Object.keys(direcciones)
  return (
    <li className="politica" data-off={!p.activa || undefined}>
      <div className="pol-cab">
        <button type="button" className="pol-res" aria-expanded={ab} onClick={() => pon(!ab)}>
          <span><strong>{p.id} · {p.nombre}</strong><span>{p.srcintf} → {p.dstintf}</span><span>{p.src} → {p.dst}</span><span>{p.svc.join(', ')}</span></span>
          <b data-a={p.accion}>{!p.activa ? 'Inactiva' : p.accion === 'accept' ? 'Permitir' : 'Denegar'}</b><ChevronDown size={18} aria-hidden="true" />
        </button>
        <span className="pol-mov"><button type="button" className="icono" disabled={!i} onClick={() => mueve(-1)} aria-label={`Subir ${p.nombre}`}><ArrowUp size={18} /></button><button type="button" className="icono" disabled={i === n - 1} onClick={() => mueve(1)} aria-label={`Bajar ${p.nombre}`}><ArrowDown size={18} /></button></span>
      </div>
      {ab && <div className="pol-ed">
        <Sel t="Interfaz de entrada" v={p.srcintf} ops={Object.keys(interfaces)} pon={c('srcintf')} /><Sel t="Interfaz de salida" v={p.dstintf} ops={Object.keys(interfaces)} pon={c('dstintf')} />
        <Sel t="Origen" v={p.src} ops={dirs} pon={c('src')} /><Sel t="Destino" v={p.dst} ops={dirs} pon={c('dst')} />
        <fieldset className="grupo todo"><legend>Servicios</legend><div className="chips">{Object.keys(servicios).map((s) => <button type="button" key={s} aria-pressed={p.svc.includes(s)} onClick={() => { const l = s === 'ALL' ? ['ALL'] : p.svc.includes(s) ? p.svc.filter((x) => x !== s) : [...p.svc.filter((x) => x !== 'ALL'), s]; if (l.length) c('svc')(l) }}>{s}</button>)}</div></fieldset>
        <label className="rotulo">Acción<select value={p.accion} onChange={(e) => c('accion')(e.target.value)}><option value="accept">Permitir</option><option value="deny">Denegar</option></select></label>
        <div className="todo marcas"><Marca t="NAT" v={p.nat} pon={c('nat')} /><Marca t="Registrar todo" v={p.log} pon={c('log')} /><Marca t="Activa" v={p.activa} pon={c('activa')} /><button type="button" className="enlace" onClick={borra}><Trash2 size={16} aria-hidden="true" />Eliminar</button></div>
      </div>}
    </li>
  )
}
export default function Firewall() {
  const h = usar((e) => simDe(e, 'firewall').hechas) || {}
  const [i, ponI] = useState(() => primera(escenarios, h, cl))
  const e = escenarios[i]
  const [pol, ponP] = useState(() => copia(e.politicas))
  const [probado, ponR] = useState(null)
  const [ab, ponAb] = useState(-1)
  const ir = (x) => { ponI(x); ponP(copia(escenarios[x].politicas)); ponR(null); ponAb(-1) }
  const cambia = (l) => { ponP(l); ponR(null) }
  const prueba = () => { const r = verificar(e, pol); ponR(r); if (r.resuelto) guardarHecha('firewall', e.id) }
  const codigo = useMemo(() => aFortiOS(pol), [pol])
  return (
    <div className="mesa">
      <section className="mision">
        <Selector lista={escenarios} i={i} pon={ir} hechas={h} clave={cl} etiqueta="Caso" />
        <p className="consigna">{e.contexto}</p>
        <h2>Pruebas</h2>
        <ul className="pruebas">{(probado?.filas || e.pruebas).map((p, k) => (
          <li key={p.d} data-ok={p.ok}>
            <button type="button" disabled={!probado} aria-expanded={ab === k} onClick={() => ponAb(ab === k ? -1 : k)}>
              {probado && (p.ok ? <Check size={18} aria-label="Pasa" /> : <X size={18} aria-label="Falla" />)}
              <span><strong>{p.d}</strong><small>{p.srcip} → {p.dstip} · {nombreServicio(p.proto, p.puerto)}</small><small>Debe quedar: {textoVeredicto[p.espera].toLowerCase()}{probado && !p.ok ? `. Quedó: ${textoVeredicto[p.r.veredicto].toLowerCase()}` : ''}</small></span>
            </button>
            {probado && ab === k && <div className="pasos"><ol>{p.r.pasos.map((x, n) => <li key={n}><strong>{x.t}.</strong> {x.d}</li>)}</ol><details><summary>Ver como «diagnose debug flow»</summary><pre className="registro" tabIndex={0}>{rastreo(p, p.r)}</pre></details></div>}
          </li>))}
          {(probado?.registros || []).map((x) => <li key={x.d} data-ok={x.ok}><p>{x.ok ? <Check size={18} aria-label="Cumple" /> : <X size={18} aria-label="Falta" />}<span>{x.d}</span></p></li>)}
        </ul>
        <button type="button" className="boton grande" onClick={prueba}>Probar el tráfico</button>
        {probado && (probado.resuelto ? <><Nota ok titulo="Resuelto.">{e.leccionFinal}</Nota><Seguir i={i} n={escenarios.length} pon={ir} /></> : <p className="tenue">Toca una prueba para ver qué política la atrapó.</p>)}
        {!probado?.resuelto && <Pistas key={e.id} pistas={[e.pista]} />}
      </section>
      <section className="puesto">
        <h2>Políticas, de arriba abajo</h2>
        <ol className="politicas">{pol.map((p, k) => <Politica key={p.id} p={p} i={k} n={pol.length} cambia={(x) => cambia(pol.map((y) => (y.id === p.id ? x : y)))} borra={() => cambia(pol.filter((y) => y.id !== p.id))} mueve={(d) => { const l = [...pol]; [l[k], l[k + d]] = [l[k + d], l[k]]; cambia(l) }} />)}
          <li className="politica implicita"><strong>0 · Denegación implícita</strong><span>Todo lo que no coincidió antes</span></li></ol>
        <div className="botones"><button type="button" className="boton suave" onClick={() => { const id = Math.max(0, ...pol.map((p) => p.id)) + 10; cambia([...pol, { id, nombre: `Nueva-${id}`, srcintf: 'lan', dstintf: 'wan1', src: 'LAN-USUARIOS', dst: 'all', svc: ['HTTPS'], accion: 'accept', nat: false, log: true, activa: true }]) }}><Plus size={18} aria-hidden="true" />Agregar</button><button type="button" className="enlace" onClick={() => cambia(copia(e.politicas))}>Restablecer</button></div>
        <details><summary>Objetos de red</summary><ul className="conv">{Object.entries(direcciones).map(([n, r]) => <li key={n}><code>{n}</code><span>{r.join(', ')}</span></li>)}</ul></details>
        <details><summary>Configuración en FortiOS</summary><figure className="codigo"><figcaption><span>FortiOS</span><button type="button" data-copiar>Copiar</button></figcaption><pre tabIndex={0}><code>{codigo}</code></pre></figure></details>
      </section>
    </div>
  )
}
