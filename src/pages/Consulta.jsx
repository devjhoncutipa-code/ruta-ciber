import { useState } from 'react'
import { codigosHttp } from '../data/http.js'
import { hojas } from '../data/comandos.js'
import { diccionario } from '../data/diccionario.js'
import { explicar, equivale, NOMBRE, SISTEMAS } from '../engines/explicar.js'
import { ChevronDown } from 'lucide-react'
import { glosario, areasGlosario } from '../data/glosario.js'
import { herramientas, gruposHerramientas } from '../data/herramientas.js'
import { Pagina, Pestanas, Vacio } from '../ui/piezas.jsx'
import { Puertos, Eventos, Sysmon, Calculadora, Tacticas, Buscador, plano } from '../ui/widgets.jsx'
import { SECCIONES } from './secciones.js'

function Glosario({ inicial = '' }) {
  const [q, pon] = useState(inicial)
  const [a, ponA] = useState('todas')
  const b = plano(q.trim())
  const l = glosario.filter((g) => (b ? plano(`${g.s} ${g.x} ${g.d}`).includes(b) : a === 'todas' || g.a === a)).sort((x, y) => (b ? plano(y.s).startsWith(b) - plano(x.s).startsWith(b) : 0) || x.s.localeCompare(y.s, 'es'))
  return (
    <div className="consulta">
      <Buscador v={q} pon={pon} texto="Sigla o concepto" />
      {!q && <Pestanas etiqueta="Área" valor={a} cambia={ponA} ops={[['todas', 'Todas'], ...Object.entries(areasGlosario)]} />}
      <dl className="glosario">{l.map((g) => <div key={g.s}><dt>{g.s}{g.x && <small lang="en">{g.x}</small>}</dt><dd>{g.d}</dd></div>)}</dl>
      {!l.length && <Vacio>No está en el glosario. Prueba con la búsqueda general.</Vacio>}
    </div>
  )
}
const Datos = ({ l }) => <dl className="datos">{l.map(([k, d]) => <div key={k + d}><dt><code>{k}</code></dt><dd>{d}</dd></div>)}</dl>
const Copia = ({ t }) => <figure className="codigo"><pre tabIndex={0}><code>{t}</code></pre><button type="button" data-copiar>Copiar</button></figure>
/* Escribes un comando, con o sin opciones, y ves qué hace cada parte. Nada se ejecuta. */
function Explicar({ inicial = '', sistema }) {
  const [q, pon] = useState(inicial)
  const [s, ponS] = useState(SISTEMAS.includes(sistema) ? sistema : 'linux')
  const b = plano(q.trim())
  const tuyo = b.includes(' ') ? explicar(q, s).filter((x) => x.e) : []
  const una = b.split(/\s+/)[0]
  const l = diccionario.filter((e) => e.s === s && (!b || e.n.some((n) => plano(n).startsWith(una)) || plano(`${e.corto} ${e.d}`).includes(b)))
  return (
    <div className="consulta comandos">
      <Buscador v={q} pon={pon} texto="Un comando, como ls -la" />
      <Pestanas etiqueta="Sistema" valor={s} cambia={ponS} ops={SISTEMAS.map((k) => [k, NOMBRE[k]])} />
      {tuyo.map((x, i) => <section key={i}><h2><code>{x.e.n[0]}</code></h2><p>{x.e.d}</p>{x.partes.length > 0 && <Datos l={x.partes.map((p) => [p.k, p.d])} />}</section>)}
      <div className="banco">{l.map((e) => {
        const o = equivale(e)
        return (
          <details key={`${e.s}${e.n[0]}`} open={l.length === 1 || (!!b && e.n.some((n) => plano(n) === b)) || undefined}>
            <summary><code>{e.n[0]}</code><small>{e.corto}</small><ChevronDown size={18} aria-hidden="true" /></summary>
            <div className="prosa chica">
              <p>{e.d}</p>
              <Copia t={e.ej} />
              {Object.keys(e.o).length > 0 && <Datos l={Object.entries(e.o)} />}
              <p><strong>En una investigación:</strong> {e.soc}</p>
              {o && <Datos l={SISTEMAS.filter((k) => k !== e.s).map((k) => [o[k], NOMBRE[k]])} />}
            </div>
          </details>
        )
      })}</div>
      {!l.length && !tuyo.length && <Vacio>No hay una ficha de ese comando en {NOMBRE[s]}. Prueba en otro sistema.</Vacio>}
    </div>
  )
}
function Comandos({ inicial }) {
  const [h, pon] = useState(hojas.some((x) => x.id === inicial) ? inicial : 'linux')
  const hoja = hojas.find((x) => x.id === h)
  return (
    <div className="consulta">
      <Pestanas etiqueta="Herramienta" valor={h} cambia={pon} ops={hojas.map((x) => [x.id, x.n])} />
      <ul className="comandos copias">{hoja.filas.map((f) => <li key={f.c}><p>{f.d}</p><figure className="codigo"><pre tabIndex={0}><code>{f.c}</code></pre><button type="button" data-copiar>Copiar</button></figure></li>)}</ul>
    </div>
  )
}
function Herramientas({ inicial = '' }) {
  const [q, pon] = useState(inicial)
  const b = plano(q.trim())
  return (
    <div className="consulta">
      <Buscador v={q} pon={pon} texto="Nombre o función" />
      {Object.entries(gruposHerramientas).map(([g, n]) => {
        const l = herramientas.filter((x) => x.g === g && (!b || plano(`${x.n} ${x.d}`).includes(b)))
        return l.length ? <section key={g}><h2>{n}</h2><ul className="lista-datos dos">{l.map((x) => <li key={x.n}><div><strong>{x.n}</strong> <small>{x.l}</small><p>{x.d}</p></div></li>)}</ul></section> : null
      })}
    </div>
  )
}
const Http = () => <ul className="lista-datos">{codigosHttp.map((x) => <li key={x.c}><b className="dato-n">{x.c}</b><div><strong lang="en">{x.n}</strong><p>{x.d}</p></div></li>)}</ul>
const VISTAS = { puertos: Puertos, eventos: Eventos, explicar: Explicar, comandos: Comandos, glosario: Glosario, attack: Tacticas, subred: Calculadora, sysmon: Sysmon, http: Http, herramientas: Herramientas }

export default function Consulta({ vista, inicial, sistema }) {
  const V = VISTAS[vista]
  if (!V) return (
    <Pagina titulo="Consulta" sub="Lo que uno olvida justo cuando lo necesita." ancha>
      <div className="rejilla simus fichas">{SECCIONES.map((s) => <a key={s.id} className="t-sim" data-linea={s.linea} href={`#/consulta/${s.id}`}><span className="loseta"><s.icono size={22} aria-hidden="true" /></span><strong>{s.n}</strong><span className="t-sim-d">{s.d}</span></a>)}</div>
    </Pagina>
  )
  const s = SECCIONES.find((x) => x.id === vista)
  return (
    <Pagina key={`${vista}/${inicial}/${sistema}`} titulo={s.n} sub={s.d} volver="#/consulta" volverA="Consulta"><V inicial={inicial} sistema={sistema} /></Pagina>
  )
}
