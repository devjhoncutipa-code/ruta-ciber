import { useState } from 'react'
import { crearTerminal, misionesTerminal, aciertaTerminal } from '../engines/terminal.js'
import { usar, simDe, guardarHecha } from '../ui/almacen.js'
import { Respuesta, Pistas } from '../ui/piezas.jsx'
import { Consola, Selector, primera, Seguir } from './Consola.jsx'

const cl = (m, k) => k
export default function Terminal() {
  const [t] = useState(crearTerminal)
  const h = usar((e) => simDe(e, 'terminal').hechas) || {}
  const [i, pon] = useState(() => primera(misionesTerminal, h, cl))
  const m = misionesTerminal[i]
  return (
    <div className="mesa banda">
      <section className="mision"><div>
        <Selector lista={misionesTerminal} i={i} pon={pon} hechas={h} clave={cl} />
        <p className="consigna">{m.pregunta}</p></div><div>
        <Respuesta key={i} comprueba={(x) => aciertaTerminal(m, x)} ex={m.ex} hecha={h[i]} alAcertar={() => guardarHecha('terminal', i)} />
        {h[i] ? <Seguir i={i} n={misionesTerminal.length} pon={pon} /> : <Pistas key={`p${i}`} pistas={m.pistas} sol={m.sol} />}
      </div></section>
      <Consola motor={t} etiqueta="Terminal de web01" bienvenida={'Copia forense de web01 (simulada). Escribe «help» para ver los comandos\no «man grep» para la ayuda de uno.'} teclas={['|', '/', '-', '"', "'", '$', '*', '>']} />
    </div>
  )
}
