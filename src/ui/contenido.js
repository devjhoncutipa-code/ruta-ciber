import ruta from 'virtual:ruta'
import { lineas } from '../data/lineas.js'
export { ruta }
export const claveDe = (l) => `${l.linea}/${l.id}`
export const leccionPorClave = Object.fromEntries(ruta.map((l) => [claveDe(l), l]))
export const porLinea = Object.fromEntries(lineas.map((l) => [l.id, ruta.filter((x) => x.linea === l.id)]))
const archivos = import.meta.glob('../../content/{redes,fundamentos,sistemas,soc,herramientas,entrevista}/*.md')
const cargas = Object.fromEntries(Object.entries(archivos).map(([r, f]) => {
  const [l, n] = r.split('/').slice(-2)
  return [`${l}/${n.replace(/^\d+-|\.md$/g, '')}`, f]
}))
export const cargarLeccion = (clave) => (cargas[clave] ? cargas[clave]().then((m) => m.default) : Promise.reject(new Error('no existe')))
export const siguienteParada = (leidas) => ruta.find((l) => !leidas[claveDe(l)])
