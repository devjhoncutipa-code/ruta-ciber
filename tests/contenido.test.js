import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { cargarContenido } from '../plugins/contenido.js'
import { lineas } from '../src/data/lineas.js'
import { mazos } from '../src/data/tarjetas.js'

const { lecciones, banco } = cargarContenido(process.cwd())
const clave = new Map(lecciones.map((l) => [`${l.linea}/${l.id}`, l]))
const lee = (f) => readFileSync(f, 'utf8')
const sims = new Set([...lee('src/sims/lista.js').matchAll(/^ {2}s\('(\w+)'/gm)].map((m) => m[1]))
const vistas = new Set([...lee('src/pages/secciones.js').matchAll(/^ {2}s\('(\w+)'/gm)].map((m) => m[1]))
const codigoWidgets = lee('src/ui/widgets.jsx').split('export const widgets')[1]

test('62 lecciones con resumen y prueba', () => {
  assert.equal(lecciones.length, 62)
  assert.equal(clave.size, 62)
  for (const l of lecciones) assert.ok(l.quiz.length > 0 || l.linea === 'entrevista', l.id)
})
test('todos los enlaces internos llevan a algo', () => {
  const html = [...lecciones.flatMap((l) => l.segmentos.map((s) => [l.id, (s.titulo || '') + (s.html || '')])), ...lecciones.flatMap((l) => l.quiz.map((q) => [l.id, q.ex])), ...banco.map((b) => [b.id, b.html])]
  let n = 0
  for (const [de, h] of html) for (const [, a] of h.matchAll(/href="#\/([^"]*)"/g)) {
    n++
    const [p, x, y, z] = a.split('/')
    const ok = p === '' || (p === 'tema' && clave.has(`${x}/${y}`) && (!z || clave.get(`${x}/${y}`).indice.some((i) => i.id === z))) || (p === 'linea' && lineas.some((l) => l.id === x)) || (p === 'practica' && (!x || sims.has(x))) || (p === 'consulta' && (!x || vistas.has(x))) || ['biblioteca', 'repaso', 'entrevista', 'ajustes', 'buscar'].includes(p)
    assert.ok(ok, `${de} → ${a}`)
  }
  assert.ok(n > 30)
})
test('los widgets y simuladores existen', () => {
  for (const l of lecciones) for (const s of l.segmentos) if (s.t === 'widget') assert.match(codigoWidgets, new RegExp(`['\\s]${s.nombre}'?: \\[`), s.nombre)
  assert.equal(sims.size, 15)
  const app = lee('src/App.jsx')
  for (const s of sims) assert.match(app, new RegExp(`${s}: diferida`))
  for (const [, f] of app.matchAll(/import\('\.\/(sims|pages)\/[^']+'\)/g)) assert.ok(f)
  for (const [, f] of app.matchAll(/import\('\.\/([^']+\.jsx)'\)/g)) assert.ok(existsSync(`src/${f}`), f)
})
test('banco y mazos apuntan a lecciones reales', () => {
  assert.equal(new Set(banco.map((b) => b.id)).size, banco.length)
  for (const b of banco) if (b.leccion) assert.ok(clave.has(b.leccion), b.id)
  for (const m of mazos) for (const c of m.cartas) if (c.leccion || m.leccion) assert.ok(clave.has(c.leccion || m.leccion), c.id)
})
test('cada categoría, lección y mazo tiene su icono y enlaces válidos', async () => {
  const c = await import('../src/ui/categorias.js')
  for (const k of clave.keys()) assert.ok(c.iconoLeccion[k], `falta icono de ${k}`)
  for (const k of [...Object.keys(c.iconoLeccion), ...Object.keys(c.simDeLeccion)]) assert.ok(clave.has(k), `sobra ${k}`)
  for (const s of [...Object.values(c.simDeLeccion), ...Object.values(c.simsDeLinea).flat(), ...Object.keys(c.lineaSim)]) assert.ok(sims.has(s), s)
  for (const m of mazos) assert.ok(c.iconoMazo[m.id] && c.lineaMazo[m.id], m.id)
  for (const l of lineas) assert.ok(c.iconoLinea[l.id] && c.cortoLinea[l.id] && c.simsDeLinea[l.id], l.id)
  assert.deepEqual([...vistas].filter((v) => !new RegExp(`\\b${v}: \\w+`).test(lee('src/pages/Consulta.jsx').split('const VISTAS')[1])), [])
})
