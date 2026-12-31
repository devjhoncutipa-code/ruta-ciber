import test from 'node:test'
import assert from 'node:assert/strict'
import { crearIos, misionesIos, abrirMision, pasaAcl, verConfig } from '../src/engines/ios.js'

const corre = (k, ls) => ls.map((l) => k.ejecutar(l))

for (const m of misionesIos) test(`misión ${m.id}`, () => {
  const k = abrirMision(m)
  assert.ok(m.tareas.some((t) => !t.ok(k.estado())), 'no debe empezar resuelta')
  for (const l of m.sol) {
    const r = k.ejecutar(l)
    assert.ok(!r.error, `${l} → ${r.texto}`)
  }
  for (const t of m.tareas) assert.ok(t.ok(k.estado()), t.texto)
  /* La configuración mostrada, tecleada de nuevo, da el mismo estado. */
  const c = crearIos()
  corre(c, ['enable', 'configure terminal'])
  const cfg = verConfig(k.estado())
  for (const l of cfg.split('\n')) if (!/^(version|end|username|enable|banner|ip ssh)|^ password/.test(l)) assert.ok(!c.ejecutar(l).error, l)
  const quita = (x) => x.split('\n').filter((l) => l !== '!' && !/^(username|enable|banner|ip ssh)|^ password/.test(l)).join('\n')
  assert.equal(quita(verConfig(c.estado())), quita(cfg))
})

test('modos, abreviaturas y errores', () => {
  const k = crearIos()
  assert.equal(k.indicador(), 'Switch>')
  assert.match(k.ejecutar('conf t').texto, /\^\n% Invalid[\s\S]*Pista/)
  corre(k, ['en', 'conf t'])
  assert.equal(k.indicador(), 'Switch(config)#')
  corre(k, ['int ran g0/1-3', 'sw m a', 'sw a v 10'])
  assert.equal(k.indicador(), 'Switch(config-if-range)#')
  assert.equal(k.estado().i['GigabitEthernet0/3'].acceso, 10)
  assert.match(k.ejecutar('do sh vl b').texto, /10 .*VLAN0010/)
  assert.match(k.ejecutar('switchport mode').texto, /Incomplete/)
  assert.match(k.ejecutar('s').texto, /Ambiguous/)
  assert.match(k.ejecutar('switchport access vlan 9999').texto, /Invalid/)
  k.ejecutar('no switchport access vlan')
  assert.equal(k.estado().i['GigabitEthernet0/1'].acceso, 1)
  k.ejecutar('hostname A1')
  assert.equal(k.indicador(), 'A1(config-if-range)#')
  k.ejecutar('end')
  assert.equal(k.indicador(), 'A1#')
})

test('dependencias reales', () => {
  const k = crearIos()
  corre(k, ['en', 'conf t'])
  assert.match(k.ejecutar('crypto key generate rsa modulus 2048').texto, /hostname/)
  assert.match(k.ejecutar('ip ssh version 2').texto, /RSA/)
  k.ejecutar('int g0/1')
  assert.match(k.ejecutar('switchport port-security').texto, /dynamic port/)
})

test('ayuda y tabulador', () => {
  const k = crearIos()
  corre(k, ['en', 'conf t', 'int g0/1'])
  assert.match(k.ejecutar('switchport ?').texto, /access[\s\S]*port-security[\s\S]*trunk/)
  assert.match(k.ejecutar('switchport port-security ?').texto, /<cr>/)
  assert.match(k.ejecutar('sw?').texto, /switchport/)
  assert.equal(k.completar('switchport mo').texto, 'switchport mode ')
  assert.equal(k.completar('do sho').texto, 'do show ')
  assert.deepEqual(k.completar('switchport port-security m').opciones, ['mac-address', 'maximum'])
})

test('lista de acceso: orden y negación implícita', () => {
  const k = crearIos()
  corre(k, ['en', 'conf t', 'ip access-list extended X', 'permit tcp any host 10.0.0.1 eq 443', 'deny tcp any 10.0.0.0 0.0.0.255 range 1 1023'])
  const a = k.estado().acl.X
  assert.equal(pasaAcl(a, { proto: 'tcp', src: '1.1.1.1', dst: '10.0.0.1', dp: 443 }), true)
  assert.equal(pasaAcl(a, { proto: 'tcp', src: '1.1.1.1', dst: '10.0.0.1', dp: 80 }), false)
  assert.equal(pasaAcl(a, { proto: 'udp', src: '1.1.1.1', dst: '8.8.8.8', dp: 53 }), false)
  assert.ok(k.ejecutar('permit ip any').error)
  assert.ok(k.ejecutar('permit icmp any any eq 80').error)
})
