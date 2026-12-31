/* Progreso en localStorage. Nada sale del dispositivo. */
import { useSyncExternalStore } from 'react'
import { FONDO } from './acentos.js'

const CLAVE = 'ruta-ciber'
const VACIO = { v: 1, tema: 'sistema', letra: 'normal', acento: 'dorado', leidas: {}, quiz: {}, cartas: {}, banco: {}, sims: {}, lista: {}, lectura: {}, rapidas: {}, dias: {}, ultima: '' }

export function sanear(x) {
  const r = { ...VACIO }
  if (!x || typeof x !== 'object') return r
  for (const k of Object.keys(VACIO)) if (typeof x[k] === typeof VACIO[k] && x[k] !== null && !Array.isArray(x[k])) r[k] = x[k]
  return r
}
const leer = () => {
  try {
    return sanear(JSON.parse(localStorage.getItem(CLAVE)))
  } catch {
    return { ...VACIO }
  }
}
let estado = leer()
const oyentes = new Set()
const avisa = () => oyentes.forEach((f) => f())

export const obtener = () => estado
export function cambiar(parche) {
  const p = typeof parche === 'function' ? parche(estado) : parche
  estado = { ...estado, ...p }
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado))
  } catch {
    /* Sin espacio o en modo privado: la sesión sigue, pero no se guarda. */
  }
  avisa()
}
export const reemplazar = (x) => cambiar({ ...VACIO, ...sanear(x) })
export const usar = (sel) => sel(useSyncExternalStore((f) => (oyentes.add(f), () => oyentes.delete(f)), obtener))
if (typeof addEventListener === 'function')
  addEventListener('storage', (e) => {
    if (e.key === CLAVE) {
      estado = leer()
      avisa()
    }
  })

const dos = (n) => String(n).padStart(2, '0')
export const dia = (mas = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + mas)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}
const sumaDia = (e) => ({ dias: { ...e.dias, [dia()]: (e.dias[dia()] || 0) + 1 } })

export const marcarLeida = (id, si = true) => cambiar((e) => {
  const leidas = { ...e.leidas }
  if (si) leidas[id] = Date.now()
  else delete leidas[id]
  return { leidas, ...(si ? sumaDia(e) : {}) }
})
/* Hasta dónde se bajó en una lección, en porcentaje. */
export const guardarLectura = (id, p) => { if (p > (estado.lectura[id] || 0)) cambiar((e) => ({ lectura: { ...e.lectura, [id]: p } })) }
export const sumarRapida = (bien) => cambiar((e) => ({ rapidas: { ok: (e.rapidas.ok || 0) + (bien ? 1 : 0), n: (e.rapidas.n || 0) + 1 }, ...sumaDia(e) }))
export const reiniciarRapidas = () => cambiar({ rapidas: {} })
/* Quita claves de una parte (todas, si no se dicen) y devuelve cómo deshacerlo. */
export function quitar(parte, ids) {
  const fuera = {}
  const queda = {}
  for (const [k, v] of Object.entries(estado[parte])) (!ids || ids.includes(k) ? fuera : queda)[k] = v
  cambiar({ [parte]: queda })
  return () => cambiar((e) => ({ [parte]: { ...e[parte], ...fuera } }))
}
export const guardarQuiz = (id, ok, n) => cambiar((e) => ({ quiz: { ...e.quiz, [id]: { ok, n, mejor: Math.max(ok, e.quiz[id]?.mejor ?? e.quiz[id]?.ok ?? 0) } }, ...sumaDia(e) }))
export const simDe = (e, id) => e.sims[id] || {}
export const guardarSim = (id, parche) => cambiar((e) => {
  const s = simDe(e, id)
  return { sims: { ...e.sims, [id]: { ...s, ...(typeof parche === 'function' ? parche(s) : parche) } }, ...sumaDia(e) }
})
export const guardarMarca = (id, valor) => guardarSim(id, (s) => ({ mejor: Math.max(s.mejor || 0, Math.round(valor)), veces: (s.veces || 0) + 1 }))
export const guardarHecha = (id, mision) => guardarSim(id, (s) => ({ hechas: { ...s.hechas, [mision]: 1 } }))

/* Cajas de Leitner: cada acierto aleja el siguiente repaso. */
export const ESPERAS = [0, 1, 3, 7, 16, 35]
/* Si ya la sabías la primera vez, salta el repaso de mañana. */
export const subir = (c) => (c ? Math.min(5, c + 1) : 2)
export const calificarCarta = (id, nota) => cambiar((e) => {
  const c = e.cartas[id]?.c || 0
  const n = nota === 2 ? subir(c) : nota === 1 ? Math.max(1, c) : 1
  return { cartas: { ...e.cartas, [id]: { c: n, v: nota === 0 ? dia() : dia(ESPERAS[n]) } }, ...sumaDia(e) }
})
export const vencidas = (e) => Object.entries(e.cartas).filter(([, c]) => c.v <= dia()).map(([id]) => id)

export const esOscuro = (tema) => tema === 'oscuro' || (tema !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches)
export function aplicarTema({ tema, acento } = estado) {
  const r = document.documentElement
  const oscuro = esOscuro(tema)
  r.classList.toggle('dark', oscuro)
  r.dataset.acento = acento
  document.querySelector('meta[name="theme-color"]').content = oscuro ? FONDO.oscuro : FONDO.claro
}
/* Si el tema es automático, sigue al sistema aunque cambie con la app abierta. */
if (typeof matchMedia === 'function') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { aplicarTema(); avisa() })
