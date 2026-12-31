import test from 'node:test'
import assert from 'node:assert/strict'
import { alertas, acciones, evaluarAlerta } from '../src/data/casos/alertas.js'
import { correos } from '../src/data/casos/correos.js'
import { fragmentos } from '../src/data/casos/fragmentos.js'
import { retos, aciertaReto } from '../src/data/casos/retos.js'
import { incidentes, mejorPuntaje } from '../src/data/casos/incidentes.js'
import { viajes } from '../src/data/casos/viajes.js'
import { tecnicas } from '../src/data/attack.js'
import { cocinar } from '../src/engines/codec.js'

test('alertas', () => {
  const ids = acciones.map((a) => a.id)
  for (const a of alertas) {
    assert.ok([...a.acc, ...a.parcial].every((x) => ids.includes(x)), a.id)
    if (a.tec) assert.ok(tecnicas[a.tec], a.tec)
    assert.equal(evaluarAlerta(a, { v: a.v, sev: a.sev, acc: a.acc[0], clave: a.clave }).total, 100)
  }
})
test('fragmentos', () => {
  assert.equal(fragmentos.length, 20)
  for (const f of fragmentos) assert.ok(tecnicas[f.tec] && new Set(f.op).size === 4, f.id)
})
test('correos', () => {
  assert.ok(correos.some((c) => !c.mal))
  for (const c of correos) assert.ok(c.pistas.length >= 3 && c.no.length >= 2)
})
test('cada reto se resuelve con su receta', () => {
  for (const r of retos) {
    const s = cocinar(r.texto, r.receta).salida
    assert.ok(r.r.some((x) => s.includes(x)), `${r.id}: ${s}`)
    assert.ok(aciertaReto(r, r.r[0]))
    assert.ok(!r.texto.toLowerCase().includes(r.r[0].toLowerCase()), r.id)
  }
})
test('incidentes: todo nodo es alcanzable y todo camino termina', () => {
  for (const c of incidentes) {
    const vistos = new Set()
    const ve = (id, prof) => {
      if (id === null) return
      assert.ok(prof < 20 && c.nodos[id], `${c.id}/${id}`)
      vistos.add(id)
      c.nodos[id].op.forEach((o) => ve(o.va, prof + 1))
    }
    ve(c.inicio, 0)
    assert.equal(vistos.size, Object.keys(c.nodos).length)
    assert.ok(mejorPuntaje(c) >= 15)
  }
})
test('viajes', () => {
  for (const v of viajes) for (const p of v.pasos) assert.ok(v.nodos[p.en] && (!p.q || p.q.op.length === 3))
})
