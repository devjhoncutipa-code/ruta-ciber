import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, Pause, RotateCcw, X } from 'lucide-react'
import preguntas from 'virtual:preguntas'
import { lineas } from '../data/lineas.js'
import { barajar, barajarOpciones } from '../engines/azar.js'
import { cortoLinea, iconoLinea } from './categorias.js'
import { usar, sumarRapida, reiniciarRapidas } from './almacen.js'
import { Html } from './piezas.jsx'

/* Solo las que caben sin cambiar el alto del recuadro. */
const largo = (h) => h.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, 'x').length
export const cortas = preguntas.filter((p) => largo(p.q) <= 100 && p.op.every((o) => largo(o) <= 50) && largo(p.ex) <= 180)

/* Un mazo por tema: el tema sale al azar, sin repetir el anterior, y ninguna pregunta vuelve hasta agotar su mazo. */
const mazos = {}
let previo = ''
function saca() {
  const temas = lineas.map((l) => l.id).filter((l) => l !== previo)
  previo = temas[Math.floor(Math.random() * temas.length)]
  if (!mazos[previo]?.length) mazos[previo] = barajar(cortas.filter((p) => p.linea === previo))
  return mazos[previo].pop()
}

export function Rapidas() {
  const [p, ponP] = useState(saca)
  const [r, ponR] = useState(-1)
  const [quieta, ponQuieta] = useState(false)
  const { ok = 0, n = 0 } = usar((e) => e.rapidas)
  const boton = useRef(null)
  const m = useMemo(() => barajarOpciones(p), [p])
  const I = iconoLinea[p.linea]
  const lista = r >= 0
  const bien = r === m.ok
  /* Si se cambia de pestaña, espera a que vuelvas. */
  useEffect(() => {
    const f = () => document.hidden && ponQuieta(true)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])
  const otra = () => { ponP(saca()); ponR(-1); ponQuieta(false) }
  const responde = (i) => { ponR(i); sumarRapida(i === m.ok); boton.current.focus({ preventScroll: true }) }
  return (
    <div className="rap" data-linea={p.linea} role="group" aria-label="Preguntas rápidas">
      <div className="rap-cab"><strong><I size={20} aria-hidden="true" />{cortoLinea[p.linea]}</strong><span>{n ? `${ok} de ${n} bien` : 'Pregunta rápida'}</span></div>
      <div className="rap-c">
        <Html como="h2" de={p.q} key={p.id} />
        {lista ? (
          <div className="rap-r" role="status">
            <div className="rap-b">
              {!bien && <p data-no=""><X size={22} strokeWidth={3} aria-hidden="true" /><span><small>Tu respuesta</small><Html como="b" de={m.op[r]} /></span></p>}
              <p><Check size={22} strokeWidth={3} aria-hidden="true" /><span><small>{bien ? '¡Correcto!' : 'La correcta'}</small><Html como="b" de={m.op[m.ok]} /></span></p>
            </div>
            <div className="rap-ex"><Html como="p" de={p.ex} /><p className="rap-mas"><a href={`#/tema/${p.leccion}`}>Ver la lección</a>{!quieta && <button type="button" onClick={() => ponQuieta(true)}><Pause size={16} aria-hidden="true" />Leer con calma</button>}</p></div>
          </div>
        ) : (
          <div className="rap-op">{m.op.map((o, i) => <button type="button" key={i} onClick={() => responde(i)}><b aria-hidden="true">{'ABCD'[i]}</b><Html como="span" de={o} /></button>)}</div>
        )}
      </div>
      {/* Al vaciarse la barra pasa a la siguiente. Si se piden menos animaciones, solo avanza con el botón. */}
      <div className="rap-t" aria-hidden="true">{lista && !quieta && <i style={{ animationDuration: bien ? '7s' : '14s' }} onAnimationEnd={otra} />}</div>
      <div className="rap-pie">
        <button type="button" className="boton" ref={boton} onClick={otra}>{lista ? 'Siguiente' : 'Otra pregunta'}<ArrowRight size={18} aria-hidden="true" /></button>
        <button type="button" className="rap-re" onClick={() => { reiniciarRapidas(); otra() }}><RotateCcw size={18} aria-hidden="true" />Reiniciar</button>
      </div>
    </div>
  )
}
