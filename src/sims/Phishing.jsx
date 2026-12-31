import { useMemo, useState } from 'react'
import { Paperclip } from 'lucide-react'
import { correos } from '../data/casos/correos.js'
import { guardarMarca } from '../ui/almacen.js'
import { Serie, Resultado, Nota } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'

function Correo({ c, listo }) {
  const [verd, ponV] = useState(null)
  const [mar, ponM] = useState([])
  const [fin, ponF] = useState(false)
  const [url, ponU] = useState(null)
  const ops = useMemo(() => barajar([...c.pistas.map((t) => [t, true]), ...c.no.map((t) => [t, false])]), [c])
  const okV = verd === c.mal
  const bien = ops.filter(([t, ok]) => ok === mar.includes(t)).length
  const cierra = () => { ponF(true); listo(okV && bien >= ops.length - 1) }
  return (
    <div className="mesa">
      <article className="correo">
        <h2>{c.asunto}</h2>
        <p><strong>{c.de}</strong> <span className="mono">&lt;{c.dir}&gt;</span></p>
        <p className="tenue">Para {c.para} · {c.hora}</p>
        <div className="correo-c">{c.cuerpo.map((p) => <p key={p}>{p}</p>)}
          {c.enlaces.map((e, i) => <p key={e.u}><button type="button" className="enlace" aria-expanded={url === i} onClick={() => ponU(url === i ? null : i)}>{e.t}</button>{url === i && <span className="destino">Lleva a: <code>{e.u}</code></span>}</p>)}
          {c.adjunto && <p className="adjunto"><Paperclip size={18} aria-hidden="true" />{c.adjunto}</p>}
        </div>
        {c.enlaces.length > 0 && <p className="tenue">Toca un enlace para ver a dónde lleva. No se abre.</p>}
        <details><summary>Cabeceras</summary><pre className="registro" tabIndex={0}>{c.cab}</pre></details>
      </article>
      <section className="mision">
        <fieldset className="grupo"><legend>¿Qué es?</legend><div className="dos-botones">{[[false, 'Legítimo'], [true, 'Phishing']].map(([v, n]) => <button type="button" key={n} className={`opcion${fin ? (v === c.mal ? ' bien' : v === verd ? ' mal' : ' otra') : ''}`} aria-pressed={verd === v} disabled={fin} onClick={() => ponV(v)}>{n}</button>)}</div></fieldset>
        {verd !== null && <fieldset className="grupo"><legend>Marca los argumentos válidos</legend>{ops.map(([t, ok]) => <label key={t} className={`radio${fin ? (ok ? ' bien' : mar.includes(t) ? ' mal' : '') : ''}`}><input type="checkbox" disabled={fin} checked={mar.includes(t)} onChange={() => ponM(mar.includes(t) ? mar.filter((x) => x !== t) : [...mar, t])} /><span>{t}{fin && <small>{ok ? 'Válido' : 'No prueba nada, o es falso'}</small>}</span></label>)}</fieldset>}
        {verd !== null && !fin && <button type="button" className="boton grande" disabled={!mar.length} onClick={cierra}>Decidir</button>}
        {fin && <Nota ok={okV} titulo={okV ? `Correcto: es ${c.mal ? 'phishing' : 'legítimo'}.` : `Era ${c.mal ? 'phishing' : 'legítimo'}.`}>{c.ex} Argumentos: {bien} de {ops.length}.</Nota>}
      </section>
    </div>
  )
}
export default function Phishing() {
  const [v, pon] = useState(0)
  const l = useMemo(() => barajar(correos), [v])
  return <Serie key={v} preguntas={l} dibuja={(c, listo) => <Correo c={c} listo={listo} />} alTerminar={(r) => guardarMarca('phishing', (r.filter(Boolean).length / r.length) * 100)}
    final={(r) => <Resultado ok={r.filter(Boolean).length} n={r.length} unidad="correos bien analizados" otra={() => pon(v + 1)}><p>Cuenta como bien analizado si acertaste el veredicto y, como mucho, fallaste un argumento. <a href="#/tema/fundamentos/ingenieria-social">Repasar ingeniería social</a></p></Resultado>} />
}
