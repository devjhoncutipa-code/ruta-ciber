import { useEffect, useRef, useState } from 'react'
import { MessageCircle, TriangleAlert, BookOpen, SquareTerminal, Check, ChevronLeft, ArrowLeft, ArrowRight, ListChecks, LayoutGrid, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { lineaPorId } from '../data/lineas.js'
import { cargarLeccion, porLinea, claveDe, leccionPorClave, ruta } from '../ui/contenido.js'
import { usar, obtener, marcarLeida, guardarLectura, quitar, cambiar } from '../ui/almacen.js'
import { simPorId } from '../sims/lista.js'
import { simDeLeccion } from '../ui/categorias.js'
import { Html } from '../ui/piezas.jsx'
import { Portada, Fila } from '../ui/biblioteca.jsx'
import { Widget } from '../ui/widgets.jsx'
import { usarAltura, usarTitulo } from '../ui/ruta.js'

const CAJA = { entrevista: [MessageCircle, 'En la entrevista'], ojo: [TriangleAlert, 'Ojo'], dato: [BookOpen, 'Dato'], practica: [SquareTerminal, 'Practica'] }
function Caja({ s }) {
  const [I, n] = CAJA[s.tipo]
  return (
    <aside className="caja" data-tipo={s.tipo}>
      <p className="caja-t"><I size={20} aria-hidden="true" /><span className="solo-lector">{n}: </span><Html como="strong" de={s.titulo || n} /></p>
      <Html de={s.html} />
    </aside>
  )
}

/* Lo que sigue al terminar de leer: prueba, simulador y navegación. */
function Cierre({ clave, meta, leida, ant, sig }) {
  const q = usar((e) => e.quiz[clave])
  const sim = simPorId[simDeLeccion[clave]]
  const marca = () => {
    marcarLeida(clave, !leida)
    if (leida) quitar('lectura', [clave])
    if (!leida) toast.success('Lección leída', { description: q || !meta.preguntas ? undefined : 'Compruébala con su prueba.' })
  }
  return (
    <section className="cierre" aria-labelledby="cierre">
      <h2 id="cierre">Terminaste de leer. ¿Qué sigue?</h2>
      {meta.preguntas > 0 && (
        <a className="a-prueba" href={`#/prueba/${clave}`}>
          <ListChecks size={28} aria-hidden="true" />
          <span><strong>{q ? 'Repetir la prueba' : 'Hacer la prueba'}</strong><span>{q ? `Tu mejor resultado: ${q.mejor ?? q.ok} de ${q.n}` : `${meta.preguntas} preguntas con explicación y resultado`}</span></span>
          <i><ArrowRight size={20} aria-hidden="true" /></i>
        </a>
      )}
      {sim && <Fila icono={sim.icono} linea={meta.linea} href={`#/practica/${sim.id}`} titulo={`Practicar: ${sim.n}`} sub={sim.d} />}
      <button type="button" className="boton suave marcar" aria-pressed={leida} onClick={marca}><Check size={18} aria-hidden="true" />{leida ? 'Leída' : 'Marcar como leída'}</button>
      <nav className="vecinas" aria-label="Otras lecciones">
        {ant ? <a href={`#/tema/${claveDe(ant)}`} aria-label={`Anterior: ${ant.titulo}`}><ArrowLeft size={18} aria-hidden="true" /><span>Anterior</span></a> : <span />}
        <a href={`#/linea/${meta.linea}`}><LayoutGrid size={18} aria-hidden="true" /><span>Lecciones</span></a>
        {sig ? <a href={`#/tema/${claveDe(sig)}`} aria-label={`Siguiente: ${sig.titulo}`}><span>Siguiente</span><ArrowRight size={18} aria-hidden="true" /></a> : <span />}
      </nav>
    </section>
  )
}

export default function Leccion({ linea, id, seccion }) {
  const clave = `${linea}/${id}`
  const meta = leccionPorClave[clave]
  const [l, pon] = useState(null)
  const [error, ponE] = useState(false)
  const prosa = useRef(null)
  const leida = usar((e) => !!e.leidas[clave])
  const visto = usar((e) => e.lectura[clave]) || 0
  usarTitulo(meta.titulo)
  useEffect(() => {
    let vivo = true
    pon(null)
    ponE(false)
    cargarLeccion(clave).then((x) => vivo && pon(x), () => vivo && ponE(true))
    cambiar({ ultima: clave })
    return () => { vivo = false }
  }, [clave])
  const lista = l && l.id === id && l.linea === linea ? l : null
  usarAltura(lista, seccion)
  const les = porLinea[linea]
  const n = les.findIndex((x) => x.id === id)
  const g = ruta.findIndex((x) => claveDe(x) === clave)
  const [ant, sig] = [ruta[g - 1], ruta[g + 1]]
  /* Guarda por dónde vas y, al llegar al final, la marca como leída una sola vez. */
  useEffect(() => {
    if (!lista) return
    let hecha = false
    const f = () => {
      const fin = document.getElementById('cierre')?.getBoundingClientRect().top
      if (fin === undefined || hecha || scrollY < 40) return
      const ini = prosa.current.getBoundingClientRect().top
      const p = Math.min(100, Math.floor(((innerHeight - ini) / (fin - ini)) * 10) * 10)
      guardarLectura(clave, p)
      if (p < 100) return
      hecha = true
      if (!obtener().leidas[clave]) { marcarLeida(clave); toast.success('Lección leída') }
    }
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [lista])
  return (
    <article data-linea={linea}>
      <div className="leido" aria-hidden="true" />
      <header className="letrero"><div className="letrero-in">
        <Portada l={linea} />
        <a className="volver volver-pag" href={`#/linea/${linea}`}><ChevronLeft size={18} aria-hidden="true" />{lineaPorId[linea].nombre}</a>
        <h1>{meta.titulo}</h1>
        <p>{meta.resumen}</p>
        <div className="datos-lec"><span><BookOpen size={16} aria-hidden="true" />{n + 1} de {les.length}</span><span><Clock size={16} aria-hidden="true" />{meta.minutos} min</span>{(leida || visto > 0) && <span><Check size={16} aria-hidden="true" />{leida ? 'Leída' : `Leído ${visto} %`}</span>}{meta.preguntas > 0 && <a href={`#/prueba/${clave}`}><ListChecks size={16} aria-hidden="true" />Prueba de {meta.preguntas}</a>}</div>
      </div></header>
      <div className="lectura">
        <div className="prosa" ref={prosa}>
          {error && <p className="vacio">No se pudo abrir la lección. Revisa tu conexión y <button type="button" className="enlace" onClick={() => location.reload()}>recarga la página</button>.</p>}
          {!lista && !error && <div className="cargando" role="status"><span className="solo-lector">Cargando</span></div>}
          {lista?.segmentos.map((s, i) => (s.t === 'html' ? <Html key={i} de={s.html} /> : s.t === 'caja' ? <Caja key={i} s={s} /> : <Widget key={i} nombre={s.nombre} />))}
          {lista && <Cierre clave={clave} meta={meta} leida={leida} ant={ant} sig={sig} />}
        </div>
      </div>
    </article>
  )
}
