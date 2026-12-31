import { useMemo, useReducer, useState } from 'react'
import { Check, Circle } from 'lucide-react'
import { misionesIos, abrirMision, crearIos } from '../engines/ios.js'
import { usar, simDe, guardarHecha } from '../ui/almacen.js'
import { Pistas, Nota } from '../ui/piezas.jsx'
import { Consola, Selector, primera, Seguir } from './Consola.jsx'

const libre = { id: 'libre', titulo: 'Práctica libre', contexto: 'Un switch de 24 puertos sin configurar. Prueba lo que quieras: nada se rompe.', tareas: [], sol: [], ex: '' }
const todas = [...misionesIos, libre]
const cl = (m) => m.id
export default function Cisco() {
  const h = usar((e) => simDe(e, 'cisco').hechas) || {}
  const [i, pon] = useState(() => primera(misionesIos, h, cl))
  const [vuelta, ponV] = useState(0)
  const [, pinta] = useReducer((x) => x + 1, 0)
  const m = todas[i]
  const k = useMemo(() => (m.previo ? abrirMision(m) : crearIos()), [m, vuelta])
  const est = m.tareas.map((t) => t.ok(k.estado()))
  const lista = est.length > 0 && est.every(Boolean)
  return (
    <div className="mesa banda">
      <section className="mision"><div>
        <Selector lista={todas} i={i} pon={pon} hechas={h} clave={cl} total={misionesIos.length} />
        <p className="consigna">{m.contexto}</p>
        {lista && <><Nota ok titulo="Misión completa.">{m.ex}</Nota><Seguir i={i} n={misionesIos.length} pon={pon} /></>}
        {!lista && m.sol.length > 0 && <Pistas key={m.id} pistas={['En cualquier punto escribe ? para ver qué sigue. Puedes abreviar: «conf t», «int g0/1».', 'Revisa tu avance con «show running-config». Desde configuración: «do show running-config».']} sol={m.sol.join('\n')} />}
        <button type="button" className="enlace" onClick={() => ponV(vuelta + 1)}>Reiniciar el switch</button></div>
        <ul className="tareas">{m.tareas.map((t, n) => <li key={t.texto} data-ok={est[n] || undefined}>{est[n] ? <Check size={18} aria-label="Hecha" /> : <Circle size={18} aria-label="Pendiente" />}<span>{t.texto}</span></li>)}</ul>
      </section>
      <Consola key={`${m.id}${vuelta}`} motor={k} etiqueta="Consola del switch" ayudaAlVuelo teclas={['show ', 'no ', 'do ', '-', '/', '#']} bienvenida={'Consola simulada de Cisco IOS. Empieza con «enable».'} alEjecutar={() => { pinta(); if (m.tareas.length && m.tareas.every((t) => t.ok(k.estado()))) guardarHecha('cisco', m.id) }} />
    </div>
  )
}
