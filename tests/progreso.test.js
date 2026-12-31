import test from 'node:test'
import assert from 'node:assert/strict'

const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
globalThis.addEventListener ??= () => {}
const a = await import('../src/ui/almacen.js')

test('borrar una parte no toca lo demás y se puede deshacer', () => {
  a.guardarQuiz('redes/osi', 3, 4)
  a.guardarQuiz('soc/siem', 2, 4)
  a.marcarLeida('redes/osi')
  const vuelve = a.quitar('quiz', ['redes/osi'])
  assert.deepEqual(Object.keys(a.obtener().quiz), ['soc/siem'])
  assert.ok(a.obtener().leidas['redes/osi'])
  a.guardarQuiz('redes/ip', 1, 4)
  vuelve()
  assert.deepEqual(Object.keys(a.obtener().quiz).sort(), ['redes/ip', 'redes/osi', 'soc/siem'])
  a.quitar('quiz')
  assert.deepEqual(a.obtener().quiz, {})
})
test('la lectura solo avanza y las rápidas suman y se reinician', () => {
  a.guardarLectura('redes/osi', 40)
  a.guardarLectura('redes/osi', 20)
  assert.equal(a.obtener().lectura['redes/osi'], 40)
  a.sumarRapida(true)
  a.sumarRapida(false)
  assert.deepEqual(a.obtener().rapidas, { ok: 1, n: 2 })
  a.reiniciarRapidas()
  assert.deepEqual(a.obtener().rapidas, {})
})
