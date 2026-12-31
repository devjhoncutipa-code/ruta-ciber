import { Component, lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { House, LibraryBig, FlaskConical, Layers, MessagesSquare, BookMarked, Search, Settings, ChevronLeft } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import { Toaster, toast } from 'sonner'
import { cortoLinea } from './ui/categorias.js'
import { mazos } from './data/tarjetas.js'
import { usarRuta, ir } from './ui/ruta.js'
import { usar, esOscuro, vencidas, cambiar } from './ui/almacen.js'
import { Reinicio, limpiar } from './ui/reinicio.jsx'
import { lineaPorId } from './data/lineas.js'
import { leccionPorClave } from './ui/contenido.js'
import { simPorId } from './sims/lista.js'
import { Pagina } from './ui/piezas.jsx'
import { Apariencia } from './ui/apariencia.jsx'
import { Buscador, abrirBusca } from './ui/buscador.jsx'
import Inicio from './pages/Inicio.jsx'
import Biblioteca from './pages/Biblioteca.jsx'
import Linea from './pages/Linea.jsx'
import Practica from './pages/Practica.jsx'

/* Cada pantalla se descarga aparte; en un momento libre se adelantan todas. */
const pendientes = []
const diferida = (f) => { pendientes.push(f); return lazy(f) }
const Leccion = diferida(() => import('./pages/Leccion.jsx'))
const Prueba = diferida(() => import('./pages/Prueba.jsx'))
const Repaso = diferida(() => import('./pages/Repaso.jsx'))
const Entrevista = diferida(() => import('./pages/Entrevista.jsx'))
const Consulta = diferida(() => import('./pages/Consulta.jsx'))
const Progreso = diferida(() => import('./pages/Progreso.jsx'))
const Ajustes = diferida(() => import('./pages/Ajustes.jsx'))
const SIMS = {
  soc: diferida(() => import('./sims/Soc.jsx')), siem: diferida(() => import('./sims/Siem.jsx')), incidente: diferida(() => import('./sims/Incidente.jsx')), phishing: diferida(() => import('./sims/Phishing.jsx')), ataques: diferida(() => import('./sims/Ataques.jsx')),
  terminal: diferida(() => import('./sims/Terminal.jsx')), paquetes: diferida(() => import('./sims/Paquetes.jsx')), cisco: diferida(() => import('./sims/Cisco.jsx')), firewall: diferida(() => import('./sims/Firewall.jsx')), decodificador: diferida(() => import('./sims/Decodificador.jsx')),
  subredes: diferida(() => import('./sims/Subredes.jsx')), viaje: diferida(() => import('./sims/Viaje.jsx')), sprint: diferida(() => import('./sims/Sprint.jsx')), examen: diferida(() => import('./sims/Examen.jsx')), entrevista: diferida(() => import('./sims/EntrevistaSim.jsx')),
}
const TABS = [['', 'Inicio', House], ['biblioteca', 'Biblioteca', LibraryBig], ['practica', 'Simular', FlaskConical], ['repaso', 'Repaso', Layers], ['entrevista', 'Entrevista', MessagesSquare]]

const NoEsta = () => <Pagina titulo="Esta página no existe"><p>El enlace cambió o está incompleto.</p><p><a className="boton" href="#/">Ir al inicio</a></p></Pagina>

/* Todo simulador se puede empezar otra vez o dejar en cero. */
function Simulador({ id }) {
  const S = SIMS[id]
  const s = simPorId[id]
  const [v, pon] = useState(0)
  const hay = usar((e) => !!e.sims[id])
  const reinicia = () => {
    if (id === 'soc') cambiar((e) => ({ sims: { ...e.sims, soc: { ...e.sims.soc, turno: {} } } }))
    pon(v + 1)
    scrollTo(0, 0)
  }
  return <Pagina titulo={s.n} sub={s.d} volver="#/practica" volverA="Simuladores" ancha clase="taller" accion={<Reinicio reinicia={reinicia} limpia={() => { limpiar(`${s.n}: resultados borrados`, [['sims', [id]]]); pon(v + 1) }} hay={hay} texto="Borrar avance" />}><S key={v} /></Pagina>
}

function Vista({ r }) {
  const [a, b, c, d] = r
  if (!a || a === 'buscar') return <Inicio />
  if (a === 'biblioteca') return <Biblioteca />
  if (a === 'linea' && lineaPorId[b]) return <Linea key={b} id={b} vista={c} />
  if (a === 'tema' && leccionPorClave[`${b}/${c}`]) return <Leccion linea={b} id={c} seccion={d} />
  if (a === 'prueba' && (c ? leccionPorClave[`${b}/${c}`]?.preguntas : lineaPorId[b])) return <Prueba key={`${b}/${c}`} linea={b} id={c} />
  if (a === 'practica' && !b) return <Practica />
  if (a === 'practica' && simPorId[b]) return <Simulador key={b} id={b} />
  if (a === 'repaso' && (!b || b === 'hoy' || mazos.some((m) => m.id === b))) return <Repaso mazo={b} />
  if (a === 'entrevista') return <Entrevista vista={b} />
  if (a === 'consulta') return <Consulta vista={b} inicial={c} sistema={d} />
  if (a === 'progreso') return <Progreso />
  if (a === 'ajustes') return <Ajustes />
  return <NoEsta />
}

class Red extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidUpdate(p) {
    if (p.clave !== this.props.clave && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return <div className="pagina"><h1>Algo falló al abrir esta página</h1><p>Tu progreso está a salvo. Recarga para intentarlo de nuevo; si acabas de perder la conexión, espera a recuperarla.</p><button type="button" className="boton" onClick={() => location.reload()}>Recargar</button></div>
  }
}

function usarAvisos() {
  useEffect(() => {
    const f = () => toast('Sin conexión', { description: 'Puedes seguir estudiando: lo que ya cargó funciona igual.' })
    addEventListener('offline', f)
    if (import.meta.env.PROD)
      import('virtual:pwa-register').then(({ registerSW }) => {
        const act = registerSW({ onNeedRefresh: () => toast('Hay una versión nueva', { duration: Infinity, action: { label: 'Actualizar', onClick: () => act(true) }, cancel: { label: 'Luego', onClick: () => {} } }) })
      }).catch(() => {})
    return () => removeEventListener('offline', f)
  }, [])
}

/* A dónde lleva el botón de volver del encabezado en el celular. */
function padre([a, b, c]) {
  if (a === 'linea') return ['#/biblioteca', 'Biblioteca']
  if (a === 'ajustes' || a === 'progreso' || (a === 'consulta' && !b)) return ['#/', 'Inicio']
  if (a === 'tema' && cortoLinea[b]) return [`#/linea/${b}`, cortoLinea[b]]
  if (a === 'prueba' && cortoLinea[b]) return c ? [`#/tema/${b}/${c}`, 'Lección'] : [`#/linea/${b}/pruebas`, 'Pruebas']
  if (a === 'practica' && b) return ['#/practica', 'Simuladores']
  if (a === 'repaso' && b) return ['#/repaso', 'Repaso']
  if (a === 'consulta' && b) return ['#/consulta', 'Consulta']
  return null
}

export default function App() {
  const r = usarRuta()
  const e = usar((x) => x)
  const oscuro = esOscuro(e.tema)
  const tab = ['linea', 'tema', 'prueba'].includes(r[0]) ? 'biblioteca' : r[0] === 'buscar' ? '' : r[0] || ''
  const atras = padre(r)
  /* Al hacer un ejercicio la barra inferior sobra: se vuelve desde arriba. */
  const foco = r[0] === 'prueba' || (['practica', 'repaso'].includes(r[0]) && !!r[1])
  usarAvisos()
  /* Enlaces viejos: la búsqueda abre el buscador; un comando, su ficha en Consulta. */
  useEffect(() => { if (r[0] === 'terminal') ir(r[1] ? `/consulta/explicar/${encodeURIComponent(r[1])}/${r[2] || ''}` : '/', true) }, [r[0]])
  useEffect(() => { if (r[0] === 'buscar') { ir('/', true); abrirBusca() } }, [r[0]])
  useLayoutEffect(() => { document.documentElement.toggleAttribute('data-foco', foco) }, [foco])
  const pend = vencidas(e).length
  useEffect(() => { (pend ? navigator.setAppBadge?.(pend) : navigator.clearAppBadge?.())?.catch(() => {}) }, [pend])
  useEffect(() => { document.documentElement.dataset.letra = e.letra }, [e.letra])
  useEffect(() => {
    const c = async (ev) => {
      const b = ev.target.closest('[data-copiar]')
      if (!b) return
      const t = b.closest('figure').querySelector('code').textContent
      try {
        await navigator.clipboard.writeText(t)
        b.textContent = 'Copiado'
      } catch {
        b.textContent = 'Mantén presionado para copiar'
      }
      setTimeout(() => { b.textContent = 'Copiar' }, 1800)
    }
    document.addEventListener('click', c)
    return () => document.removeEventListener('click', c)
  }, [])
  useEffect(() => {
    const t = setTimeout(() => pendientes.forEach((f) => f().catch(() => {})), 1500)
    return () => clearTimeout(t)
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <a className="saltar" href="#contenido" onClick={(ev) => { ev.preventDefault(); document.getElementById('contenido').focus() }}>Saltar al contenido</a>
      <header className="barra" data-atras={atras ? '' : undefined}>
        {atras && <a className="atras" href={atras[0]}><ChevronLeft size={24} aria-hidden="true" />{atras[1]}</a>}
        <a className="marca" href="#/"><svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path d="M2 26h7L23 6h7" fill="none" stroke="currentColor" strokeWidth="4" /><circle cx="16" cy="16" r="5.5" fill="var(--bg)" stroke="currentColor" strokeWidth="3" /></svg><span>Ruta Ciber</span></a>
        <nav aria-label="Herramientas">
          <a className="icono" href="#/consulta" aria-label="Consulta rápida" title="Consulta rápida"><BookMarked size={22} /></a>
          <button type="button" className="icono" onClick={() => abrirBusca()} aria-label="Buscar" title="Buscar (Ctrl+K)"><Search size={22} /></button>
          <Apariencia />
          <a className="icono" href="#/ajustes" aria-label="Ajustes"><Settings size={22} /></a>
        </nav>
      </header>
      <nav className="tabs" aria-label="Principal">
        {TABS.map(([id, n, I]) => <a key={id} href={`#/${id}`} aria-current={tab === id ? 'page' : undefined}><span className="tab-i"><I size={24} aria-hidden="true" />{id === 'repaso' && pend > 0 && <b><span className="solo-lector">, pendientes: </span>{pend > 99 ? '99+' : pend}</b>}</span><span>{n}</span></a>)}
      </nav>
      <main id="contenido" tabIndex={-1}>
        <Red clave={r.join('/')}><Suspense fallback={<div className="pagina"><div className="cargando" role="status"><span className="solo-lector">Cargando</span></div></div>}><Vista r={r} /></Suspense></Red>
      </main>
      <Buscador />
      <Toaster theme={oscuro ? 'dark' : 'light'} position="bottom-center" offset={24} mobileOffset={{ bottom: 'calc(var(--tabs) + 12px)', left: 12, right: 12 }} />
    </MotionConfig>
  )
}
