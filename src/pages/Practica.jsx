import { useState } from 'react'
import { Pagina, Pestanas } from '../ui/piezas.jsx'
import { Bloque, RenglonSim } from '../ui/biblioteca.jsx'
import { gruposSims } from '../sims/lista.js'

export default function Practica() {
  const [g, pon] = useState('todos')
  return (
    <Pagina titulo="Simuladores" sub="Casos inventados en tu propio dispositivo: no tocas ningún sistema real." ancha clase="taller">
      <Pestanas etiqueta="Tipo" valor={g} cambia={pon} ops={[['todos', 'Todos'], ...gruposSims.map((x) => [x.n, x.corto])]} />
      {gruposSims.filter((x) => g === 'todos' || g === x.n).map((x) => (
        <Bloque key={x.n} titulo={x.n} texto={x.d}><ul className="renglones">{x.ids.map((id) => <RenglonSim key={id} id={id} />)}</ul></Bloque>
      ))}
    </Pagina>
  )
}
