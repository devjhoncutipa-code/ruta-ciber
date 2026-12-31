import { mazos, cartaPorId } from '../data/tarjetas.js'
import { lineas } from '../data/lineas.js'
import { usar } from '../ui/almacen.js'
import { resumen } from '../ui/progreso.js'
import { Avance, Letra, Pagina } from '../ui/piezas.jsx'
import { Barras, Reinicio, limpiar } from '../ui/reinicio.jsx'

const TODO = [['leidas'], ['lectura'], ['quiz'], ['sims'], ['cartas'], ['banco'], ['lista'], ['rapidas']]
export default function Progreso() {
  const e = usar((x) => x)
  const [lec, pru, pra] = resumen(e)
  const { ok = 0, n = 0 } = e.rapidas
  const firmes = Object.values(e.cartas).filter((c) => c.c >= 4).length
  const filas = [
    { ...lec, d: 'Lecciones leídas hasta el final', hay: lec.v || Object.keys(e.lectura).length, limpia: () => limpiar('Lecturas en cero', [['leidas'], ['lectura']]) },
    { ...pru, d: 'Lecciones con su prueba hecha', hay: Object.keys(e.quiz).length, limpia: () => limpiar('Pruebas en cero', [['quiz']]) },
    { ...pra, d: 'Simuladores terminados', hay: Object.keys(e.sims).length, limpia: () => limpiar('Prácticas en cero', [['sims']]) },
    { id: 'tarjetas', n: 'Tarjetas', d: `Dominadas, de ${mazos.length} mazos`, v: firmes, de: Object.keys(cartaPorId).length, hay: Object.keys(e.cartas).length, limpia: () => limpiar('Tarjetas en cero', [['cartas']]) },
    { id: 'rapidas', n: 'Preguntas rápidas', d: 'Aciertos en el inicio', v: ok, de: n, hay: n, limpia: () => limpiar('Preguntas rápidas en cero', [['rapidas']]) },
  ]
  const hay = TODO.some(([k]) => Object.keys(e[k]).length)
  return (
    <Pagina titulo="Tu progreso" sub="Lo que llevas leído, probado y practicado. Puedes empezar de cero en cada parte." ancha accion={<Reinicio limpia={() => limpiar('Todo en cero', TODO)} hay={hay} texto="Borrar todo" />}>
      <section><h2>En total</h2>
        <ul className="prog">{filas.map((x) => (
          <li key={x.id}><div><strong>{x.n}</strong><small>{x.d}</small></div><Avance v={x.v} de={x.de} etiqueta={x.n} /><b>{x.v} de {x.de}</b><Reinicio limpia={x.limpia} hay={!!x.hay} texto="Borrar" /></li>
        ))}</ul>
      </section>
      <section><h2>Por categoría</h2>
        <ul className="prog-cat">{lineas.map((l) => <li key={l.id} data-linea={l.id}><a href={`#/linea/${l.id}`}><Letra l={l.id} /><strong>{l.nombre}</strong></a><Barras datos={resumen(e, l.id)} /></li>)}</ul>
      </section>
    </Pagina>
  )
}
