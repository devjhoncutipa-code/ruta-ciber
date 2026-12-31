import test from 'node:test'
import assert from 'node:assert/strict'
import { capturas, paquetes, compilarFiltro, detalle, flujo, aciertaCaptura, conversaciones } from '../src/engines/captura.js'

const ver = (id, f) => paquetes(id).filter(compilarFiltro(f))

test('seis capturas; todos los filtros sugeridos muestran algo útil', () => {
  assert.equal(capturas.length, 6)
  for (const c of capturas) for (const p of c.preguntas) {
    const v = ver(c.id, p.filtro)
    assert.ok(v.length > 0 && v.length < paquetes(c.id).length, `${c.id}: ${p.filtro} → ${v.length}`)
    assert.ok(aciertaCaptura(p, p.r[0]))
  }
})

test('las respuestas salen de los paquetes', () => {
  assert.equal(new Set(ver('puertas', 'ip.src == 10.20.30.10 && tcp.flags.syn == 1 && tcp.flags.ack == 1').map((p) => p.f['tcp.srcport'])).size, 3)
  assert.deepEqual(ver('puertas', 'ip.src == 10.20.30.10 && tcp.srcport in {3306, 8080}').length, 0)
  const s = ver('latido', 'ip.src == 10.20.30.11 && tcp.flags.syn == 1').map((p) => p.f['frame.time_relative'])
  assert.equal(s.length, 10)
  s.slice(1).forEach((t, i) => assert.ok(Math.abs(t - s[i] - 60) < 0.2))
  assert.ok(ver('latido', 'ip.src == 10.20.30.11 && tls.record.content_type == 23').every((p) => p.f['tcp.len'] === 842))
  const d = ver('tunel', 'dns.qry.name contains "actualiza" && dns.flags.response == 0')
  assert.equal(d.length, 26)
  assert.ok(d.every((p) => p.f['dns.qry.name.len'] === 77))
  assert.equal(ver('gemelos', 'arp.src.proto_ipv4 == 10.20.10.1')[0].f['eth.src'], '00:09:0f:aa:01:01')
  assert.ok(ver('gemelos', 'arp.duplicate-address-detected').every((p) => p.f['eth.src'] === '00:0c:29:5e:10:66' && p.f['arp.dst.proto_ipv4'] === '10.20.10.24'))
  assert.match(ver('candado', 'http.request.method == "POST"')[0].datos, /Verano2026%21/)
  assert.match(ver('factura', 'http.content_type contains "octet-stream"')[0].datos, /\nMZ/)
})

test('el tiempo nunca retrocede y los detalles están completos', () => {
  for (const c of capturas) {
    const p = paquetes(c.id)
    p.slice(1).forEach((x, i) => assert.ok(x.f['frame.time_relative'] >= p[i].f['frame.time_relative'], `${c.id} #${i}`))
    for (const x of p) assert.ok(detalle(x).length >= 3 && !/undefined/.test(JSON.stringify(detalle(x))))
    assert.ok(conversaciones(c.id).length > 1)
  }
})

test('sintaxis del filtro', () => {
  const n = paquetes('candado').length
  assert.equal(ver('candado', '').length, n)
  assert.equal(ver('candado', 'http').length + ver('candado', '!http').length, n)
  assert.equal(ver('candado', 'ip.addr == 10.20.10.24').length + ver('candado', 'ip.addr != 10.20.10.24').length, n)
  assert.equal(ver('candado', 'not (dns or tls)').length, ver('candado', '!dns && !tls').length)
  assert.ok(ver('candado', 'ip.addr == 10.20.30.0/24').length)
  assert.ok(ver('candado', 'frame contains "clave"').length)
  for (const [f, re] of [['ip.adr == 1', /ip\.addr/], ['tcp.port = 80', /==/], ['http &&', /incompleto/], ['(http', /paréntesis/], ['http dns', /&&/], ['http.host == "a', /comilla/], ['tcp.port ==', /valor/]]) assert.throws(() => compilarFiltro(f), re, f)
})

test('seguir flujo separa cliente y servidor', () => {
  const p = ver('candado', 'http.request.method == "POST"')[0]
  const f = flujo('candado', p)
  assert.deepEqual(f.partes.map((x) => x.cliente), [true, false])
  assert.equal(flujo('gemelos', paquetes('gemelos')[0]), null)
})
