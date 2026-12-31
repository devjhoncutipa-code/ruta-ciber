import test from 'node:test'
import assert from 'node:assert/strict'
import { ejecutarSpl } from '../src/engines/consulta/spl.js'
import { ejecutarKql } from '../src/engines/consulta/kql.js'
import { misiones, aciertaMision } from '../src/engines/consulta/misiones.js'
import { hojas } from '../src/data/comandos.js'

const plano = (res, n = 1) => res.filas.slice(0, n).flatMap((f) => res.columnas.map((c) => String(f[c]))).join(' ')

for (const m of misiones) {
  test(`misión ${m.id}`, () => {
    for (const [lang, res] of [['spl', ejecutarSpl(m.spl)], ['kql', ejecutarKql(m.kql)]]) {
      assert.ok(res.filas.length, `${lang} sin filas`)
      assert.deepEqual(res.avisos, [], lang)
      assert.ok(m.r.some((r) => plano(res, 6).includes(r)), `${lang}: ${plano(res, 6)}`)
    }
    assert.ok(aciertaMision(m, m.r[0].toUpperCase()))
    assert.ok(!aciertaMision(m, 'otra cosa'))
  })
}

test('las respuestas que son «el primero» están en la primera fila', () => {
  for (const id of ['fallos-ip', 'web-404', 'beacon', 'escaner', 'todo-en-uno']) {
    const m = misiones.find((x) => x.id === id)
    assert.ok(plano(ejecutarSpl(m.spl)).includes(m.r[0]) && plano(ejecutarKql(m.kql)).includes(m.r[0]), id)
  }
})

test('SPL y KQL dan los mismos números', () => {
  assert.equal(ejecutarSpl('index=firewall | stats sum(sentbyte) as s').filas[0].s, ejecutarKql('CommonSecurityLog | summarize s=sum(SentBytes)').filas[0].s)
  assert.equal(ejecutarSpl('index=dns | stats count').filas[0].count, ejecutarKql('DnsEvents | count').filas[0].Count)
})

test('las hojas de comandos SPL y KQL funcionan', () => {
  for (const f of hojas.find((h) => h.id === 'spl').filas) if (!f.c.startsWith('|')) assert.ok(ejecutarSpl(f.c).filas.length, f.c)
  for (const f of hojas.find((h) => h.id === 'kql').filas) if (!f.c.startsWith('|')) assert.ok(ejecutarKql(f.c).filas.length, f.c)
})

test('SPL: comandos', () => {
  const s = (q) => ejecutarSpl(q)
  assert.equal(s('index=windows EventCode=4625 earliest="12/14/2026:02:00:00" latest="12/14/2026:03:00:00" src_ip=203.0.113.45').encontrados, 312)
  assert.equal(s('index=windows | dedup EventCode | stats count').filas[0].count, s('index=windows | stats dc(EventCode) as n').filas[0].n)
  assert.equal(s('index=windows | timechart span=1h count').filas.length, 24)
  assert.equal(s('index=windows NOT (EventCode=4625 OR EventCode=4624) | stats count').filas[0].count, s('index=windows EventCode!=4625 EventCode!=4624 | stats count').filas[0].count)
  assert.equal(s('index=windows | eval x=if(EventCode==4625,"mal","ok") | stats count by x').filas.length, 2)
  assert.deepEqual(s('index=windows EventCode=1102 | eval h=strftime(_time,"%H:%M") | table h').filas[0].h, '03:20')
  assert.equal(s('index=windows user=MROJAS EventCode=4720').encontrados, 1)
  assert.equal(s('index=windows | where user="MROJAS"').filas.length, 0)
  assert.ok(s('index=windows srcip=203.0.113.45').avisos[0].includes('src_ip'))
  assert.equal(s('index=windows | chart count over host by EventCode').filas.length > 5, true)
  assert.equal(s('index=windows | rename src_ip as ip | top limit=1 ip | table ip').filas.length, 1)
})

test('KQL: operadores', () => {
  const k = (q) => ejecutarKql(q)
  assert.equal(k('SecurityEvent | where TargetUserName == "MROJAS"').filas.length, 0)
  assert.ok(k('SecurityEvent | where TargetUserName =~ "MROJAS"').filas.length > 0)
  assert.equal(k('SecurityEvent | where TimeGenerated between (datetime(2026-12-14 02:00) .. datetime(2026-12-14 03:00)) and IpAddress == "203.0.113.45" and EventID == 4625 | count').filas[0].Count, 312)
  assert.equal(k('SecurityEvent | where TimeGenerated > ago(24h) | summarize count() by bin(TimeGenerated, 1h) | order by TimeGenerated asc | render timechart').tipo, 'serie')
  assert.equal(k('let u = 20; let malas = SecurityEvent | where EventID == 4625 | summarize n=count() by IpAddress | where n > 200 | project IpAddress;\nSecurityEvent | where EventID == 4624 and IpAddress in (malas) | project TargetUserName').filas[0].TargetUserName, 'mrojas')
  assert.equal(k('SecurityEvent | where EventID == 4720 | join kind=inner (SecurityEvent | where EventID == 4732) on Computer | project A=TargetUserName, B=TargetUserName1').filas[0].B, 'Administradores')
  assert.equal(k('DeviceProcessEvents | where ProcessCommandLine has_any ("-enc") | count').filas[0].Count, 2)
  assert.equal(k('SecurityEvent | summarize arg_max(TimeGenerated, *) by Computer').filas.length > 5, true)
  assert.equal(k('SecurityEvent | summarize Tasa = round(100.0 * countif(EventID == 4625) / count(), 1)').filas[0].Tasa > 50, true)
  assert.equal(k('print base64_decode_tostring("UGVwZTEyMw==")').filas[0].print_0, 'Pepe123')
  assert.ok(k('search "203.0.113.45"').filas.length > 300)
})

test('los errores ayudan', () => {
  const mal = (f, q, re) => assert.throws(() => f(q), re, q)
  mal(ejecutarSpl, 'index=windws', /windows/)
  mal(ejecutarSpl, 'index=windows | stat count', /stats/)
  mal(ejecutarSpl, 'index=windows EventCode==4625', /solo «=»/)
  mal(ejecutarSpl, 'index=windows "abc', /comilla/)
  mal(ejecutarSpl, 'index=windows | transaction user', /stats/)
  mal(ejecutarSpl, '| stats count', /datos/)
  mal(ejecutarSpl, 'index=windows | stats sum by user', /campo/)
  mal(ejecutarKql, 'securityevent', /SecurityEvent/)
  mal(ejecutarKql, 'SecurityEvent | where ipaddress == "x"', /IpAddress/)
  mal(ejecutarKql, 'SecurityEvent | where EventID = 4625', /==/)
  mal(ejecutarKql, 'SecurityEvent | summarise count()', /summarize/)
  mal(ejecutarKql, 'SecurityEvent | where count() > 3', /summarize/)
  mal(ejecutarKql, 'SecurityEvent | where (EventID == 1', /paréntesis/)
  mal(ejecutarKql, 'SecurityEvent where', /\|/)
})

test('ninguna entrada truncada rompe el intérprete con un error interno', () => {
  for (const m of misiones) for (const [f, q] of [[ejecutarSpl, m.spl], [ejecutarKql, m.kql]]) {
    for (let i = 1; i < q.length; i += 3) {
      try { f(q.slice(0, i)) } catch (e) { assert.equal(e.constructor.name, 'ErrorConsulta', `${q.slice(0, i)} → ${e.stack}`) }
    }
  }
})
