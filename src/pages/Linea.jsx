import { ArrowRight, BookOpen, ListChecks, FlaskConical, Check, Shuffle } from 'lucide-react'
import { lineaPorId, lineas } from '../data/lineas.js'
import { porLinea, claveDe } from '../ui/contenido.js'
import { usar } from '../ui/almacen.js'
import { iconoLeccion, iconoLinea, iconoMazo, lineaMazo, simsDeLinea } from '../ui/categorias.js'
import { mazos } from '../data/tarjetas.js'
import { Pestanas } from '../ui/piezas.jsx'
import { Portada, TiraCategorias, TarjetaLeccion, TarjetaSim, Fila } from '../ui/biblioteca.jsx'
import { usarAltura, usarTitulo, ir } from '../ui/ruta.js'
import { resumen } from '../ui/progreso.js'
import { Barras, Reinicio, limpiar } from '../ui/reinicio.jsx'

export const Nota = ({ q }) => (q ? <span className="nota-q" data-ok={(q.mejor ?? q.ok) === q.n || undefined}>{q.mejor ?? q.ok}/{q.n}</span> : <span className="nota-q nueva">Hacer</span>)

export default function Linea({ id, vista = 'lecciones' }) {
  const l = lineaPorId[id]
  const e = usar((x) => x)
  usarTitulo(l.nombre)
  usarAltura(true)
  const les = porLinea[id]
  const n = les.filter((x) => e.leidas[claveDe(x)]).length
  const sig = les.find((x) => !e.leidas[claveDe(x)])
  const otra = lineas[lineas.indexOf(l) + 1]
  const mz = mazos.filter((m) => lineaMazo[m.id] === id)
  const claves = les.map(claveDe)
  const dadas = les.filter((x) => e.quiz[claveDe(x)]).length
  return (
    <article data-linea={id}>
      <TiraCategorias actual={id} />
      <div className="pagina ancha biblio">
        <header className="cat-cab">
          <Portada l={id} />
          <h1>{l.nombre}</h1>
          <p>{l.resumen}</p>
          <Barras datos={resumen(e, id)} />
          {sig && <a className="boton" href={`#/tema/${claveDe(sig)}`}>{n ? 'Continuar' : 'Empezar'}: {sig.titulo}<ArrowRight size={18} aria-hidden="true" /></a>}
        </header>
        <Pestanas etiqueta="Contenido" valor={vista} cambia={(x) => ir(`/linea/${id}${x === 'lecciones' ? '' : '/' + x}`, true)} ops={[['lecciones', <><BookOpen size={18} aria-hidden="true" />Lecciones</>], ['pruebas', <><ListChecks size={18} aria-hidden="true" />Pruebas</>], ['practicar', <><FlaskConical size={18} aria-hidden="true" />Practicar</>]]} />
        {vista === 'pruebas' ? (
          <section>
            <Fila icono={Shuffle} linea={id} href={`#/prueba/${id}`} titulo={`Prueba general de ${l.nombre}`} sub="10 preguntas mezcladas de toda la categoría" fin={<Nota q={e.quiz[id]} />} />
            <div className="titulo-fila"><h2>Por lección</h2><Reinicio limpia={() => limpiar(`Pruebas de ${l.nombre} en cero`, [['quiz', [id, ...claves]]])} hay={!!dadas || !!e.quiz[id]} texto="Borrar pruebas" /></div>
            <div className="rejilla dos">{les.map((x) => <Fila key={x.id} icono={iconoLeccion[claveDe(x)]} linea={id} href={`#/prueba/${claveDe(x)}`} titulo={x.titulo} sub={`${x.preguntas} preguntas`} fin={<Nota q={e.quiz[claveDe(x)]} />} />)}</div>
          </section>
        ) : vista === 'practicar' ? (
          <section>
            <div className="titulo-fila"><h2>Simuladores</h2><Reinicio limpia={() => limpiar(`Prácticas de ${l.nombre} en cero`, [['sims', simsDeLinea[id]]])} hay={simsDeLinea[id].some((s) => e.sims[s])} texto="Borrar prácticas" /></div>
            <div className="rejilla simus">{simsDeLinea[id].map((s) => <TarjetaSim key={s} id={s} />)}</div>
            {mz.length > 0 && <><h2>Tarjetas</h2><div className="rejilla dos">{mz.map((m) => <Fila key={m.id} icono={iconoMazo[m.id]} linea={id} href={`#/repaso/${m.id}`} titulo={m.n} sub={`${m.cartas.length} tarjetas`} />)}</div></>}
          </section>
        ) : (
          <section>
            <div className="titulo-fila"><h2>Lecciones</h2><Reinicio limpia={() => limpiar(`Lecturas de ${l.nombre} en cero`, [['leidas', claves], ['lectura', claves]])} hay={claves.some((k) => e.leidas[k] || e.lectura[k])} texto="Borrar lecturas" /></div>
            <div className="rejilla lecs">{les.map((x) => <TarjetaLeccion key={x.id} l={x} sig={x === sig} />)}</div>
            {otra && <Fila icono={n === les.length ? Check : iconoLinea[otra.id]} linea={otra.id} href={`#/linea/${otra.id}`} titulo={`Sigue con ${otra.nombre}`} sub={otra.resumen} />}
          </section>
        )}
      </div>
    </article>
  )
}
