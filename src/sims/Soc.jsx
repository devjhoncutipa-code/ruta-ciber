import { useMemo, useState } from 'react'
import { Check, ChevronLeft } from 'lucide-react'
import { alertas, veredictos, severidades, acciones, evaluarAlerta, opcionesClave } from '../data/casos/alertas.js'
import { tecnicas } from '../data/attack.js'
import { usar, simDe, guardarSim, guardarMarca, obtener } from '../ui/almacen.js'
import { Pestanas, Avance } from '../ui/piezas.jsx'
import { crearAzar } from '../engines/azar.js'

const nombre = (l, id) => l.find((x) => x.id === id)?.n
const Grupo = ({ t, ops, v, pon }) => (
  <fieldset className="grupo"><legend>{t}</legend>{ops.map(([id, n, d]) => <label key={id} className="radio"><input type="radio" name={t} checked={v === id} onChange={() => pon(id)} /><span>{n}{d && <small>{d}</small>}</span></label>)}</fieldset>
)

function Detalle({ a, previa, volver, sig }) {
  const [tab, ponTab] = useState('registros')
  const [r, pon] = useState(previa || {})
  const claves = useMemo(() => opcionesClave(a, crearAzar(a.id)), [a])
  const falta = r.v === undefined || r.sev === undefined || !r.acc || !r.clave
  const ev = previa && evaluarAlerta(a, previa)
  const fila = (t, pts, max, tuya, bien) => <li data-ok={pts === max || undefined}><span>{t}</span><b>{pts}/{max}</b><p>{pts === max ? tuya : <>Elegiste «{tuya}». Esperado: <strong>{bien}</strong></>}</p></li>
  return (
    <div className="mesa caso">
      <section className="puesto">
        <button type="button" className="volver" onClick={volver}><ChevronLeft size={18} aria-hidden="true" />Cola de alertas</button>
        <h2 className="alerta-t">{a.titulo}</h2>
        <p className="tenue">{a.id} · {a.hora} · {a.fuente} · {a.regla}</p>
        <dl className="datos par"><div><dt>Equipo</dt><dd>{a.equipo}</dd></div><div><dt>Usuario</dt><dd>{a.usuario}</dd></div></dl>
        <Pestanas etiqueta="Evidencia" valor={tab} cambia={ponTab} ops={[['registros', 'Registros'], ['contexto', 'Contexto'], ['intel', 'Inteligencia']]} />
        {tab === 'registros' && <pre className="registro" tabIndex={0}>{a.registros}</pre>}
        {tab === 'contexto' && <dl className="datos">{a.contexto.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {tab === 'intel' && <p>{a.intel}</p>}
      </section>
      <section className="mision">
        {ev ? (
          <div role="status">
            <p className="resultado-n"><strong>{ev.total}</strong> de 100 puntos</p>
            <ul className="evaluacion">
              {fila('Veredicto', ev.v, 40, nombre(veredictos, previa.v), nombre(veredictos, a.v))}
              {fila('Severidad', ev.s, 20, severidades[previa.sev], severidades[a.sev])}
              {fila('Acción', ev.c, 25, nombre(acciones, previa.acc), a.acc.map((x) => nombre(acciones, x)).join(' o '))}
              {fila('Evidencia decisiva', ev.t, 15, previa.clave, a.clave)}
            </ul>
            <p>{a.ex}</p>
            {a.tec && <p className="tenue">ATT&CK: {a.tec} {tecnicas[a.tec]}</p>}
            {sig && <button type="button" className="boton grande" onClick={sig}>Siguiente alerta</button>}
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (falta) return; const s = simDe(obtener(), 'soc'); const turno = { ...s.turno, [a.id]: r }; guardarSim('soc', { turno }); if (Object.keys(turno).length === alertas.length) guardarMarca('soc', promedio(turno)); requestAnimationFrame(() => document.querySelector('.mision').scrollIntoView()) }}>
            <Grupo t="¿Qué es?" v={r.v} pon={(v) => pon({ ...r, v })} ops={veredictos.map((x) => [x.id, x.n, x.d])} />
            <Grupo t="Severidad" v={r.sev} pon={(sev) => pon({ ...r, sev })} ops={severidades.map((x, i) => [i, x])} />
            <Grupo t="¿Qué haces primero?" v={r.acc} pon={(acc) => pon({ ...r, acc })} ops={acciones.map((x) => [x.id, x.n])} />
            <Grupo t="¿Qué evidencia lo decide?" v={r.clave} pon={(clave) => pon({ ...r, clave })} ops={claves.map((x) => [x, x])} />
            <button type="submit" className="boton grande" disabled={falta}>{falta ? 'Completa las cuatro decisiones' : 'Resolver alerta'}</button>
          </form>
        )}
      </section>
    </div>
  )
}
const promedio = (t) => { const l = alertas.filter((a) => t[a.id]); return l.length ? Math.round(l.reduce((s, a) => s + evaluarAlerta(a, t[a.id]).total, 0) / l.length) : 0 }

function Informe({ turno, reinicia }) {
  const ev = alertas.map((a) => [a, turno[a.id], evaluarAlerta(a, turno[a.id])])
  const parte = (k, max) => Math.round((ev.reduce((s, x) => s + x[2][k], 0) / (max * ev.length)) * 100)
  const perdidos = ev.filter(([a, r]) => a.v === 'vp' && r.v !== 'vp')
  const ruido = ev.filter(([a, r]) => a.v !== 'vp' && r.v === 'vp')
  const dims = [['Veredicto', 'v', 40], ['Severidad', 's', 20], ['Acción', 'c', 25], ['Evidencia', 't', 15]]
  return (
    <section className="resultado">
      <h2>Informe de turno</h2>
      <p className="resultado-n"><strong>{promedio(turno)}</strong> de 100 en promedio</p>
      <ul className="dims">{dims.map(([n, k, m]) => <li key={k}><span>{n}</span><Avance v={parte(k, m)} de={100} etiqueta={n} /><b>{parte(k, m)} %</b></li>)}</ul>
      <p>{perdidos.length ? <><strong>Ataques que dejaste pasar: {perdidos.length}.</strong> {perdidos.map(([a]) => a.titulo).join('; ')}. Es el error más caro: repasa esos casos.</> : 'No dejaste pasar ningún ataque.'}</p>
      {ruido.length > 0 && <p><strong>Escalaste actividad normal: {ruido.length}.</strong> {ruido.map(([a]) => a.titulo).join('; ')}.</p>}
      <p>¿Notaste que varias alertas de la madrugada son <strong>un solo incidente</strong>? 203.0.113.45 entra por SRV-RDP01, roba tickets, crea soporte_ti, salta a SRV-FILES01 y saca 4,2 GB. Contarlo como una historia es lo que se espera al escalar.</p>
      <button type="button" className="boton suave" onClick={reinicia}>Empezar otro turno</button>
    </section>
  )
}

export default function Soc() {
  const turno = usar((e) => simDe(e, 'soc').turno) || {}
  const [id, pon] = useState(null)
  const n = Object.keys(turno).length
  const abre = (x) => { pon(x); scrollTo(0, 0) }
  if (id) {
    const a = alertas.find((x) => x.id === id)
    const sig = alertas.find((x) => !turno[x.id] && x.id !== id)
    return <Detalle key={id} a={a} previa={turno[id]} volver={() => abre(null)} sig={() => abre(sig?.id || null)} />
  }
  return (
    <>
      {n === alertas.length && <Informe turno={turno} reinicia={() => guardarSim('soc', { turno: {} })} />}
      <p>Es el 14 de diciembre y tomas el turno en Quilla S. A., una empresa ficticia. Atiende la cola en el orden que consideres.</p>
      <div className="serie-cab"><Avance v={n} de={alertas.length} etiqueta="Alertas resueltas" /><span>{n} de {alertas.length}</span></div>
      <ul className="cola">{alertas.map((a) => {
        const r = turno[a.id]
        return <li key={a.id} data-lista={r ? '' : undefined}><button type="button" onClick={() => abre(a.id)}><span className="cola-h">{a.hora}</span><span><strong>{a.titulo}</strong><small>{a.equipo}{a.usuario !== '—' ? ` · ${a.usuario}` : ''} · {a.fuente}</small></span>{r ? <b><Check size={16} aria-hidden="true" />{evaluarAlerta(a, r).total}</b> : <span className="cola-n">Nueva</span>}</button></li>
      })}</ul>
    </>
  )
}
