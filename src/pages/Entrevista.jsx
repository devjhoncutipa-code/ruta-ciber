import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Mic, ArrowRight, Gauge, MessagesSquare, BookOpen } from 'lucide-react'
import { Guia } from '../ui/guia.jsx'
import banco from 'virtual:banco'
import { usar, cambiar, simDe } from '../ui/almacen.js'
import { Reinicio, limpiar } from '../ui/reinicio.jsx'
import { claveDe, porLinea, leccionPorClave } from '../ui/contenido.js'
import { mazos } from '../data/tarjetas.js'
import { iconoLeccion } from '../ui/categorias.js'
import { Fila, Portada } from '../ui/biblioteca.jsx'
import { ir } from '../ui/ruta.js'
import { Pagina, Pestanas, Html, Vacio, Avance } from '../ui/piezas.jsx'
import { Buscador, plano } from '../ui/widgets.jsx'

const NIVEL = { basico: 'Básico', medio: 'Medio', avanzado: 'Avanzado' }
const hechas = (e, id) => Object.keys(simDe(e, id).hechas || {}).length
/* v: avance entre 0 y 1, calculado con lo que ya hiciste en la app. */
export const metas = (e) => {
  const leidas = (ids) => ids.flatMap((i) => porLinea[i]).filter((l) => e.leidas[claveDe(l)]).length / ids.flatMap((i) => porLinea[i]).length
  const mazo = (id) => { const m = mazos.find((x) => x.id === id); return m.cartas.filter((c) => (e.cartas[c.id]?.c || 0) >= 3).length / m.cartas.length }
  return [
    { n: 'Explicar una red de punta a punta', d: 'Leer la categoría Redes', v: leidas(['redes']), a: '#/linea/redes' },
    { n: 'Hablar de ataques y defensas', d: 'Leer Fundamentos y Sistemas', v: leidas(['fundamentos', 'sistemas']), a: '#/linea/fundamentos' },
    { n: 'Conocer el trabajo de un SOC', d: 'Leer SOC y SIEM, y Herramientas', v: leidas(['soc', 'herramientas']), a: '#/linea/soc' },
    { n: 'Puertos de memoria', d: 'Subir el mazo Puertos al nivel 3 o más', v: mazo('puertos'), a: '#/repaso/puertos' },
    { n: 'Eventos de Windows de memoria', d: 'Subir el mazo Eventos al nivel 3 o más', v: mazo('eventos'), a: '#/repaso/eventos' },
    { n: 'Clasificar alertas', d: '80 % o más en la Consola SOC', v: Math.min(1, (simDe(e, 'soc').mejor || 0) / 80), a: '#/practica/soc' },
    { n: 'Buscar en un SIEM', d: 'Resolver 12 misiones del laboratorio', v: Math.min(1, hechas(e, 'siem') / 12), a: '#/practica/siem' },
    { n: 'Contestar en voz alta', d: '70 % o más en una entrevista simulada', v: Math.min(1, (simDe(e, 'entrevista').mejor || 0) / 70), a: '#/practica/entrevista' },
  ]
}
/* Lo que la app no puede comprobar por ti. */
const PROPIAS = [
  ['cv', 'Mi CV cabe en una página y nombra herramientas que sí usé', 'entrevista/cv-portafolio'],
  ['proyecto', 'Tengo un proyecto o laboratorio que puedo mostrar', 'herramientas/laboratorio'],
  ['minuto', 'Me presento en un minuto sin leer', 'entrevista/presentarte'],
  ['historias', 'Preparé tres historias propias con situación, acción y resultado', 'entrevista/presentarte'],
  ['empresa', 'Leí sobre la empresa y el puesto', 'entrevista/proceso'],
  ['preguntas', 'Llevo tres preguntas para quien me entreviste', 'entrevista/preguntas-para-ellos'],
]

function Banco() {
  const estado = usar((e) => e.banco)
  const areas = useMemo(() => [...new Map(banco.map((b) => [b.area, b.areaNombre]))], [])
  const [area, ponA] = useState('todas')
  const [q, ponQ] = useState('')
  const [n, ponN] = useState(20)
  const b = plano(q.trim())
  const l = banco.filter((x) => (area === 'todas' || (area === 'repasar' ? estado[x.id] === 'repasar' : x.area === area)) && (!b || plano(x.q + ' ' + x.html).includes(b)))
  const marca = (id, v) => cambiar((e) => ({ banco: { ...e.banco, [id]: e.banco[id] === v ? undefined : v } }))
  const rep = banco.filter((x) => estado[x.id] === 'repasar').length
  return (
    <div className="consulta">
      <Buscador v={q} pon={(x) => { ponQ(x); ponN(20) }} texto={`Buscar en ${banco.length} preguntas`} />
      <Pestanas etiqueta="Área" valor={area} cambia={(x) => { ponA(x); ponN(20) }} ops={[['todas', 'Todas'], ...(rep || area === 'repasar' ? [['repasar', 'Por repasar', rep]] : []), ...areas]} />
      <div className="banco">{l.slice(0, n).map((x) => (
        <details key={x.id}>
          <summary><span>{x.q}</span><small>{NIVEL[x.nivel]}{estado[x.id] === 'bien' ? ' · La domino' : estado[x.id] ? ' · Por repasar' : ''}</small><ChevronDown size={18} aria-hidden="true" /></summary>
          <div className="prosa chica">
            <Html de={x.html} />
            <p><strong>No olvides mencionar</strong></p>
            <ul className="claves">{x.claves.map((c) => <li key={c}><Check size={16} aria-hidden="true" /><Html como="span" de={c} /></li>)}</ul>
            <div className="botones"><button type="button" className="boton suave" aria-pressed={estado[x.id] === 'repasar'} onClick={() => marca(x.id, 'repasar')}>Por repasar</button><button type="button" className="boton suave" aria-pressed={estado[x.id] === 'bien'} onClick={() => marca(x.id, 'bien')}>La domino</button>{x.leccion && <a href={`#/tema/${x.leccion}`}>{leccionPorClave[x.leccion].titulo}</a>}</div>
          </div>
        </details>
      ))}</div>
      {!l.length && <Vacio>Ninguna pregunta coincide.</Vacio>}
      {l.length > n && <button type="button" className="boton suave" onClick={() => ponN(n + 30)}>Mostrar más ({l.length - n})</button>}
    </div>
  )
}

const GUIA = [
  { n: 'Simulada', icono: Mic, linea: 'entrevista', t: 'Una entrevista, en voz alta', d: 'Sale una pregunta con cronómetro y respondes hablando, como en la real. Después comparas con una respuesta modelo.', a: '#/practica/entrevista', ir: 'Empezar una', q: '«Explícame qué es un SIEM»', op: [['Responder', 'Hablas con el reloj en marcha. Si quieres, anotas ideas.'], ['Comparar', 'Ves la respuesta modelo y marcas las ideas que sí mencionaste.'], ['Resultado', 'Al final sabes qué preguntas te conviene practicar de nuevo.']] },
  { n: '¿Estoy listo?', icono: Gauge, linea: 'redes', t: 'Tu lista antes de postular', d: 'Unas metas se llenan solas con lo que haces en la app. Otras, como tu CV, las marcas tú cuando estén hechas.', a: '#/entrevista', baja: true, ir: 'Ver mi lista', q: '¿Cómo avanza cada meta?', op: [['Las de la app', 'Si lees una lección o terminas un simulador, su círculo se llena solo.'], ['Las tuyas', 'Tocas la casilla cuando la cumples. «Cómo» abre la lección que te ayuda.']] },
  { n: 'Preguntas', icono: MessagesSquare, linea: 'soc', t: 'Lo que suelen preguntar', d: 'Preguntas de entrevista con respuesta modelo e ideas que no debes olvidar. Puedes buscarlas o filtrarlas por área.', a: '#/entrevista/preguntas', baja: true, ir: 'Ver preguntas', q: 'Lees una respuesta y la marcas:', op: [['Por repasar', 'Queda en su propio filtro y puedes pedirla en la simulada.'], ['La domino', 'Se marca como sabida, para que te concentres en las demás.']] },
  { n: 'Guías', icono: BookOpen, linea: 'sistemas', t: 'Cómo prepararte paso a paso', d: 'Lecciones cortas sobre el CV, cómo presentarte, contar tus experiencias y qué preguntarle a la empresa.', a: '#/entrevista/guias', baja: true, ir: 'Ver guías', q: '¿Qué necesitas ahora?', op: [['Mi CV', 'Una guía para armarlo en una página y mostrar tus proyectos.'], ['Presentarme', 'Una guía para presentarte en un minuto y sin leer.'], ['Qué preguntar', 'Ideas de preguntas para quien te entrevista.']] },
]
const LIMPIA = { preguntas: ['banco', 'Marcas de preguntas borradas'], avance: ['lista', 'Lista en cero'] }
export default function Entrevista({ vista = 'avance' }) {
  const e = usar((x) => x)
  const m = metas(e)
  const ok = m.filter((x) => x.v >= 1).length + PROPIAS.filter(([id]) => e.lista[id]).length
  const n = m.length + PROPIAS.length
  return (
    <Pagina titulo="Entrevista" sub="Mira si estás listo, repasa las preguntas y ensaya en voz alta." ancha accion={LIMPIA[vista] && <Reinicio limpia={() => limpiar(LIMPIA[vista][1], [[LIMPIA[vista][0]]])} hay={Object.values(e[LIMPIA[vista][0]]).some(Boolean)} texto="Borrar marcas" />}>
      <Guia ops={GUIA} />
      <a className="seguir ancho" data-linea="entrevista" href="#/practica/entrevista"><Portada l="entrevista" /><span className="seguir-l"><Mic size={20} aria-hidden="true" />Practica en voz alta</span><strong>Entrevista simulada</strong><span className="seguir-ir">Con cronómetro y respuesta modelo<i><ArrowRight size={20} aria-hidden="true" /></i></span></a>
      <Pestanas etiqueta="Sección" valor={vista} cambia={(x) => ir(x === 'avance' ? '/entrevista' : `/entrevista/${x}`, true)} ops={[['avance', '¿Estoy listo?'], ['preguntas', 'Preguntas'], ['guias', 'Guías']]} />
      {vista === 'preguntas' ? <section><Banco /></section> : vista === 'guias' ? (
        <section><div className="rejilla dos">{porLinea.entrevista.map((l) => <Fila key={l.id} icono={iconoLeccion[claveDe(l)]} linea="entrevista" href={`#/tema/${claveDe(l)}`} titulo={l.titulo} sub={l.resumen} />)}</div></section>
      ) : (
        <section>
          <div className="cat-av"><Avance v={ok} de={n} etiqueta="Preparación" /><span>{ok} de {n}</span></div>
          <p className="tenue">{ok >= n - 2 ? 'Tienes lo necesario. Postula ya: las primeras entrevistas también son práctica.' : 'No hace falta completar todo para postular a un puesto inicial. Úsalo para saber qué reforzar.'}</p>
          <div className="dos-col">
            <div><h2>Lo que mide la app</h2><ul className="metas">{m.map((x) => <li key={x.n}><a href={x.a}><span className="aro" data-ok={x.v >= 1 || undefined} style={{ '--v': x.v }}>{x.v >= 1 ? <Check size={16} strokeWidth={3} aria-label="Logrado" /> : <span className="solo-lector">{Math.round(x.v * 100)} %</span>}</span><span><strong>{x.n}</strong><small>{x.d}</small></span><ChevronRight size={18} aria-hidden="true" /></a></li>)}</ul></div>
            <div><h2>Lo que marcas tú</h2><ul className="metas">{PROPIAS.map(([id, t, a]) => <li key={id} className="propia"><label><input type="checkbox" checked={!!e.lista[id]} onChange={(ev) => cambiar((s) => ({ lista: { ...s.lista, [id]: ev.target.checked } }))} /><span>{t}</span></label><a href={`#/tema/${a}`}>Cómo</a></li>)}</ul></div>
          </div>
        </section>
      )}
    </Pagina>
  )
}
