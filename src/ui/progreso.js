/* Cuánto llevas de lectura, pruebas y prácticas, en total o por categoría. No depende de React. */
import { sims } from '../sims/lista.js'
import { claveDe, ruta, porLinea } from './contenido.js'
import { simsDeLinea } from './categorias.js'

export const simHecho = (e, s) => { const x = e.sims[s.id] || {}; return s.total ? Object.keys(x.hechas || {}).length >= s.total : x.mejor != null }
export function resumen(e, linea) {
  const les = (linea ? porLinea[linea] : ruta).map(claveDe)
  const pr = linea ? sims.filter((s) => simsDeLinea[linea].includes(s.id)) : sims
  return [
    { id: 'lectura', n: 'Lectura', v: les.filter((k) => e.leidas[k]).length, de: les.length },
    { id: 'pruebas', n: 'Pruebas', v: les.filter((k) => e.quiz[k]).length, de: les.length },
    { id: 'practicas', n: 'Prácticas', v: pr.filter((s) => simHecho(e, s)).length, de: pr.length },
  ]
}
