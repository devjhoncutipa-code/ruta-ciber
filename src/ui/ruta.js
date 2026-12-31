import { useEffect, useState, startTransition } from 'react'

const leer = () => (typeof location === 'undefined' ? '' : location.hash.slice(1) || '/')
const oyentes = new Set()
const alturas = new Map()
let previa = leer()
let nueva = false

if (typeof addEventListener === 'function') {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('a[href^="#/"]')) nueva = true
  }, true)
  addEventListener('scroll', () => alturas.set(previa, scrollY), { passive: true })
  addEventListener('hashchange', () => {
    if (nueva) alturas.delete(leer())
    nueva = false
    previa = leer()
    oyentes.forEach((f) => f())
  })
}
export const ir = (a, reemplaza) => {
  nueva = true
  if (reemplaza) location.replace('#' + a)
  else location.hash = a
}
/* Como transición: la página actual sigue visible hasta que la nueva está lista. */
export const usarRuta = () => {
  const [r, pon] = useState(leer)
  useEffect(() => {
    const f = () => startTransition(() => pon(leer()))
    oyentes.add(f)
    f()
    return () => oyentes.delete(f)
  }, [])
  return r.split('?')[0].split('/').filter(Boolean).map((x) => {
    try {
      return decodeURIComponent(x)
    } catch {
      return x
    }
  })
}
/* Al volver atrás recupera la altura; en una página nueva empieza arriba o en su sección. */
export function usarAltura(lista, seccion) {
  useEffect(() => {
    if (!lista) return
    const el = seccion && document.getElementById(seccion)
    if (el) el.scrollIntoView()
    else scrollTo(0, alturas.get(previa) || 0)
  }, [lista, seccion])
}
export function usarTitulo(t) {
  useEffect(() => {
    document.title = t ? `${t} · Ruta Ciber` : 'Ruta Ciber'
  }, [t])
}
