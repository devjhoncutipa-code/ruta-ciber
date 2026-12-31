import { Eraser, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { quitar } from './almacen.js'
import { Avance } from './piezas.jsx'

/* Borra al momento y deja deshacer: así no hace falta preguntar antes. partes: [['quiz', ids], …]; sin ids, todo. */
export function limpiar(texto, partes) {
  const vuelve = partes.map(([k, ids]) => quitar(k, ids))
  toast(texto, { action: { label: 'Deshacer', onClick: () => vuelve.forEach((f) => f()) } })
}

export function Reinicio({ reinicia, limpia, hay = true, texto = 'Borrar resultado' }) {
  return (
    <div className="reinicio">
      {reinicia && <button type="button" onClick={reinicia}><RotateCcw size={18} aria-hidden="true" />Reiniciar</button>}
      {limpia && <button type="button" onClick={limpia} disabled={!hay}><Eraser size={18} aria-hidden="true" />{texto}</button>}
    </div>
  )
}

export const Barras = ({ datos }) => (
  <dl className="barras">{datos.map((x) => <div key={x.id}><dt>{x.n}</dt><dd>{x.v} de {x.de}</dd><Avance v={x.v} de={x.de} etiqueta={x.n} /></div>)}</dl>
)
