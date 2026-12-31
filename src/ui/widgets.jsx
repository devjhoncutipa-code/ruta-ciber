import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { capas } from '../data/osi.js'
import { puertos, gruposPuertos } from '../data/puertos.js'
import { eventos, gruposEventos, sysmon as eventosSysmon, tiposInicio, subEstados } from '../data/eventos.js'
import { tacticas, piramide } from '../data/attack.js'
import { analizar, leerCidr, explicar } from '../engines/subred.js'
import { Pestanas, Vacio } from './piezas.jsx'

export const plano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export function Buscador({ v, pon, texto }) {
  return <input type="search" className="campo" value={v} onChange={(e) => pon(e.target.value)} placeholder={texto} aria-label={texto} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
}
const Datos = ({ d }) => <dl className="datos">{d.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

function Osi() {
  const [n, pon] = useState(7)
  return (
    <div className="osi">
      {capas.map((c) => (
        <div key={c.n} className="osi-capa" data-abierta={n === c.n || undefined}>
          <button type="button" aria-expanded={n === c.n} onClick={() => pon(n === c.n ? 0 : c.n)}>
            <b>{c.n}</b><span>{c.nombre}</span><small>{c.pdu}</small><ChevronDown size={18} aria-hidden="true" />
          </button>
          {n === c.n && <div className="osi-det"><p>{c.hace}</p><Datos d={[['Protocolos', c.protocolos.join(', ')], ['Equipos', c.equipos.join(', ')], ['Ataques', c.ataques.join(', ')], ['Defensas', c.defensas.join(', ')], ['Registros', c.registros], ['Si falla', c.falla]]} /></div>}
        </div>
      ))}
    </div>
  )
}

const ENCAP = [
  ['Aplicación', 'Datos', 'El navegador escribe la petición: GET / HTTP/1.1'],
  ['Transporte', 'Segmento', 'TCP agrega puertos (51820 → 443), número de secuencia y banderas.'],
  ['Red', 'Paquete', 'IP agrega origen 10.20.10.37, destino 203.0.113.150 y TTL.'],
  ['Enlace', 'Trama', 'Ethernet agrega las MAC del salto y, al final, el FCS para detectar errores.'],
]
function Encapsulado() {
  const [n, pon] = useState(0)
  const cab = ['TCP', 'IP', 'ETH']
  return (
    <div>
      <div className="encap" aria-hidden="true">
        {[2, 1, 0].filter((i) => n > i).map((i) => <span key={i} className={`encap-c c${i}`}>{cab[i]}</span>)}
        <span className="encap-d">Datos</span>{n === 3 && <span className="encap-c c2">FCS</span>}
      </div>
      <p aria-live="polite"><strong>{ENCAP[n][0]}: {ENCAP[n][1].toLowerCase()}.</strong> {ENCAP[n][2]}</p>
      <div className="botones"><button type="button" className="boton suave" disabled={!n} onClick={() => pon(n - 1)}>Quitar capa</button><button type="button" className="boton" disabled={n === 3} onClick={() => pon(n + 1)}>Agregar capa</button></div>
    </div>
  )
}

const SALUDO = [
  ['SYN', 1, 'seq=1000', 'El cliente pide conectarse y propone su número inicial.', 'SYN_SENT', 'LISTEN'],
  ['SYN, ACK', 0, 'seq=5000 ack=1001', 'El servidor acepta. ack=1001 significa «recibí hasta el 1000».', 'SYN_SENT', 'SYN_RECEIVED'],
  ['ACK', 1, 'seq=1001 ack=5001', 'El cliente confirma. Ya pueden enviar datos.', 'ESTABLISHED', 'ESTABLISHED'],
]
function Handshake() {
  const [n, pon] = useState(1)
  const s = SALUDO[n - 1]
  return (
    <div>
      <div className="saludo">
        <span>Cliente<small>{s[4]}</small></span><span>Servidor<small>{s[5]}</small></span>
        <ol>{SALUDO.slice(0, n).map((x) => <li key={x[0]} data-ida={x[1] || undefined}><b>{x[0]}</b><small>{x[2]}</small></li>)}</ol>
      </div>
      <p aria-live="polite">{s[3]}</p>
      <div className="botones"><button type="button" className="boton suave" disabled={n === 1} onClick={() => pon(n - 1)}>Anterior</button><button type="button" className="boton" disabled={n === 3} onClick={() => pon(n + 1)}>Siguiente paso</button></div>
    </div>
  )
}

const RIESGO = { 1: 'Bajo', 2: 'Medio', 3: 'Alto' }
export function Puertos({ inicial = '' }) {
  const [q, ponQ] = useState(inicial)
  const [g, ponG] = useState('clave')
  const l = useMemo(() => {
    const b = plano(q.trim())
    return puertos.filter((p) => (b ? p.p.startsWith(b) || plano(`${p.s} ${p.n}`).includes(b) : g === 'clave' ? p.k : g === 'todos' || p.g === g))
  }, [q, g])
  return (
    <div className="consulta">
      <Buscador v={q} pon={ponQ} texto="Número o servicio" />
      {!q && <Pestanas etiqueta="Grupo" valor={g} cambia={ponG} ops={[['clave', 'Imprescindibles'], ['todos', 'Todos'], ...Object.entries(gruposPuertos)]} />}
      <ul className="lista-datos">{l.map((p) => <li key={p.p + p.t + p.s}><b className="dato-n">{p.p}</b><div><strong>{p.s}</strong> <small>{p.t}</small><p>{p.n}</p></div><span className="riesgo" data-r={p.r} title="Riesgo si queda expuesto a internet">{RIESGO[p.r]}</span></li>)}</ul>
      {!l.length && <Vacio>No hay puertos que coincidan con «{q}».</Vacio>}
    </div>
  )
}
export function Eventos({ inicial = '' }) {
  const [q, ponQ] = useState(inicial)
  const [g, ponG] = useState('clave')
  const b = plano(q.trim())
  const l = eventos.filter((p) => (b ? String(p.id).startsWith(b) || plano(`${p.n} ${p.d}`).includes(b) : g === 'clave' ? p.k : g === 'todos' || p.g === g))
  return (
    <div className="consulta">
      <Buscador v={q} pon={ponQ} texto="ID o descripción" />
      {!q && <Pestanas etiqueta="Grupo" valor={g} cambia={ponG} ops={[['clave', 'Imprescindibles'], ['todos', 'Todos'], ...Object.entries(gruposEventos), ['tipos', 'Tipos de inicio'], ['sub', 'Subestados 4625']]} />}
      <ul className="lista-datos">{(!q && g === 'tipos' ? tiposInicio : !q && g === 'sub' ? subEstados : l).map((p) => <li key={`${p.id}${p.log || ''}`}><b className="dato-n">{p.id}</b><div><strong>{p.n}</strong> {p.log && <small>{p.log}</small>}<p>{p.d}</p></div>{p.m && <span className="tec">{p.m}</span>}</li>)}</ul>
      {!!q && !l.length && <Vacio>No hay eventos que coincidan con «{q}».</Vacio>}
    </div>
  )
}
export function Sysmon() {
  const [todos, pon] = useState(false)
  return (
    <div className="consulta">
      <ul className="lista-datos">{eventosSysmon.filter((x) => todos || x.k).map((p) => <li key={p.id}><b className="dato-n">{p.id}</b><div><strong>{p.n}</strong><p>{p.d}</p></div>{p.m && <span className="tec">{p.m}</span>}</li>)}</ul>
      <button type="button" className="enlace" onClick={() => pon(!todos)}>{todos ? 'Ver solo los principales' : `Ver los ${eventosSysmon.length}`}</button>
    </div>
  )
}
export function Calculadora() {
  const [t, pon] = useState('192.168.10.77/26')
  let r
  try {
    const c = leerCidr(t)
    r = c && analizar(c.ip, c.prefijo)
  } catch (e) {
    r = null
  }
  return (
    <div>
      <label className="rotulo">Dirección y prefijo<input className="campo mono" value={t} onChange={(e) => pon(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="text" /></label>
      {r ? <><Datos d={[['Red', `${r.red}/${r.prefijo}`], ['Difusión', r.difusion], ['Equipos', `${r.primera} a ${r.ultima}`], ['Utilizables', r.utiles.toLocaleString('es-PE')], ['Máscara', r.mascara], ['Wildcard', r.comodin], ['Tipo', `${r.tipo}. ${r.nota}`]]} />
        <details><summary>Cómo se calcula a mano</summary><ol>{explicar(r.ip, r.prefijo).map((x) => <li key={x}>{x}</li>)}</ol></details></> : <Vacio>Escribe una IP con su prefijo, por ejemplo 10.0.5.20/22.</Vacio>}
    </div>
  )
}
export function Tacticas({ inicial = '' }) {
  const [a, pon] = useState(inicial)
  return (
    <div className="osi">
      {tacticas.map((t) => (
        <div key={t.id} className="osi-capa" data-abierta={a === t.id || undefined}>
          <button type="button" aria-expanded={a === t.id} onClick={() => pon(a === t.id ? '' : t.id)}><span>{t.es}</span><small>{t.en}</small><ChevronDown size={18} aria-hidden="true" /></button>
          {a === t.id && <div className="osi-det"><p>{t.d}</p><Datos d={[['Técnicas', t.tec.map(([i, n]) => `${i} ${n}`).join(' · ')], ['Qué buscar', t.busca]]} /></div>}
        </div>
      ))}
    </div>
  )
}
const Piramide = () => <ol className="piramide">{piramide.map((x, i) => <li key={x.n} style={{ '--w': `${46 + i * 9}%` }}><div><strong>{x.n}</strong><small>{x.dif}</small></div><p>{x.d} <em>{x.ej}</em></p></li>)}</ol>

export const widgets = {
  osi: ['Explora capa por capa', Osi], encapsulado: ['Arma una trama', Encapsulado], handshake: ['El saludo, paso a paso', Handshake], puertos: ['Tabla de puertos', Puertos], 'calculadora-subred': ['Calculadora de subredes', Calculadora],
  eventos: ['Eventos de Windows', Eventos], sysmon: ['Eventos de Sysmon', Sysmon], tacticas: ['Las tácticas de ATT&CK', Tacticas], piramide: ['Pirámide del dolor', Piramide],
}
export function Widget({ nombre }) {
  const [t, C] = widgets[nombre]
  return <section className="widget" aria-label={t}><h3>{t}</h3><C /></section>
}
