import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { sha256, cocinar, operaciones, operacionPorId, neutralizar, reactivar, extraerIndicadores, bytesABase64 } from '../src/engines/codec.js'

const f = (id) => operacionPorId[id].f

test('SHA-256 coincide con la implementación de Node', () => {
  for (const t of ['', 'abc', 'contraseña', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64), 'ñandú '.repeat(500)]) {
    assert.equal(sha256(t), createHash('sha256').update(t).digest('hex'))
  }
})

test('Base64 coincide con Node y se revierte', () => {
  for (const t of ['P', 'Pe', 'Pep', 'Pepe123', 'contraseña €']) {
    assert.equal(f('b64e')(t), Buffer.from(t).toString('base64'))
    assert.equal(f('b64d')(f('b64e')(t)), t)
    assert.equal(f('b64e16')(t), Buffer.from(t, 'utf16le').toString('base64'))
    assert.equal(f('b64d16')(f('b64e16')(t)), t)
  }
  assert.equal(f('b64d')('UGVwZTEyMw=='), 'Pepe123')
  assert.equal(f('b64d16')('SQBFAFgA'), 'IEX')
  assert.equal(f('b64d')('SQBFAFgA'), 'I·E·X·')
  assert.equal(bytesABase64(new Uint8Array([0, 255])), 'AP8=')
})

test('hex, URL, decimal, binario, ROT13', () => {
  assert.equal(f('hexd')('48 6f 6c 61'), 'Hola')
  assert.equal(f('hexd')('\\x48\\x6f\\x6c\\x61'), 'Hola')
  assert.equal(f('hexd')(f('hexe')('ñ€')), 'ñ€')
  assert.equal(f('urld')('%2e%2e%2fetc+x'), '../etc x')
  assert.equal(f('urld')(f('urle')("' OR 1=1 --")), "' OR 1=1 --")
  assert.equal(f('decd')('72, 111, 108, 97'), 'Hola')
  assert.equal(f('bind')('01001000 01101111'), 'Ho')
  assert.equal(f('rot13')(f('rot13')('Quilla')), 'Quilla')
})

test('los errores explican qué pasó', () => {
  assert.match(cocinar('no*base', ['b64d']).error, /\*/)
  assert.match(cocinar('zz', ['hexd']).error, /hexadecimales/)
  assert.match(cocinar('abc', ['hexd']).error, /dígito/)
  assert.match(cocinar('%zz', ['urld']).error, /%/)
  const r = cocinar('xx', ['inv', 'hexd', 'rot13'])
  assert.equal(r.pasos.length, 2)
})

test('neutralizar y reactivar', () => {
  const u = 'https://login.quilla-pagos.example/a.php desde 203.0.113.45'
  const n = neutralizar(u)
  assert.ok(n.startsWith('hxxps://') && n.includes('203[.]0[.]113[.]45') && n.includes('quilla-pagos[.]example'))
  assert.equal(reactivar(n), u)
})

test('extrae indicadores', () => {
  const t = extraerIndicadores('ver hxxp://malo[.]example/x y 198.51.100.7, soporte@quilla.example ' + 'a'.repeat(64))
  for (const x of ['http://malo.example/x', '198.51.100.7', 'soporte@quilla.example', 'a'.repeat(64)]) assert.ok(t.includes(x), x)
  assert.throws(() => extraerIndicadores('nada'))
})

test('las operaciones tienen id único', () => {
  assert.equal(new Set(operaciones.map((o) => o.id)).size, operaciones.length)
})
