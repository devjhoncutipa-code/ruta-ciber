import { useState } from 'react'
import { ArrowRight, BookOpen, LayoutGrid, Check, X, ChevronDown, Target } from 'lucide-react'
import preguntas from 'virtual:preguntas'
import { lineaPorId } from '../data/lineas.js'
import { ruta, claveDe, leccionPorClave } from '../ui/contenido.js'
import { cortoLinea } from '../ui/categorias.js'
import { guardarQuiz, marcarLeida, obtener, usar } from '../ui/almacen.js'
import { Reinicio, limpiar } from '../ui/reinicio.jsx'
import { Pagina, Serie, Resultado, Html } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'

/* Prueba de una lección (todas sus preguntas) o de una categoría (10 mezcladas). */
export default function Prueba({ linea, id }) {
  const clave = id ? `${linea}/${id}` : linea
  const armar = () => (id ? preguntas.filter((p) => p.leccion === clave) : barajar(preguntas.filter((p) => p.linea === linea)).slice(0, 10))
  const [q, ponQ] = useState(armar)
  const [vuelta, ponV] = useState(0)
  const [parcial, ponP] = useState(false)
  const meta = leccionPorClave[clave]
  const hay = usar((e) => !!e.quiz[clave])
  const nombre = lineaPorId[linea].nombre
  const sig = id && ruta[ruta.findIndex((x) => claveDe(x) === clave) + 1]
  const empieza = (l, solo) => { ponQ(l); ponP(solo); ponV(vuelta + 1); scrollTo(0, 0) }
  const termina = (r) => {
    if (parcial) return
    guardarQuiz(clave, r.filter(Boolean).length, r.length)
    if (id && !obtener().leidas[clave]) marcarLeida(clave)
  }
  return (
    <div data-linea={linea}>
      <Pagina titulo={meta ? meta.titulo : nombre} sub={parcial ? 'Solo las que fallaste' : id ? 'Prueba de la lección' : 'Prueba general: 10 preguntas mezcladas'} volver={id ? `#/tema/${clave}` : `#/linea/${linea}/pruebas`} volverA={id ? 'Lección' : 'Pruebas'} accion={<Reinicio reinicia={() => empieza(armar(), false)} limpia={() => { limpiar('Resultado borrado', [['quiz', [clave]]]); empieza(armar(), false) }} hay={hay} />}>
        <Serie key={vuelta} preguntas={q} html alTerminar={termina} final={(r) => {
          const ok = r.filter(Boolean).length
          const mal = q.filter((_, i) => !r[i])
          return (
            <Resultado ok={ok} n={r.length} res={r} otra={() => empieza(armar(), false)} mensaje={parcial ? (mal.length ? 'Quedan algunas por afirmar. Lee la explicación e inténtalo otra vez.' : 'Corregiste todo lo que habías fallado.') : undefined}
              acciones={<>
                {mal.length > 0 ? <button type="button" className="boton" onClick={() => empieza(mal, true)}><Target size={18} aria-hidden="true" />Practicar {mal.length === 1 ? 'la que fallé' : `las ${mal.length} que fallé`}</button> : sig ? <a className="boton" href={`#/tema/${claveDe(sig)}`}>Siguiente lección<ArrowRight size={18} aria-hidden="true" /></a> : null}
                <a className="boton suave" href={`#/linea/${linea}`}><LayoutGrid size={18} aria-hidden="true" />Menú de {cortoLinea[linea]}</a>
                {id && <a className="boton suave" href={`#/tema/${clave}`}><BookOpen size={18} aria-hidden="true" />Ver lección</a>}
              </>}>
              <h2>Tus respuestas</h2>
              <div className="banco">{q.map((p, i) => (
                <details key={p.id} open={!r[i]}>
                  <summary className="con-marca"><b data-ok={r[i] || undefined}>{r[i] ? <Check size={16} strokeWidth={3} aria-label="Bien" /> : <X size={16} strokeWidth={3} aria-label="Mal" />}</b><Html como="span" de={p.q} /><ChevronDown size={18} aria-hidden="true" /></summary>
                  <div className="prosa chica"><p><strong>Respuesta: <Html como="span" de={p.op[p.ok]} /></strong></p><Html como="p" de={p.ex} />{!id && <p><a href={`#/tema/${p.leccion}`}>{leccionPorClave[p.leccion].titulo}</a></p>}</div>
                </details>
              ))}</div>
              {mal.length > 0 && sig && <a className="boton suave" href={`#/tema/${claveDe(sig)}`}>Seguir con {sig.titulo}<ArrowRight size={18} aria-hidden="true" /></a>}
            </Resultado>
          )
        }} />
      </Pagina>
    </div>
  )
}
