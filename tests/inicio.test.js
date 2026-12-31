import test from 'node:test'
import assert from 'node:assert/strict'
import { explicar, partir, ficha } from '../src/engines/explicar.js'
import { crearBuscador, documentos, resaltar } from '../src/engines/busqueda.js'
import { equivalencias } from '../src/data/equivalencias.js'
import { diccionario } from '../src/data/diccionario.js'
import { cargarContenido, secciones } from '../plugins/contenido.js'

const { lecciones, banco } = cargarContenido(process.cwd())
const partes = (x, s) => explicar(x, s)[0].partes

test('cada comando del diccionario tiene su ficha y su ejemplo se entiende completo', () => {
  assert.ok(diccionario.length > 150)
  for (const e of diccionario) {
    assert.ok(ficha(e.n[0], e.s) === e && e.corto && e.d && e.ej && e.soc, e.id)
    for (const x of explicar(e.ej, e.s)) { assert.ok(x.e, `${e.id}: ${x.w}`); for (const p of x.partes) assert.ok(!p.falta, `${e.id}: ${p.k}`) }
  }
})
test('explica cada parte sin ejecutar nada', () => {
  assert.deepEqual(partes('ls -la /tmp').map((p) => p.k), ['-l', '-a', '/tmp'])
  assert.deepEqual(partes('mv a b').map((p) => p.d), ['archivo que se mueve', 'nuevo nombre o destino'])
  assert.equal(partes('tail -n 5 a.log')[0].k, '-n 5')
  assert.deepEqual(explicar('sudo rm -rf x').map((x) => x.w), ['sudo', 'rm'])
  assert.equal(explicar('netstat -ano')[0].e.s, 'cmd')
  assert.equal(partir('grep "a | b" c').length, 1)
  assert.equal(ficha('/usr/bin/ls').n[0], 'ls')
  for (const x of ['', '|', '"', '(', '((', '{', '&&', '>', 'ls |', '-', '<img src=x>', 'constructor', '__proto__']) assert.doesNotThrow(() => explicar(x), x)
})
test('las tablas llevan el título de cada columna', () => {
  const h = lecciones.flatMap((l) => l.segmentos).map((s) => s.html || '').join('')
  assert.ok(h.includes('<td data-t="'))
  assert.ok(!/<td(?! data-t=)/.test(h))
})
test('equivalencias completas', () => { for (const e of equivalencias) assert.ok(e.linux && e.cmd && e.powershell, e.q) })
test('el buscador encuentra en toda la web', () => {
  const f = { banco, sims: [{ id: 'soc', n: 'Consola SOC', d: 'Alertas' }], secciones: lecciones.flatMap((l) => secciones(l).map((s) => ({ r: `${l.linea}/${l.id}`, l: l.titulo, ...s }))) }
  for (const d of documentos(f)) assert.ok(d.t && d.d && d.a.startsWith('/'), d.t)
  const b = crearBuscador(f)
  const p = (q) => b(q).lista[0]
  assert.equal(p('443').a, '/consulta/puertos/443')
  assert.equal(p('4625').a, '/consulta/eventos/4625')
  assert.equal(p('mv').a, '/consulta/explicar/mv/linux')
  assert.match(p('kerveros').t, /Kerberos/)
  assert.match(p('three-way handshake').a, /tcp-udp/)
  assert.equal(b('zzqqxx').lista.length, 0)
  assert.equal(b('  ').lista.length, 0)
  assert.ok(b('dns -windows').lista.every((x) => !/windows/i.test(`${x.t} ${x.d}`)))
  assert.deepEqual(resaltar('Qué es ARP', ['arp']), [['Qué es ', false], ['ARP', true]])
})
