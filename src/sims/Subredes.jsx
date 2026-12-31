import { useMemo, useState } from 'react'
import { ejercicio, corregir, retoVlsm } from '../engines/subred.js'
import { azarDelMomento } from '../engines/azar.js'
import { guardarMarca, usar, simDe } from '../ui/almacen.js'
import { Pestanas, Nota } from '../ui/piezas.jsx'
import { Calculadora } from '../ui/widgets.jsx'

function Practica({ nivel }) {
  const [n, ponN] = useState(0)
  const ej = useMemo(() => ejercicio(azarDelMomento(), nivel), [n, nivel])
  const [v, pon] = useState('')
  const [r, ponR] = useState(null)
  const [racha, ponRa] = useState([])
  const mejor = usar((e) => simDe(e, 'subredes').mejor)
  const envia = (x) => {
    const ok = corregir(ej, x)
    ponR(ok)
    const l = [...racha, ok]
    ponRa(l)
    if (l.length % 10 === 0) guardarMarca('subredes', l.slice(-10).filter(Boolean).length * 10)
  }
  const otra = () => { ponR(null); pon(''); ponN(n + 1) }
  const diez = racha.slice(-10)
  return (
    <div className="angosta">
      <form className="ejercicio" onSubmit={(e) => { e.preventDefault(); if (r !== null) otra(); else if (v.trim()) envia(v) }}>
        <p className="consigna grande">{ej.q}</p>
        {ej.forma === 'sino' ? (r === null && <div className="dos-botones">{['Sí', 'No'].map((x) => <button type="button" key={x} className="opcion" onClick={() => envia(x)}>{x}</button>)}</div>) : <input className="campo mono" value={v} readOnly={r !== null} onChange={(e) => pon(e.target.value)} aria-label="Respuesta" inputMode="decimal" autoComplete="off" enterKeyHint="done" placeholder={ej.forma === 'ip' ? '0.0.0.0' : ej.forma === 'prefijo' ? '/24' : 'Número'} />}
        {r !== null && <><Nota ok={r} titulo={r ? 'Correcto.' : `La respuesta es ${ej.r}.`} /><ol className="pasos">{ej.pasos.map((p) => <li key={p}>{p}</li>)}</ol></>}
        {(r !== null || ej.forma !== 'sino') && <button type="submit" className="boton grande">{r === null ? 'Comprobar' : 'Otra'}</button>}
      </form>
      {racha.length > 0 && <p className="tenue">Últimas {diez.length}: {diez.filter(Boolean).length} correctas.{mejor != null && ` Tu mejor serie de 10: ${mejor} %.`}</p>}
    </div>
  )
}
function Vlsm() {
  const [n, ponN] = useState(0)
  const reto = useMemo(() => retoVlsm(azarDelMomento()), [n])
  const orden = reto.solucion
  const [v, pon] = useState({})
  const [rev, ponR] = useState(false)
  const bien = (s) => (v[s.nombre] || '').replace(/\s/g, '') === `${s.red}/${s.prefijo}`
  const ok = rev && orden.every(bien)
  return (
    <div className="angosta">
      <p className="consigna">Divide <code>{reto.base}/24</code> sin desperdiciar direcciones. Empieza por la red más grande y asígnalas seguidas.</p>
      <form onSubmit={(e) => { e.preventDefault(); ponR(true) }}>
        {orden.map((s) => <label className="rotulo" key={s.nombre}>{s.nombre}: {s.equipos} equipos<input className={`campo mono${rev ? (bien(s) ? ' bueno' : ' malo') : ''}`} value={v[s.nombre] || ''} onChange={(e) => { pon({ ...v, [s.nombre]: e.target.value }); ponR(false) }} placeholder="red/prefijo" inputMode="text" autoComplete="off" aria-invalid={rev && !bien(s)} /></label>)}
        <button type="submit" className="boton grande">Comprobar</button>
      </form>
      {ok && <Nota ok>Cada red usa el bloque más chico que alcanza.</Nota>}
      {rev && !ok && <details><summary>Ver la solución</summary><ul>{orden.map((s) => <li key={s.nombre}><strong>{s.nombre}</strong>: <code>{s.red}/{s.prefijo}</code>, {s.utiles} direcciones utilizables, de {s.primera} a {s.ultima}.</li>)}</ul></details>}
      <button type="button" className="enlace" onClick={() => { ponN(n + 1); pon({}); ponR(false) }}>Otro reto</button>
    </div>
  )
}
export default function Subredes() {
  const [t, pon] = useState('1')
  return (
    <>
      <Pestanas etiqueta="Modo" valor={t} cambia={pon} ops={[['1', 'Básico'], ['2', 'Medio'], ['3', 'Difícil'], ['vlsm', 'VLSM'], ['calc', 'Calculadora']]} />
      {t === 'vlsm' ? <Vlsm /> : t === 'calc' ? <div className="angosta"><Calculadora /></div> : <Practica key={t} nivel={+t} />}
    </>
  )
}
