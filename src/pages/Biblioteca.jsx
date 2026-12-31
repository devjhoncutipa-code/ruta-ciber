import { lineas } from '../data/lineas.js'
import { usar } from '../ui/almacen.js'
import { Pagina } from '../ui/piezas.jsx'
import { Portada } from '../ui/biblioteca.jsx'
import { resumen } from '../ui/progreso.js'
import { Barras } from '../ui/reinicio.jsx'

export default function Biblioteca() {
  const e = usar((x) => x)
  return (
    <Pagina titulo="Biblioteca" sub="Elige una categoría. Dentro están sus lecciones, sus pruebas y su práctica." ancha>
      <section><div className="titulo-fila"><h2>Lo que llevas</h2><a href="#/progreso">Ver todo tu progreso</a></div><Barras datos={resumen(e)} /></section>
      <section><h2>Categorías</h2>
        <ul className="web-cat">{lineas.map((l) => { const [lec] = resumen(e, l.id); return <li key={l.id}><a href={`#/linea/${l.id}`} data-linea={l.id}><Portada l={l.id} /><span><strong>{l.nombre}</strong><span>{l.resumen}</span><small>{lec.v ? `${lec.v} de ${lec.de} leídas` : `${lec.de} lecciones`}</small></span></a></li> })}</ul>
      </section>
    </Pagina>
  )
}
