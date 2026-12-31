import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Search, X } from 'lucide-react'
import { ir } from './ruta.js'

/* Se abre desde cualquier parte: abrirBusca('kerberos'). */
const oyentes = new Set()
export const abrirBusca = (q = '') => oyentes.forEach((f) => f(q))
/* El índice y los textos se cargan la primera vez. */
let motor = null
const cargar = () => (motor ||= Promise.all([import('../engines/busqueda.js'), import('virtual:busqueda'), import('virtual:banco'), import('../sims/lista.js')])
  .then(([b, s, k, l]) => ({ ...b, buscar: b.crearBuscador({ secciones: s.default, banco: k.default, sims: l.sims }) }))
  .catch((e) => { motor = null; throw e }))

export function Buscador() {
  const [abierto, ponA] = useState(false)
  const [q, ponQ] = useState('')
  const [tipo, ponTipo] = useState('')
  const [m, ponM] = useState(null)
  const [fallo, ponF] = useState(false)
  const [i, ponI] = useState(0)
  const [tope, ponTope] = useState(30)
  const campo = useRef(null)
  const lista = useRef(null)
  /* El botón Atrás del celular cierra el buscador en vez de salir de la página. */
  const enHistorial = useRef(false)

  const abre = useCallback((x) => {
    ponQ(x); ponTipo(''); ponI(0); ponTope(30); ponF(false); ponA(true)
    cargar().then(ponM, () => ponF(true))
    if (!enHistorial.current) { history.pushState({ busca: 1 }, ''); enHistorial.current = true }
  }, [])
  const cierra = useCallback(() => { ponA(false); if (enHistorial.current) { enHistorial.current = false; history.back() } }, [])
  useEffect(() => {
    oyentes.add(abre)
    const vuelve = () => { if (enHistorial.current) { enHistorial.current = false; ponA(false) } }
    const tecla = (e) => {
      const k = e.key.toLowerCase()
      const escribe = e.target.closest?.('input, textarea, select, [contenteditable]')
      if (((e.ctrlKey || e.metaKey) && k === 'k') || (k === '/' && !escribe && !e.ctrlKey && !e.altKey)) { e.preventDefault(); if (!enHistorial.current) abre('') }
    }
    addEventListener('popstate', vuelve)
    addEventListener('keydown', tecla)
    return () => { oyentes.delete(abre); removeEventListener('popstate', vuelve); removeEventListener('keydown', tecla) }
  }, [abre])

  const d = useDeferredValue(q)
  const r = useMemo(() => (m && d.trim() ? m.buscar(d) : null), [m, d])
  const cuenta = useMemo(() => { const c = {}; r?.lista.forEach((x) => { c[x.tipo] = (c[x.tipo] || 0) + 1 }); return c }, [r])
  const f = tipo && cuenta[tipo] ? tipo : ''
  const todos = useMemo(() => (r ? (f ? r.lista.filter((x) => x.tipo === f) : r.lista) : []), [r, f])
  const ver = todos.slice(0, tope)
  const activo = Math.min(i, ver.length - 1)
  const cambia = (x) => { ponQ(x); ponI(0); ponTope(30); lista.current?.scrollTo(0, 0) }
  const filtra = (k) => { ponTipo(k); ponI(0); ponTope(30); lista.current?.scrollTo(0, 0) }
  const ve = (x) => {
    ponA(false)
    const misma = location.hash === '#' + x.a
    /* Reemplaza la entrada del buscador: al volver atrás se regresa a la página anterior. */
    if (misma) cierra()
    else { const h = enHistorial.current; enHistorial.current = false; ir(x.a, h) }
  }
  useEffect(() => { lista.current?.querySelector('[data-activo]')?.scrollIntoView({ block: 'nearest' }) }, [activo])
  const tecla = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (ver.length) ponI((activo + (e.key === 'ArrowDown' ? 1 : -1) + ver.length) % ver.length) }
    else if (e.key === 'Enter' && ver[activo]) { e.preventDefault(); ve(ver[activo]) }
  }
  const T = ({ t }) => m.resaltar(t, r.terminos).map(([x, si], k) => (si ? <mark key={k}>{x}</mark> : x))
  return (
    <Dialog.Root open={abierto} onOpenChange={(x) => { if (!x) cierra() }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="busca-fondo" />
        <Dialog.Popup className="busca" data-llena={!!q.trim() || fallo || undefined} initialFocus={campo}>
          <Dialog.Title className="solo-lector">Buscar en toda la web</Dialog.Title>
          <div className="busca-campo">
            <Search size={22} aria-hidden="true" />
            <input ref={campo} type="search" value={q} onChange={(e) => cambia(e.target.value)} onKeyDown={tecla} placeholder="¿Qué quieres encontrar?" role="combobox" aria-expanded={ver.length > 0} aria-controls="busca-lista" aria-activedescendant={ver[activo] ? `busca-${ver[activo].id}` : undefined} aria-label="Buscar en toda la web" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="search" />
            <Dialog.Close className="icono" aria-label="Cerrar buscador"><X size={22} /></Dialog.Close>
          </div>
          {r && ver.length > 0 && <div className="busca-tipos" role="group" aria-label="Filtrar por tipo">
            <button type="button" aria-pressed={!f} onClick={() => filtra('')}>Todo {r.lista.length}</button>
            {Object.entries(m.TIPOS).filter(([k]) => cuenta[k]).sort((a, b) => cuenta[b[0]] - cuenta[a[0]]).map(([k, n]) => <button type="button" key={k} data-tipo={k} aria-pressed={f === k} onClick={() => filtra(k)}>{n} {cuenta[k]}</button>)}
          </div>}
          <div className="busca-cuerpo" ref={lista}>
            {fallo && <p className="busca-nota">No se pudo cargar el buscador. Revisa la conexión y vuelve a abrirlo.</p>}
            {r && !r.lista.length && <p className="busca-nota">Nada coincide con «{d}». Prueba con menos palabras o con otra forma de decirlo.</p>}
            {r?.parcial && ver.length > 0 && <p className="busca-nota">Nada contiene todas esas palabras. Esto es lo más cercano:</p>}
            {ver.length > 0 && <ul id="busca-lista" role="listbox" aria-label="Resultados">
              {ver.map((x, n) => <li key={x.id} id={`busca-${x.id}`} role="option" aria-selected={n === activo} data-activo={n === activo || undefined} data-tipo={x.tipo} onPointerMove={(e) => { if (e.pointerType === 'mouse' && n !== activo) ponI(n) }} onClick={() => ve(x)}>
                <span className="busca-que">{m.UNO[x.tipo]}{x.sub && ` · ${x.sub}`}</span>
                <strong><T t={x.t} /></strong>
                <span className="busca-d"><T t={m.extracto(x.d, r.terminos)} /></span>
              </li>)}
            </ul>}
            {todos.length > tope && <button type="button" className="busca-mas" onClick={() => ponTope(tope + 30)}>Ver más resultados ({todos.length - tope})</button>}
          </div>
          <p className="solo-lector" role="status">{r ? `${todos.length} resultados` : ''}</p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
