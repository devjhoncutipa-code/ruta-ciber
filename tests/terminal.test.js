import test from 'node:test'
import assert from 'node:assert/strict'
import { crearTerminal, misionesTerminal, aciertaTerminal } from '../src/engines/terminal.js'

const c = (x) => crearTerminal().ejecutar(x).texto

for (const m of misionesTerminal) test(`terminal: ${m.titulo}`, () => {
  const s = c(m.sol)
  assert.ok(m.r.some((r) => s.includes(r)), s.slice(0, 400))
  assert.ok(aciertaTerminal(m, ` ${m.r[0]} `) && !aciertaTerminal(m, 'nada'))
})

test('tuberías, filtros y texto', () => {
  assert.equal(c('echo hola | tr a-z A-Z'), 'HOLA')
  assert.equal(c('cat /etc/passwd | cut -d: -f1 | head -n 2'), 'root\ndaemon')
  assert.equal(c("awk '{s+=$10} END {print s}' /var/log/nginx/access.log") > 1000, true)
  assert.match(c("awk '{c[$9]++} END {for (k in c) print c[k], k}' /var/log/nginx/access.log"), /\d+ 404/)
  assert.equal(c('echo Quilla | base64 | base64 -d'), 'Quilla')
  assert.equal(c("sed -n '1,2p' /etc/passwd | wc -l"), '2')
  assert.equal(c("echo a-b | sed 's/-/+/'"), 'a+b')
  assert.equal(c('grep -v root /etc/group | grep -cE "adm|sudo"'), '2')
  assert.equal(c('hostname && whoami ; false || echo x').split('\n').slice(0, 2).join(), 'web01,analista')
})

test('permisos y solo lectura', () => {
  assert.match(c('cat /etc/shadow'), /Permiso denegado/)
  assert.match(c('sudo cat /etc/shadow'), /sysupd/)
  assert.match(c('ls /var/lib/sysupd'), /Permiso denegado/)
  assert.match(c('sudo ls -la /var/lib/sysupd'), /agente\.sh/)
  assert.match(c('rm -rf /'), /evidencia/)
  assert.match(c('echo x > /tmp/a'), /solo lectura/)
  assert.match(c('find / -name "*.sh"'), /Permiso denegado/)
  assert.doesNotMatch(c('find / -name "*.sh" 2>/dev/null'), /Permiso/)
  assert.match(c('noexiste'), /no encontrada/)
  assert.match(c('grep "x'), /comilla/)
})

test('navegación y autocompletado', () => {
  const t = crearTerminal()
  t.ejecutar('cd /srv/portal')
  assert.equal(t.indicador(), 'analista@web01:/srv/portal$')
  assert.match(t.ejecutar('ls uploads').texto, /imagen\.php/)
  assert.equal(t.completar('cat /var/log/au').texto, 'cat /var/log/auth.log ')
  assert.equal(t.completar('hostn').texto, 'hostname ')
  assert.equal(t.ejecutar('ls *.php').texto.split(/\s+/).length, 3)
  t.ejecutar('cd')
  assert.equal(t.indicador(), 'analista@web01:~$')
})
