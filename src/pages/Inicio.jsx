import { ArrowRight, BookMarked, FlaskConical, Layers, LibraryBig, MessagesSquare, Smartphone } from 'lucide-react'
import muestra from 'virtual:muestra'
import { lineas } from '../data/lineas.js'
import { mazos } from '../data/tarjetas.js'
import { puertos } from '../data/puertos.js'
import { eventos } from '../data/eventos.js'
import { glosario } from '../data/glosario.js'
import { diccionario } from '../data/diccionario.js'
import { porLinea, ruta } from '../ui/contenido.js'
import { sims, gruposSims, simPorId } from '../sims/lista.js'
import { fragmentos } from '../data/casos/fragmentos.js'
import { ESPERAS } from '../ui/almacen.js'
import { Portada } from '../ui/biblioteca.jsx'
import { Rapidas } from '../ui/rapidas.jsx'
import { Llevar } from '../ui/llevar.jsx'
import { usarAltura, usarTitulo } from '../ui/ruta.js'

const caso = fragmentos.find((f) => f.id === 'spray')
const DATOS = [
  ['443', 'HTTPS, la web cifrada', 'puertos/443'], ['4625', 'Inicio de sesión fallido en Windows', 'eventos/4625'], ['EDR', 'Vigila y responde en cada equipo', 'glosario/EDR'], ['nmap', 'Descubre equipos y puertos abiertos', 'comandos/nmap'],
  ['3389', 'Escritorio remoto de Windows', 'puertos/3389'], ['T1566', 'Phishing, en MITRE ATT&CK', 'attack/TA0001'], ['403', 'El servidor te reconoce, pero no te deja', 'http'], ['/26', 'Calcula una subred paso a paso', 'subred'],
]

/* Cada sección tiene su icono, su cifra y su color. El fondo alterna: una blanca, una teñida. */
function Seccion({ id, color, icono: I, titulo, texto, cifra, unidad, a, boton, children }) {
  return (
    <section id={id} data-linea={color} aria-labelledby={`${id}-t`}>
      <div className="web-in">
        <div className="web-cab">
          <span className="web-icono" aria-hidden="true"><I size={30} /></span>
          <div><h2 id={`${id}-t`}>{titulo}</h2><p>{texto}</p></div>
          {cifra && <p className="web-cifra"><strong>{cifra}</strong>{unidad}</p>}
        </div>
        {children}
        {a && <a className="boton grande" href={a}>{boton}<ArrowRight size={20} aria-hidden="true" /></a>}
      </div>
    </section>
  )
}

const PIE = [
  ['Estudiar', [['Biblioteca', 'biblioteca'], ['Repaso', 'repaso'], ['Consulta rápida', 'consulta']]],
  ['Practicar', [['Simulaciones', 'practica'], ['Consola SOC', 'practica/soc'], ['Laboratorio SIEM', 'practica/siem']]],
  ['Entrevista', [['Preguntas', 'entrevista'], ['Entrevista simulada', 'practica/entrevista'], ['Examen', 'practica/examen']]],
  ['Tu app', [['Tu progreso', 'progreso'], ['Ajustes', 'ajustes']]],
]

export default function Inicio() {
  usarTitulo('')
  usarAltura(true)
  return (
    <div className="web">
      <header className="web-in web-hero">
        <h1>Aprende ciberseguridad y llega listo a tu entrevista</h1>
        <p>Aprende redes, sistemas, ataques y respuesta a incidentes con lecciones cortas. Practica como analista, repasa con tarjetas y prepara tus respuestas, desde el celular o la PC, incluso sin conexión.</p>
      </header>
      <section className="web-rap" aria-label="Preguntas rápidas"><div className="web-in"><Rapidas /></div></section>

      <Seccion id="biblioteca" color="redes" icono={LibraryBig} cifra={ruta.length} unidad="lecciones" titulo="Biblioteca" texto="Lecciones cortas que van desde qué es una red hasta responder a un incidente. Cada una termina con su prueba." a="#/biblioteca" boton="Ir a la biblioteca">
        <ul className="web-cat">{lineas.map((l) => <li key={l.id}><a href={`#/linea/${l.id}`} data-linea={l.id}><Portada l={l.id} /><span><strong>{l.nombre}</strong><span>{l.resumen}</span><small>{porLinea[l.id].length} lecciones</small></span></a></li>)}</ul>
      </Seccion>

      <Seccion id="simulaciones" color="sistemas" icono={FlaskConical} cifra={sims.length} unidad="prácticas" titulo="Simulaciones" texto="Haces el trabajo de un analista: lees la evidencia, decides y ves si acertaste." a="#/practica" boton="Ver simulaciones">
        <div className="web-par">
        <figure className="web-caso">
          <pre tabIndex={0}>{caso.log}</pre>
          <figcaption>Una dirección, cuatro usuarios, tres segundos entre cada intento. ¿Qué ataque es?</figcaption>
        </figure>
        <dl className="web-sims">{gruposSims.map((g) => <div key={g.n}><dt>{g.n}</dt><dd>{g.ids.map((x) => simPorId[x].n).join(', ')}</dd></div>)}</dl>
        </div>
      </Seccion>

      <Seccion id="repaso" color="fundamentos" icono={Layers} cifra={mazos.reduce((n, m) => n + m.cartas.length, 0)} unidad="tarjetas" titulo="Repaso" texto="Tarjetas que vuelven justo antes de que las olvides. Si aciertas, tardan más en volver; si fallas, vuelven el mismo día." a="#/repaso" boton="Empezar a repasar">
        <ol className="web-dias" aria-label="Días hasta el siguiente repaso">{ESPERAS.slice(1).map((n) => <li key={n} style={{ '--n': n }}><i aria-hidden="true" /><strong>{n}</strong><span>{n === 1 ? 'día' : 'días'}</span></li>)}</ol>
        <ul className="web-mazos">{mazos.map((m) => <li key={m.id}><a href={`#/repaso/${m.id}`}><strong>{m.n}</strong><span>{m.cartas.length} tarjetas</span></a></li>)}</ul>
      </Seccion>

      <Seccion id="entrevista" color="entrevista" icono={MessagesSquare} cifra={muestra.total} unidad="preguntas" titulo="Entrevista" texto="Preguntas con su respuesta modelo y los puntos que no pueden faltar. También puedes ensayar en voz alta, con reloj." a="#/entrevista" boton="Preparar mi entrevista">
        <div className="web-ejemplo">
          <h3>Te llega una alerta. ¿Cómo la analizas?</h3>
          <p>Leo la regla que la disparó, reviso usuario y equipo, comparo con lo normal y miro si tuvo éxito. Con eso cierro, contengo o escalo, y dejo todo escrito en el ticket.</p>
        </div>
        <ul className="web-areas" aria-label="Temas del banco de preguntas">{muestra.areas.map(([n, c]) => <li key={n}><strong>{c}</strong><span>{n}</span></li>)}</ul>
      </Seccion>

      <Seccion id="consulta" color="herramientas" icono={BookMarked} cifra={puertos.length + eventos.length + glosario.length + diccionario.length} unidad="datos y comandos" titulo="Consulta rápida" texto="Puertos, eventos de Windows, comandos, siglas y más, para cuando necesitas un dato en el momento." a="#/consulta" boton="Abrir consulta">
        <ul className="web-datos">{DATOS.map(([k, d, a]) => <li key={k}><a href={`#/consulta/${a}`}><b>{k}</b><span>{d}</span></a></li>)}</ul>
      </Seccion>

      <Seccion id="instalar" color="soc" icono={Smartphone} titulo="Llévala en tu celular" texto="Instálala como una app: tendrá su propio icono y abrirá sin conexión.">
        <div className="web-llevar"><Llevar /></div>
      </Seccion>

      <footer className="web-pie">
        <div className="web-in">
          <div className="web-pie-marca"><strong>Ruta Ciber</strong><p>Para estudiar ciberseguridad y preparar tu entrevista en un SOC.</p></div>
          <nav aria-label="Pie de página">{PIE.map(([t, l]) => <div key={t}><h2>{t}</h2><ul>{l.map(([n, a]) => <li key={a}><a href={`#/${a}`}>{n}</a></li>)}</ul></div>)}</nav>
          <p className="web-pie-nota">Un poco cada día, y llegas listo.</p>
        </div>
      </footer>
    </div>
  )
}
