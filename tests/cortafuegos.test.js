import test from 'node:test'
import assert from 'node:assert/strict'
import { escenarios, evaluar, verificar, aFortiOS, rastreo, direcciones, servicios } from '../src/engines/cortafuegos.js'

const por = (id) => escenarios.find((e) => e.id === id)
const cambia = (ps, id, x) => ps.map((p) => (p.id === id ? { ...p, ...x } : p))

test('ningún escenario empieza resuelto y todos tienen algo que ya funciona', () => {
  for (const e of escenarios) {
    const v = verificar(e, e.politicas)
    assert.equal(v.resuelto, false, e.id)
    assert.ok(e.pruebas.length >= 3)
  }
})

test('todos los escenarios tienen solución', () => {
  const s = {
    orden: (p) => [p[2], p[0], p[1]],
    publicacion: (p) => cambia(cambia(p, 10, { svc: ['HTTPS'] }), 20, { src: 'PROVEEDOR' }),
    invitados: (p) => cambia(p, 10, { dstintf: 'wan1' }),
    navegacion: (p) => cambia(cambia(p, 10, { nat: true }), 20, { svc: ['DNS'] }),
    minimo: (p) => cambia(cambia(cambia(p, 10, { svc: ['MYSQL'], log: true }), 20, { activa: false }), 40, { activa: false }),
  }
  for (const e of escenarios) {
    const v = verificar(e, s[e.id](e.politicas))
    assert.ok(v.resuelto, `${e.id}: ${v.filas.filter((f) => !f.ok).map((f) => f.d + ' → ' + f.r.veredicto)}`)
  }
})

test('denegación implícita con política 0', () => {
  const r = evaluar({ srcip: '10.20.10.21', dstip: '203.0.113.45', proto: 'tcp', puerto: 3389 }, por('navegacion').politicas)
  assert.equal(r.politica, 0)
  assert.equal(r.veredicto, 'denegado')
  assert.match(rastreo({ srcip: '10.20.10.21', dstip: '203.0.113.45', proto: 'tcp', puerto: 3389 }, r), /policy 0/)
})

test('la VIP traduce el destino y sin NAT no hay retorno', () => {
  const r = evaluar({ srcip: '203.0.113.9', dstip: '198.51.100.10', proto: 'tcp', puerto: 443 }, por('publicacion').politicas)
  assert.equal(r.destino, '10.20.30.10')
  assert.equal(r.veredicto, 'permitido')
  const s = evaluar({ srcip: '10.20.10.21', dstip: '198.51.100.200', proto: 'tcp', puerto: 443 }, por('navegacion').politicas)
  assert.equal(s.veredicto, 'sin-retorno')
})

test('los objetos usados existen y la salida FortiOS está bien formada', () => {
  for (const e of escenarios) {
    for (const p of e.politicas) {
      assert.ok(direcciones[p.src] && direcciones[p.dst], p.nombre)
      assert.ok(p.svc.every((s) => s in servicios))
    }
    const t = aFortiOS(e.politicas)
    assert.ok(t.startsWith('config firewall policy') && t.endsWith('end'))
    assert.equal(t.match(/edit/g).length, e.politicas.length)
  }
})
