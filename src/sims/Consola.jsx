import { useEffect, useRef, useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Hoja } from '../ui/hoja.jsx'

/* Consola compartida por Linux y Cisco, con fila de teclas que el teclado del celular esconde. */
export function Consola({ motor, bienvenida, teclas, alEjecutar, ayudaAlVuelo, etiqueta }) {
  const [salida, ponS] = useState(bienvenida ? [{ t: bienvenida }] : [])
  const [v, pon] = useState('')
  const [pos, ponPos] = useState(null)
  const caja = useRef(null)
  const campo = useRef(null)
  useEffect(() => { caja.current.scrollTop = caja.current.scrollHeight }, [salida])
  const manda = (linea) => {
    const p = motor.indicador()
    const r = motor.ejecutar(linea)
    ponS((s) => (r.limpia ? [] : [...s, { p, c: linea }, ...(r.texto ? [{ t: r.texto, e: r.error }] : [])].slice(-300)))
    ponPos(null)
    alEjecutar?.(linea, r)
  }
  const envia = (e) => { e.preventDefault(); manda(v); pon('') }
  const tab = () => {
    const r = motor.completar(v)
    pon(r.texto)
    if (r.opciones.length) ponS((s) => [...s, { p: motor.indicador(), c: v }, { t: r.opciones.join('  ') }])
  }
  const mueve = (d) => {
    const h = typeof motor.historial === 'function' ? motor.historial() : motor.historial
    const lista = Array.isArray(h) ? h : []
    if (!lista.length) return
    const i = Math.max(0, Math.min(lista.length, (pos ?? lista.length) + d))
    ponPos(i)
    pon(lista[i] || '')
  }
  const inserta = (t) => {
    const c = campo.current
    const [a, b] = [c.selectionStart, c.selectionEnd]
    pon(v.slice(0, a) + t + v.slice(b))
    requestAnimationFrame(() => { c.focus(); c.setSelectionRange(a + t.length, a + t.length) })
  }
  const interroga = () => {
    ponS((s) => [...s, { p: motor.indicador(), c: v + '?' }, { t: motor.ejecutar(v + '?').texto }])
  }
  const tecla = (e) => {
    if (e.key === 'Tab' && !e.shiftKey && v) { e.preventDefault(); tab() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mueve(-1) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); mueve(1) }
    else if (e.key === '?' && ayudaAlVuelo) { e.preventDefault(); interroga() }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); ponS([]) }
  }
  const quieto = (e) => e.preventDefault()
  return (
    <div className="consola" role="group" aria-label={etiqueta}>
      <div className="consola-s" ref={caja} role="log" tabIndex={0} aria-label="Salida" onClick={() => { if (!getSelection().toString()) campo.current.focus({ preventScroll: true }) }}>
        {salida.map((x, i) => (x.c !== undefined ? <pre key={i}><b>{x.p}</b> {x.c}</pre> : <pre key={i} className={x.e ? 'err' : ''}>{x.t}</pre>))}
      </div>
      <form onSubmit={envia}>
        <label><span>{motor.indicador()}</span><input ref={campo} value={v} onChange={(e) => pon(e.target.value)} onKeyDown={tecla} aria-label="Comando" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="send" /></label>
        <div className="teclas" onPointerDown={quieto} onMouseDown={quieto}>
          <button type="button" onClick={tab}>Tab</button><button type="button" onClick={() => mueve(-1)} aria-label="Comando anterior">↑</button><button type="button" onClick={() => mueve(1)} aria-label="Comando siguiente">↓</button>
          {ayudaAlVuelo && <button type="button" onClick={interroga}>?</button>}
          {teclas.map((t) => <button type="button" key={t} onClick={() => inserta(t)}>{t}</button>)}
        </div>
      </form>
    </div>
  )
}

/* Lista de misiones con su estado, en un panel. */
export function Selector({ lista, i, pon, hechas, clave, etiqueta = 'Misión', total }) {
  const [ab, ponAb] = useState(false)
  const n = lista.filter((m, k) => hechas[clave(m, k)]).length
  return (
    <>
      <button type="button" className="selector" aria-haspopup="dialog" onClick={() => ponAb(true)}>
        <span className="selector-t"><small>{etiqueta} {i + 1} · {n} de {total || lista.length} {etiqueta === 'Misión' || etiqueta === 'Captura' ? 'resueltas' : 'resueltos'}</small><strong>{lista[i].titulo}</strong></span>
        <ChevronsUpDown size={20} aria-hidden="true" />
      </button>
      <Hoja abierta={ab} cambia={ponAb} titulo={`Elige ${etiqueta === 'Misión' || etiqueta === 'Captura' ? 'una' : 'un'} ${etiqueta.toLowerCase()}`}>
        <ol className="misiones">{lista.map((m, k) => {
          const h = hechas[clave(m, k)]
          return <li key={k}><button type="button" aria-current={k === i || undefined} onClick={() => { pon(k); ponAb(false) }}><b data-ok={h ? '' : undefined}>{h ? <Check size={16} strokeWidth={3} aria-label="Resuelta" /> : k + 1}</b><span>{m.titulo}</span></button></li>
        })}</ol>
      </Hoja>
    </>
  )
}
export const primera = (lista, hechas, clave) => Math.max(0, lista.findIndex((m, k) => !hechas[clave(m, k)]))
export function Seguir({ i, n, pon }) {
  if (i + 1 >= n) return <p className="tenue">Era la última. Puedes repetir cualquiera desde la lista.</p>
  return <button type="button" className="boton" onClick={() => pon(i + 1)}>Siguiente</button>
}
