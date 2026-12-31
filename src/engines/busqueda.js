/* Índice de búsqueda de toda la web. Se arma la primera vez que se abre el buscador. No depende de React. */
import MiniSearch from 'minisearch'
import { puertos } from '../data/puertos.js'
import { eventos, sysmon } from '../data/eventos.js'
import { glosario } from '../data/glosario.js'
import { herramientas } from '../data/herramientas.js'
import { diccionario, NOMBRE } from '../data/diccionario.js'
import { hojas } from '../data/comandos.js'
import { tacticas, tecnicas } from '../data/attack.js'
import { codigosHttp } from '../data/http.js'
import { mazos } from '../data/tarjetas.js'

const plano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const TIPOS = { leccion: 'Lecciones', comando: 'Comandos', puerto: 'Puertos', evento: 'Eventos', sigla: 'Glosario', herramienta: 'Herramientas', ataque: 'ATT&CK', simulacion: 'Simulaciones', pregunta: 'Entrevista', pagina: 'Páginas' }
export const UNO = { leccion: 'Lección', comando: 'Comando', puerto: 'Puerto', evento: 'Evento', sigla: 'Glosario', herramienta: 'Herramienta', ataque: 'ATT&CK', simulacion: 'Simulación', pregunta: 'Entrevista', pagina: 'Página' }
const VACIAS = new Set('a al como con cual cuando de del el en es esta este la las lo los mas no o para por que se si sin son su un una y'.split(' '))
const u = encodeURIComponent

/* t: título, d: texto, k: otras palabras con las que se busca, a: a dónde lleva. */
export function documentos({ secciones, banco, sims }) {
  const usados = new Set(diccionario.map((e) => plano(e.ej)))
  return [
    ...secciones.map((x) => ({ tipo: 'leccion', t: x.s ? x.t : x.l, sub: x.s ? x.l : '', d: x.x, k: '', a: `/tema/${x.r}${x.s ? '/' + x.s : ''}` })),
    ...diccionario.map((e) => ({ tipo: 'comando', t: e.n[0], sub: NOMBRE[e.s], d: `${e.d} Ejemplo: ${e.ej}`, k: `${e.n.join(' ')} ${e.corto} ${NOMBRE[e.s]} comando`, a: `/consulta/explicar/${u(e.n[0])}/${e.s}` })),
    ...hojas.flatMap((h) => h.filas.filter((f) => !usados.has(plano(f.c))).map((f) => ({ tipo: 'comando', t: f.c, sub: h.n, d: f.d, k: `${h.n} comando`, a: `/consulta/comandos/${h.id}` }))),
    ...puertos.map((p) => ({ tipo: 'puerto', t: `${p.p} ${p.s}`, sub: p.t, d: p.n, k: `puerto ${p.p}`, n: p.p, a: `/consulta/puertos/${u(p.p.split(/[,\s–-]/)[0])}` })),
    ...eventos.map((e) => ({ tipo: 'evento', t: `${e.id} ${e.n}`, sub: e.log, d: e.d, k: `evento windows ${e.id}`, n: String(e.id), a: `/consulta/eventos/${e.id}` })),
    ...sysmon.map((e) => ({ tipo: 'evento', t: `Sysmon ${e.id}: ${e.n}`, sub: 'Sysmon', d: e.d, k: `evento sysmon ${e.id}`, a: '/consulta/sysmon' })),
    ...codigosHttp.map((h) => ({ tipo: 'evento', t: `HTTP ${h.c} ${h.n}`, sub: 'HTTP', d: h.d, k: `codigo http ${h.c}`, n: String(h.c), a: '/consulta/http' })),
    ...glosario.map((g) => ({ tipo: 'sigla', t: g.s, sub: g.x, d: g.d, k: g.x || '', n: plano(g.s), a: `/consulta/glosario/${u(g.s)}` })),
    ...herramientas.map((h) => ({ tipo: 'herramienta', t: h.n, sub: h.l, d: h.d, k: '', a: `/consulta/herramientas/${u(h.n)}` })),
    ...tacticas.map((t) => ({ tipo: 'ataque', t: t.es, sub: `${t.id} ${t.en}`, d: `${t.d} Qué buscar: ${t.busca}`, k: `${t.id} ${t.en} ${t.tec.map((x) => x.join(' ')).join(' ')}`, a: `/consulta/attack/${t.id}` })),
    ...Object.entries(tecnicas).map(([i, n]) => ({ tipo: 'ataque', t: `${i} ${n}`, sub: 'Técnica', d: tacticas.filter((t) => t.tec.some((x) => x[0] === i)).map((t) => `Táctica: ${t.es}. ${t.busca}`).join(' ') || 'Técnica de MITRE ATT&CK.', k: i, n: plano(i), a: `/consulta/attack/${tacticas.find((t) => t.tec.some((x) => x[0] === i))?.id || ''}` })),
    ...sims.map((s) => ({ tipo: 'simulacion', t: s.n, sub: '', d: s.d, k: 'simulador simulacion practica ejercicio', a: `/practica/${s.id}` })),
    ...banco.map((b) => ({ tipo: 'pregunta', t: b.q, sub: b.areaNombre, d: b.html.replace(/<[^>]+>/g, '').replace(/&(\w+|#\d+);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k] ?? m).trim(), k: 'entrevista pregunta', a: b.leccion ? `/tema/${b.leccion}` : '/entrevista' })),
    ...mazos.map((m) => ({ tipo: 'pagina', t: `Tarjetas: ${m.n}`, sub: 'Repaso', d: 'Mazo para repasar de memoria.', k: 'tarjetas mazo repaso', a: `/repaso/${m.id}` })),
    ...[['Biblioteca', 'Todas las lecciones por categoría.', '/biblioteca', 'lecciones temas estudiar'], ['Simulaciones', 'Todos los simuladores.', '/practica', 'simuladores practicar laboratorio'], ['Repaso', 'Tarjetas y pruebas.', '/repaso', 'tarjetas pruebas'], ['Entrevista', 'Banco de preguntas y preparación.', '/entrevista', 'trabajo cv'], ['Consulta', 'Tablas para buscar un dato rápido.', '/consulta', 'tablas referencia'], ['Calculadora de subredes', 'Red, difusión y equipos a partir de una IP.', '/consulta/subred', 'cidr mascara subnetting'], ['Tu progreso', 'Lecturas, pruebas y prácticas, y cómo empezar de cero.', '/progreso', 'avance reiniciar borrar limpiar'], ['Ajustes', 'Tema, color, tamaño de letra y copia de tu progreso.', '/ajustes', 'configuracion oscuro claro color exportar']].map(([t, d, a, k]) => ({ tipo: 'pagina', t, sub: '', d, k, a })),
  ].map((x, id) => ({ n: '', ...x, id }))
}

/* Separa por signos, pero también guarda entero lo que lleva guion o punto: «three-way», «T1059.001». */
const palabras = (s) => plano(s).split(/[^a-z0-9ñ.+#&-]+/).flatMap((w) => { const x = w.replace(/^[.&-]+|[.&-]+$/g, ''); const p = x.split(/[.&-]+/); return p.length > 1 ? [x, ...p] : [x] }).filter(Boolean)

export function crearBuscador(fuentes) {
  const docs = documentos(fuentes)
  const m = new MiniSearch({ fields: ['t', 'k', 'sub', 'd'], idField: 'id', tokenize: palabras, processTerm: (w) => (VACIAS.has(w) ? null : w) })
  m.addAll(docs)
  /* Texto libre, "frase exacta" y -palabra para excluir. */
  return function buscar(texto) {
    const frases = [...texto.matchAll(/"([^"]+)"/g)].map((x) => plano(x[1]).trim()).filter(Boolean)
    const resto = texto.replace(/"[^"]*"?/g, ' ')
    const fuera = [...resto.matchAll(/(?:^|\s)-([^\s-]\S*)/g)].map((x) => plano(x[1]))
    const libre = resto.replace(/(^|\s)-\S*/g, ' ').trim()
    const q = [libre, ...frases].join(' ').trim()
    const terminos = [...new Set(palabras(q).filter((w) => !VACIAS.has(w)))]
    if (!terminos.length) return { lista: [], terminos: [], q }
    const op = { boost: { t: 5, k: 3, sub: 1.5 }, prefix: (w) => w.length > 1 && !/^\d{1,2}$/.test(w), fuzzy: (w) => (w.length > 4 && !/\d/.test(w) ? 0.2 : false), weights: { fuzzy: 0.25, prefix: 0.6 } }
    /* Primero, lo que tiene todas las palabras; si no hay nada, lo que tenga alguna. */
    let r = m.search(q, { ...op, combineWith: 'AND' })
    const parcial = !r.length
    if (parcial) r = m.search(q, { ...op, combineWith: 'OR' })
    const exacto = plano(q).replace(/^(puerto|evento|sigla|http)\s+/, '')
    const lista = r.map((x) => {
      const d = docs[x.id]
      const igual = (d.n && d.n.split(/[,\s]+/).includes(exacto)) || d.n === exacto && !!d.n || plano(d.t) === exacto
      return { ...d, p: x.score + (igual ? 1000 : 0) - (d.tipo === 'pregunta' ? 1 : 0), marcas: Object.keys(x.match) }
    }).filter((d) => {
      const todo = frases.length || fuera.length ? plano(`${d.t} ${d.sub} ${d.k} ${d.d}`) : ''
      return frases.every((f) => todo.includes(f)) && !fuera.some((f) => todo.includes(f))
    }).sort((a, b) => b.p - a.p)
    return { lista, terminos: [...new Set([...terminos, ...lista.slice(0, 30).flatMap((x) => x.marcas)])], q, parcial }
  }
}
/* Parte un texto para resaltar lo que coincide. Devuelve [[trozo, resaltado]]. */
export function resaltar(texto, terminos) {
  const p = plano(texto)
  if (p.length !== texto.length || !terminos.length) return [[texto, false]]
  const re = new RegExp(terminos.filter((w) => w.length > 1 || p.length < 40).sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).map((w) => `(?<![a-z0-9ñ])${w}`).join('|') || '(?!)', 'g')
  const r = []
  let i = 0
  for (const m of p.matchAll(re)) { if (!m[0]) continue; if (m.index > i) r.push([texto.slice(i, m.index), false]); r.push([texto.slice(m.index, m.index + m[0].length), true]); i = m.index + m[0].length }
  if (i < texto.length) r.push([texto.slice(i), false])
  return r
}
export function extracto(texto, terminos, largo = 170) {
  if (texto.length <= largo) return texto
  const p = plano(texto)
  const donde = p.length === texto.length ? terminos.map((w) => p.indexOf(w)).filter((n) => n >= 0) : []
  let i = donde.length ? Math.max(0, Math.min(...donde) - 50) : 0
  if (i) i = texto.indexOf(' ', i) + 1
  return `${i ? '…' : ''}${texto.slice(i, i + largo).trim()}${i + largo < texto.length ? '…' : ''}`
}
