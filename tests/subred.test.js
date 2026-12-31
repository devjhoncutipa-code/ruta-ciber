import test from 'node:test'
import assert from 'node:assert/strict'
import { crearAzar } from '../src/engines/azar.js'
import { analizar, leerCidr, mascaraAPrefijo, prefijoAMascara, comodin, equiposUtiles, prefijoPara, vlsm, ejercicio, corregir, formasSubred, explicar, dividir, tipoDeIp, retoVlsm, mismaRed } from '../src/engines/subred.js'

test('calcula una /26', () => {
  const a = analizar('192.168.10.70', 26)
  assert.equal(a.red, '192.168.10.64')
  assert.equal(a.difusion, '192.168.10.127')
  assert.equal(a.primera, '192.168.10.65')
  assert.equal(a.ultima, '192.168.10.126')
  assert.equal(a.utiles, 62)
  assert.equal(a.mascara, '255.255.255.192')
  assert.equal(a.comodin, '0.0.0.63')
  assert.equal(a.salto, 64)
})

test('calcula fuera del último octeto', () => {
  const a = analizar('172.16.37.9', 20)
  assert.equal(a.red, '172.16.32.0')
  assert.equal(a.difusion, '172.16.47.255')
  assert.equal(a.utiles, 4094)
  assert.equal(analizar('10.200.1.1', 9).red, '10.128.0.0')
})

test('casos límite', () => {
  assert.equal(equiposUtiles(31), 2)
  assert.equal(equiposUtiles(32), 1)
  assert.equal(analizar('10.0.0.1', 31).primera, '10.0.0.0')
  assert.equal(prefijoAMascara(0), '0.0.0.0')
  assert.equal(prefijoAMascara(32), '255.255.255.255')
  assert.equal(analizar('255.255.255.255', 0).difusion, '255.255.255.255')
  for (let p = 0; p <= 32; p++) assert.equal(mascaraAPrefijo(prefijoAMascara(p)), p)
  assert.equal(mascaraAPrefijo('255.0.255.0'), null)
  assert.equal(comodin(24), '0.0.0.255')
})

test('lee entradas y explica el error', () => {
  assert.deepEqual(leerCidr(' 10.0.0.1 / 24 '), { ip: '10.0.0.1', prefijo: 24 })
  assert.deepEqual(leerCidr('10.0.0.1 255.255.0.0'), { ip: '10.0.0.1', prefijo: 16 })
  assert.equal(leerCidr('10.0.0.1').supuesto, true)
  assert.match(leerCidr('10.0.0.300/24').error, /300/)
  assert.match(leerCidr('10.0.0/24').error, /cuatro/)
  assert.match(leerCidr('10.0.0.1/33').error, /\/32/)
  assert.match(leerCidr('10.0.0.1 255.0.255.0').error, /máscara/)
})

test('reconoce el tipo de dirección', () => {
  assert.equal(tipoDeIp('172.31.0.1').tipo, 'Privada')
  assert.equal(tipoDeIp('172.32.0.1').tipo, 'Pública')
  assert.equal(tipoDeIp('169.254.3.3').tipo, 'Autoasignada')
  assert.equal(tipoDeIp('203.0.113.9').tipo, 'Documentación')
  assert.equal(tipoDeIp('8.8.8.8').tipo, 'Pública')
})

test('prefijo para una cantidad de equipos', () => {
  assert.equal(prefijoPara(2), 30)
  assert.equal(prefijoPara(3), 29)
  assert.equal(prefijoPara(62), 26)
  assert.equal(prefijoPara(63), 25)
  assert.equal(prefijoPara(254), 24)
  assert.equal(prefijoPara(255), 23)
})

test('VLSM sin solaparse y avisa si no cabe', () => {
  const { salida, libres } = vlsm('10.1.1.0', 24, [{ nombre: 'A', equipos: 20 }, { nombre: 'B', equipos: 100 }, { nombre: 'C', equipos: 2 }])
  assert.deepEqual(salida.map((s) => `${s.nombre} ${s.red}/${s.prefijo}`), ['B 10.1.1.0/25', 'A 10.1.1.128/27', 'C 10.1.1.160/30'])
  assert.equal(libres, 92)
  assert.match(vlsm('10.1.1.0', 24, [{ nombre: 'X', equipos: 300 }]).error, /X/)
  for (let i = 0; i < 200; i++) {
    const r = retoVlsm(crearAzar(i))
    assert.equal(r.solucion.length, 4)
    for (let j = 1; j < 4; j++) assert.ok(!mismaRed(r.solucion[j].red, r.solucion[j - 1].red, r.solucion[j - 1].prefijo))
  }
})

test('dividir', () => {
  assert.deepEqual(dividir('10.0.0.0', 24, 26).map((x) => x.red), ['10.0.0.0', '10.0.0.64', '10.0.0.128', '10.0.0.192'])
})

test('todos los ejercicios se corrigen con su propia respuesta', () => {
  for (let s = 0; s < 400; s++) {
    const az = crearAzar(s)
    for (const nivel of [1, 2, 3]) {
      for (const f of formasSubred) {
        const ej = ejercicio(az, nivel, f)
        assert.ok(corregir(ej, ej.r), `${ej.q} → ${ej.r}`)
        assert.ok(corregir(ej, ` ${ej.r} `))
        assert.ok(!corregir(ej, 'x'))
        assert.ok(ej.pasos.length > 0 && ej.pasos.every(Boolean))
        assert.ok(!/NaN|undefined/.test(ej.q + ej.r + ej.pasos.join()), ej.q)
      }
    }
  }
})

test('la explicación llega a la red correcta', () => {
  for (let p = 1; p <= 31; p++) {
    const texto = explicar('172.29.213.77', p).join(' ')
    const a = analizar('172.29.213.77', p)
    assert.ok(texto.includes(a.red) && texto.includes(a.difusion), `/${p}`)
  }
})
