import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Check, X, ChevronLeft, Lightbulb, ArrowRight, RotateCcw } from 'lucide-react'
import { iconoLinea } from './categorias.js'
import { barajarOpciones } from '../engines/azar.js'
import { usarTitulo, usarAltura } from './ruta.js'

export const Html = ({ de, como: C = 'div', ...r }) => <C {...r} dangerouslySetInnerHTML={{ __html: de }} />
/* Negritas y código en textos propios. */
export const Rico = ({ t }) => t.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((x, i) => (x.startsWith('**') ? <strong key={i}>{x.slice(2, -2)}</strong> : x.startsWith('`') ? <code key={i}>{x.slice(1, -1)}</code> : x))

export const Letra = ({ l, chica }) => {
  const I = iconoLinea[l]
  return <span className={`letra${chica ? ' letra-chica' : ''}`} data-linea={l} aria-hidden="true"><I size={chica ? 14 : 20} /></span>
}

export function Pagina({ titulo, sub, volver, volverA, children, ancha, accion, clase }) {
  usarTitulo(titulo)
  usarAltura(true)
  return (
    <div className={`pagina${ancha ? ' ancha' : ''}${clase ? ` ${clase}` : ''}`}>
      {volver && <a className="volver volver-pag" href={volver}><ChevronLeft size={18} aria-hidden="true" />{volverA}</a>}
      <header className="cabeza">
        <div>
          <h1>{titulo}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {accion}
      </header>
      {children}
    </div>
  )
}

/* Hasta tres opciones: control repartido a lo ancho. Más: píldoras que se deslizan. */
export function Pestanas({ valor, cambia, ops, etiqueta }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const c = ref.current
    const a = c?.querySelector('[aria-pressed="true"]')
    if (a && c.scrollWidth > c.clientWidth) c.scrollLeft = a.offsetLeft - (c.clientWidth - a.offsetWidth) / 2
  }, [valor])
  return (
    <div className={`pestanas${ops.length <= 3 ? ' partida' : ''}`} role="group" aria-label={etiqueta} ref={ref}>
      {ops.map(([k, n, extra]) => (
        <button type="button" key={k} aria-pressed={valor === k} onClick={() => cambia(k)}>
          {valor === k && <motion.i layoutId={id} className="marca-p" transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }} />}
          <span>{n}{extra != null && <small>{extra}</small>}</span>
        </button>
      ))}
    </div>
  )
}

/* Pregunta de opción única. alResponder(acierto) se llama una vez. */
export function Pregunta({ p, alResponder, html, num }) {
  const m = useMemo(() => barajarOpciones(p), [p])
  const [e, pon] = useState(-1)
  const T = ({ t }) => (html ? <Html como="span" de={t} /> : <span><Rico t={t} /></span>)
  const listo = e >= 0
  return (
    <fieldset className="pregunta">
      <legend>{num && <span className="num">{num}</span>}<T t={p.q} /></legend>
      <div className="opciones">
        {m.op.map((o, i) => {
          const c = !listo ? '' : i === m.ok ? ' bien' : i === e ? ' mal' : ' otra'
          return (
            <button type="button" key={i} className={`opcion${c}`} disabled={listo} onClick={() => { pon(i); alResponder?.(i === m.ok) }}>
              <T t={o} />
              {listo && i === m.ok && <Check size={20} aria-label="Correcta" />}
              {listo && i === e && i !== m.ok && <X size={20} aria-label="Tu respuesta, incorrecta" />}
            </button>
          )
        })}
      </div>
      {listo && <Nota ok={e === m.ok}>{html ? <Html como="span" de={p.ex} /> : <Rico t={p.ex} />}</Nota>}
    </fieldset>
  )
}

export function Nota({ ok, titulo, children }) {
  return (
    <div className={`nota ${ok ? 'bien' : 'mal'}`} role="status">
      {ok ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
      <div><strong>{titulo || (ok ? 'Correcto.' : 'No es esa.')}</strong> {children}</div>
    </div>
  )
}

export function Pistas({ pistas, sol, alVer }) {
  const [n, pon] = useState(0)
  const quedan = n < pistas.length
  return (
    <div className="pistas">
      {pistas.slice(0, n).map((p, i) => <p key={i}><Lightbulb size={16} aria-hidden="true" /><span>{p}</span></p>)}
      {n > pistas.length && <pre tabIndex={0}><code>{sol}</code></pre>}
      {n <= pistas.length && (quedan || sol) && (
        <button type="button" className="enlace" onClick={() => { pon(n + 1); if (!quedan) alVer?.() }}>{quedan ? (n ? 'Otra pista' : 'Ver una pista') : 'Ver la solución'}</button>
      )}
    </div>
  )
}

/* Respuesta escrita con comprobación. */
export function Respuesta({ comprueba, ex, hecha, alAcertar, etiqueta = 'Tu respuesta', modo = 'text' }) {
  const [v, pon] = useState('')
  const [r, ponR] = useState(null)
  const ok = hecha || r === true
  return (
    <form className="respuesta" onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; const b = comprueba(v); ponR(b); if (b) alAcertar?.() }}>
      {!ok && (
        <div className="fila-campo">
          <input aria-label={etiqueta} placeholder={etiqueta} value={v} onChange={(e) => { pon(e.target.value); ponR(null) }} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done" inputMode={modo} />
          <button type="submit" className="boton">Comprobar</button>
        </div>
      )}
      {r === false && <Nota ok={false} titulo="Todavía no.">Revisa los datos o pide una pista.</Nota>}
      {ok && <Nota ok>{ex}</Nota>}
    </form>
  )
}

export const Avance = ({ v, de, linea, etiqueta }) => (
  <div className="avance" data-linea={linea} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={de} aria-label={etiqueta || 'Avance'}><span style={{ transform: `scaleX(${de ? v / de : 0})` }} /></div>
)

/* Serie de preguntas con resultado al final. */
export function Serie({ preguntas, alTerminar, dibuja, final, html }) {
  const [i, pon] = useState(0)
  const [res, ponRes] = useState([])
  const sig = useRef(null)
  const hecha = res.length > i
  useEffect(() => {
    if (hecha) sig.current?.focus({ preventScroll: true })
  }, [hecha])
  if (i >= preguntas.length) return final(res)
  const p = preguntas[i]
  const listo = (ok) => ponRes((r) => (r.length > i ? r : [...r, ok]))
  return (
    <div className="serie">
      <div className="serie-cab"><Avance v={i + (hecha ? 1 : 0)} de={preguntas.length} /><span>{i + 1} de {preguntas.length}</span></div>
      <div key={i}>{dibuja ? dibuja(p, listo) : <Pregunta p={p} html={html} alResponder={listo} />}</div>
      {hecha && <button type="button" ref={sig} className="boton siguiente" onClick={() => { if (i + 1 === preguntas.length) alTerminar?.(res); pon(i + 1); scrollTo(0, 0) }}>{i + 1 === preguntas.length ? 'Ver resultado' : 'Siguiente'}<ArrowRight size={18} aria-hidden="true" /></button>}
    </div>
  )
}

export function Resultado({ ok, n, res, unidad = 'aciertos', children, otra, mensaje, acciones }) {
  const p = n ? ok / n : 0
  return (
    <section className="resultado">
      <div className="resultado-p">
        <p className="resultado-n"><strong>{ok}</strong> de {n} {unidad}</p>
        {res && <ol className="marcas-r" aria-hidden="true">{res.map((b, i) => <li key={i} data-ok={b || undefined}>{b ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}</li>)}</ol>}
        <p>{mensaje || (p >= 0.9 ? 'Lo dominas. Vuelve en unos días para confirmarlo.' : p >= 0.7 ? 'Buen nivel. Repasa lo que fallaste y repite.' : 'Falta práctica: repasa lo que fallaste y vuelve a intentarlo.')}</p>
        {(acciones || otra) && <div className="botones">{acciones}{otra && <button type="button" className={`boton${acciones ? ' suave' : ''}`} onClick={otra}><RotateCcw size={18} aria-hidden="true" />{acciones ? 'Repetir' : 'Otra ronda'}</button>}</div>}
      </div>
      {children}
    </section>
  )
}
export const Vacio = ({ children }) => <p className="vacio">{children}</p>
