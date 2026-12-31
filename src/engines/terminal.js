/* Terminal Linux simulada: web01 de Quilla, la tarde siguiente a la intrusión. Solo lectura. */
import { registros } from './consulta/datos.js'
import { sha256, base64ABytes, bytesABase64 } from './codec.js'

const AHORA = Date.UTC(2026, 11, 14, 18, 0, 0)
const MES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const z = (n, l = 2) => String(n).padStart(l, '0')
const hora = (d) => `${z(d.getUTCHours())}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())}`
const corta = (ms) => {
  const d = new Date(ms)
  return `${MES[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${hora(d).slice(0, 5)}`
}
const t = (dia, hh, mm, mes = 11) => Date.UTC(2026, mes, dia, hh, mm)
const utf = (s) => new TextEncoder().encode(s)

function construir() {
  const fs = {}
  const dir = (r, m = 0o755, u = 'root', g = u, f = t(2, 9, 0)) => (fs[r] = { d: true, m, u, g, f })
  const arc = (r, c, { m = 0o644, u = 'root', g = u, f = t(2, 9, 0) } = {}) => {
    const p = r.split('/')
    for (let i = 1; i < p.length; i++) {
      const a = p.slice(0, i).join('/') || '/'
      if (!fs[a]) dir(a)
    }
    fs[r] = { c, m, u, g, f }
  }
  dir('/')
  dir('/root', 0o700)
  dir('/tmp', 0o1777, 'root', 'root', t(14, 2, 27))
  dir('/home/analista', 0o750, 'analista')
  dir('/home/deploy', 0o755, 'deploy')
  dir('/home/deploy/.ssh', 0o755, 'deploy', 'deploy', t(14, 2, 23))
  dir('/var/lib/sysupd', 0o700, 'root', 'root', t(14, 2, 25))

  const pid = { sshd: 2217, sudo: 2402, useradd: 2455, CRON: 1190 }
  const auth = registros().linux.filter((r) => r._time < AHORA).map((r, i) => {
    const d = new Date(r._time)
    return `Dec 14 ${hora(d)} web01 ${r.process === 'sudo' ? 'sudo' : `${r.process}[${(pid[r.process] || 900) + (i % 170)}]`}: ${r.message}`
  })
  arc('/var/log/auth.log', auth.join('\n') + '\n', { m: 0o640, g: 'adm', f: AHORA })
  const acceso = registros().web.filter((r) => r._time < AHORA).map((r) => {
    const d = new Date(r._time)
    return `${r.src_ip} - - [14/Dec/2026:${hora(d)} -0500] "${r.method} ${r.uri} HTTP/1.1" ${r.status} ${r.bytes} "-" "${r.useragent}"`
  })
  arc('/var/log/nginx/access.log', acceso.join('\n') + '\n', { m: 0o640, u: 'www-data', g: 'adm', f: AHORA })
  arc('/var/log/nginx/error.log', '2026/12/14 11:14:10 [error] 881#881: *5120 upstream returned 500, client: 203.0.113.88, request: "GET /producto?id=1%27"\n', { m: 0o640, u: 'www-data', g: 'adm', f: t(14, 11, 14) })
  arc('/etc/hostname', 'web01\n')
  arc('/etc/os-release', 'PRETTY_NAME="Ubuntu 24.04.3 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nID=ubuntu\n')
  arc('/etc/hosts', '127.0.0.1 localhost\n10.20.30.10 web01\n10.20.50.15 bd01\n')
  arc('/etc/passwd', ['root:x:0:0:root:/root:/bin/bash', 'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin', 'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin', 'sshd:x:106:65534::/run/sshd:/usr/sbin/nologin', 'deploy:x:1000:1000:Despliegues:/home/deploy:/bin/bash', 'analista:x:1001:1001:Analista SOC:/home/analista:/bin/bash', 'sysupd:x:0:0::/var/lib/sysupd:/bin/bash'].join('\n') + '\n', { f: t(14, 2, 24) })
  arc('/etc/shadow', 'root:!:20000:0:99999:7:::\ndeploy:(hash retirado):20000:0:99999:7:::\nsysupd:(hash retirado):20801:0:99999:7:::\n', { m: 0o640, g: 'shadow', f: t(14, 2, 24) })
  arc('/etc/group', 'root:x:0:\nadm:x:4:analista\nsudo:x:27:deploy,analista\nwww-data:x:33:\ndeploy:x:1000:\nanalista:x:1001:\n')
  arc('/etc/ssh/sshd_config', 'Port 22\nPermitRootLogin no\nPasswordAuthentication yes\nMaxAuthTries 6\nX11Forwarding no\n')
  arc('/etc/crontab', 'SHELL=/bin/sh\n17 * * * * root run-parts --report /etc/cron.hourly\n25 6 * * * root run-parts --report /etc/cron.daily\n')
  arc('/etc/cron.d/rotar-portal', '0 3 * * 0 root /usr/local/bin/rotar.sh\n')
  arc('/etc/cron.d/sysupd', '*/10 * * * * root /var/lib/sysupd/agente.sh >/dev/null 2>&1\n', { f: t(14, 2, 26) })
  arc('/var/lib/sysupd/agente.sh', '#!/bin/bash\n# (contenido retirado para el ejercicio)\n# Mantiene abierto el puerto 4444 y se conecta a 198.51.100.23\n', { m: 0o700, f: t(14, 2, 25) })
  arc('/usr/local/bin/rotar.sh', '#!/bin/bash\n# Comprime registros del portal cada domingo\n', { m: 0o755 })
  arc('/usr/local/bin/respaldo', '(binario)\n', { m: 0o4755, f: t(14, 2, 28) })
  for (const b of ['passwd', 'sudo', 'su', 'mount', 'chsh', 'newgrp']) arc(`/usr/bin/${b}`, '(binario)\n', { m: 0o4755 })
  for (const b of ['bash', 'ls', 'grep', 'python3', 'ssh']) arc(`/usr/bin/${b}`, '(binario)\n', { m: 0o755 })
  arc('/usr/sbin/nginx', '(binario)\n', { m: 0o755 })
  arc('/usr/sbin/sshd', '(binario)\n', { m: 0o755 })
  arc('/home/deploy/.ssh/authorized_keys', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEjemploUno dtorres@PC-TI-01\nssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEjemploDos operador@vps-7731\n', { m: 0o644, u: 'deploy', f: t(14, 2, 23) })
  arc('/home/deploy/.bash_history', 'cd /srv/portal\ngit pull\nsudo systemctl reload nginx\nsudo /bin/bash\nhistory -c\n', { m: 0o644, u: 'deploy', f: t(14, 2, 21) })
  arc('/home/analista/LEEME.txt', 'Caso QLL-2026-1214\nServidor: web01 (portal web de Quilla)\nTienes permiso de lectura y sudo. No modifiques nada: es evidencia.\nEmpieza por /var/log/auth.log\n', { u: 'analista', f: t(14, 17, 40) })
  arc('/tmp/.cache/nota.txt', bytesABase64(utf('Enviar copia de clientes.sql a 198.51.100.77 por https')) + '\n', { m: 0o644, f: t(14, 2, 27) })
  arc('/srv/portal/index.php', '<!-- portal de Quilla -->\n', { u: 'deploy', f: t(1, 16, 40) })
  arc('/srv/portal/producto.php', '<!-- ficha de producto -->\n', { u: 'deploy', f: t(1, 16, 40) })
  arc('/srv/portal/config.php', '(configuración: contiene credenciales de la base de datos)\n', { m: 0o640, u: 'deploy', g: 'www-data', f: t(1, 16, 40) })
  for (const n of ['bomba.jpg', 'valvula.jpg', 'tablero.jpg']) arc(`/srv/portal/uploads/${n}`, '(imagen)\n', { u: 'www-data', f: t(20, 10, 0, 10) })
  arc('/srv/portal/uploads/imagen.php', '(muestra neutralizada) Ejecutaba en el servidor cualquier orden recibida por la web.\n', { u: 'www-data', f: t(14, 2, 31) })
  return fs
}

const PROC = [
  ['root', 1, 0, 0.0, '/sbin/init'],
  ['root', 712, 1, 0.0, '/usr/sbin/sshd -D'],
  ['root', 880, 1, 0.0, 'nginx: master process /usr/sbin/nginx'],
  ['www-data', 881, 880, 0.4, 'nginx: worker process'],
  ['www-data', 902, 1, 0.9, 'php-fpm: pool www'],
  ['root', 640, 1, 0.0, '/usr/sbin/cron -f'],
  ['root', 2519, 640, 3.7, '/bin/bash /var/lib/sysupd/agente.sh'],
  ['analista', 9120, 712, 0.0, '-bash'],
]
const ESCUCHA = [
  ['tcp', '0.0.0.0:22', 'sshd', 712],
  ['tcp', '0.0.0.0:80', 'nginx', 880],
  ['tcp', '0.0.0.0:443', 'nginx', 880],
  ['tcp', '127.0.0.1:9000', 'php-fpm', 902],
  ['tcp', '0.0.0.0:4444', 'agente.sh', 2519],
  ['udp', '127.0.0.53:53', 'systemd-resolve', 501],
]

const lineas = (s) => (s === '' ? [] : s.replace(/\n$/, '').split('\n'))
const unir = (l) => (l.length ? l.join('\n') + '\n' : '')
class Fallo extends Error {}
const no = (m) => {
  throw new Fallo(m)
}

const modo = (n) => {
  const b = (x) => `${x & 4 ? 'r' : '-'}${x & 2 ? 'w' : '-'}${x & 1 ? 'x' : '-'}`
  let s = b((n.m >> 6) & 7) + b((n.m >> 3) & 7) + b(n.m & 7)
  if (n.m & 0o4000) s = s.slice(0, 2) + 's' + s.slice(3)
  if (n.m & 0o1000) s = s.slice(0, 8) + 't'
  return (n.d ? 'd' : '-') + s
}
/* Convierte las expresiones de grep y sed (BRE/ERE) a JavaScript. */
function regex(p, ext, flags = '') {
  let s = p
  if (!ext) s = s.replace(/\\?[+?|(){}]/g, (c) => (c[0] === '\\' ? c[1] : `\\${c}`))
  s = s.replace(/\[\[:digit:\]\]/g, '\\d').replace(/\[\[:space:\]\]/g, '\\s').replace(/\[\[:alpha:\]\]/g, '[A-Za-z]')
  try {
    return new RegExp(s, flags)
  } catch {
    return no(`expresión no válida: ${p}`)
  }
}

/* Separa opciones cortas y largas. con: letras que llevan valor. */
function opciones(args, con = '') {
  const o = {}
  const r = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--') {
      r.push(...args.slice(i + 1))
      break
    }
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=')
      o[k] = v ?? true
    } else if (/^-[^-\s]/.test(a)) {
      for (let j = 1; j < a.length; j++) {
        if (con.includes(a[j])) {
          o[a[j]] = a.slice(j + 1) || args[++i]
          if (o[a[j]] === undefined) no(`la opción -${a[j]} necesita un valor`)
          break
        }
        o[a[j]] = true
      }
    } else r.push(a)
  }
  return [o, r]
}

export function crearTerminal() {
  const fs = construir()
  const s = { cwd: '/home/analista', user: 'analista', historial: [] }
  const grupos = ['analista', 'adm', 'sudo']

  const ruta = (p) => {
    let x = p.replace(/^~(?=\/|$)/, '/home/analista')
    if (!x.startsWith('/')) x = `${s.cwd}/${x}`
    const l = []
    for (const k of x.split('/')) {
      if (k === '..') l.pop()
      else if (k && k !== '.') l.push(k)
    }
    return '/' + l.join('/')
  }
  const puede = (n, bit = 4) => s.user === 'root' || !!((n.u === s.user ? n.m >> 6 : grupos.includes(n.g) ? n.m >> 3 : n.m) & bit)
  const accesible = (r) => {
    const p = r.split('/')
    for (let i = 2; i < p.length; i++) {
      const a = fs[p.slice(0, i).join('/')]
      if (a && !puede(a, 1)) return false
    }
    return true
  }
  const nodo = (p) => {
    const r = ruta(p)
    if (!accesible(r)) no(`${p}: Permiso denegado`)
    return fs[r] ? { ...fs[r], r } : no(`${p}: No existe el archivo o el directorio`)
  }
  const leer = (p) => {
    const n = nodo(p)
    if (n.d) no(`${p}: Es un directorio`)
    if (!puede(n)) no(`${p}: Permiso denegado`)
    return n.c
  }
  const hijos = (r) => Object.keys(fs).filter((k) => k !== '/' && k.slice(0, k.lastIndexOf('/')) === (r === '/' ? '' : r)).sort()
  const entrada = (l, ent) => (l.length ? l.map(leer).join('') : (ent ?? no('falta un archivo o una entrada por tubería')))
  const nom = (r) => r.slice(r.lastIndexOf('/') + 1) || '/'
  const tam = (n) => (n.d ? 4096 : utf(n.c).length)

  const largo = (r, etiqueta, humano) => {
    const n = fs[r]
    const b = tam(n)
    return `${modo(n)} ${n.d ? 2 : 1} ${n.u.padEnd(8)} ${n.g.padEnd(8)} ${String(humano && b >= 1024 ? `${(b / 1024).toFixed(1)}K` : b).padStart(7)} ${corta(n.f)} ${etiqueta}`
  }

  const CMD = {
    help: () => `Comandos: ${Object.keys(CMD).sort().join(' ')}\nSe pueden unir con | y separar con ; o &&. Usa «man comando» para ver ejemplos.\n`,
    man: ([c]) => (MAN[c] ? `${c}: ${MAN[c]}\n` : no(c ? `no hay página para ${c}` : 'indica un comando, por ejemplo: man grep')),
    pwd: () => s.cwd + '\n',
    whoami: () => s.user + '\n',
    id: () => (s.user === 'root' ? 'uid=0(root) gid=0(root) groups=0(root)\n' : 'uid=1001(analista) gid=1001(analista) groups=1001(analista),4(adm),27(sudo)\n'),
    hostname: (a) => (a[0] === '-I' ? '10.20.30.10\n' : 'web01\n'),
    uname: (a) => (a[0] ? 'Linux web01 6.8.0-52-generic x86_64 GNU/Linux\n' : 'Linux\n'),
    date: () => 'Mon Dec 14 18:00:00 -05 2026\n',
    uptime: () => ' 18:00:00 up 41 days,  2 users,  load average: 0.31, 0.28, 0.25\n',
    echo: (a) => (a[0] === '-n' ? a.slice(1).join(' ') : a.join(' ') + '\n'),
    clear: () => ({ limpia: true }),
    history: () => unir(s.historial.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`)),
    cd([p = '~']) {
      const n = nodo(p)
      if (!n.d) no(`${p}: No es un directorio`)
      if (!puede(n, 1)) no(`${p}: Permiso denegado`)
      s.cwd = n.r
      return ''
    },
    ls(a) {
      const [o, l] = opciones(a)
      const out = []
      const destinos = l.length ? l : ['.']
      const archivos = destinos.filter((p) => !nodo(p).d || o.d)
      for (const p of archivos) out.push(o.l ? largo(ruta(p), p, o.h) : p)
      for (const p of destinos.filter((x) => !archivos.includes(x))) {
        const n = nodo(p)
        if (!puede(n)) no(`no se puede abrir el directorio '${p}': Permiso denegado`)
        if (destinos.length > 1) out.push(`${out.length ? '\n' : ''}${p}:`)
        let h = hijos(n.r).filter((r) => o.a || o.A || !nom(r).startsWith('.'))
        if (o.t) h.sort((x, y) => fs[y].f - fs[x].f)
        if (o.S) h.sort((x, y) => tam(fs[y]) - tam(fs[x]))
        if (o.r) h.reverse()
        if (o.l) out.push(`total ${h.length * 4}`, ...h.map((r) => largo(r, nom(r), o.h)))
        else if (h.length) out.push(o[1] ? h.map(nom).join('\n') : h.map((r) => nom(r) + (fs[r].d ? '/' : '')).join('  '))
      }
      return unir(out)
    },
    cat(a, ent) {
      const [o, l] = opciones(a)
      const x = entrada(l, ent)
      return o.n ? unir(lineas(x).map((v, i) => `${String(i + 1).padStart(6)}\t${v}`)) : x
    },
    less: (a, ent) => entrada(a, ent),
    head(a, ent) {
      const [o, l] = opciones(a.map((x) => (/^-\d+$/.test(x) ? `-n${x.slice(1)}` : x)), 'nc')
      return unir(lineas(entrada(l, ent)).slice(0, Number(o.n ?? 10)))
    },
    tail(a, ent) {
      const [o, l] = opciones(a.map((x) => (/^-\d+$/.test(x) ? `-n${x.slice(1)}` : x)), 'n')
      const x = lineas(entrada(l, ent))
      const n = String(o.n ?? 10)
      return unir(n[0] === '+' ? x.slice(Number(n) - 1) : Number(n) ? x.slice(-Number(n)) : [])
    },
    grep(a, ent) {
      const [o, l] = opciones(a, 'eABCm')
      const p = o.e ?? l.shift() ?? no('falta el patrón. Ejemplo: grep "Failed" /var/log/auth.log')
      let re = o.F ? new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), o.i ? 'i' : '') : regex(p, o.E || o.P, o.i ? 'i' : '')
      if (o.w) re = new RegExp(`\\b(?:${re.source})\\b`, re.flags)
      const err = []
      let fuentes
      if (l.length || o.r || o.R) {
        fuentes = (l.length ? l : ['.']).flatMap((x) => {
          const n = nodo(x)
          if (!n.d) return [[x, leer(x)]]
          if (!o.r && !o.R) no(`${x}: Es un directorio. Agrega -r para buscar dentro`)
          return Object.keys(fs).filter((k) => !fs[k].d && k.startsWith(n.r === '/' ? '/' : n.r + '/')).flatMap((k) => {
            if (accesible(k) && puede(fs[k])) return [[k, fs[k].c]]
            err.push(`grep: ${k}: Permiso denegado`)
            return []
          })
        })
      } else fuentes = [['', ent ?? no('falta un archivo o una entrada por tubería')]]
      const varios = (fuentes.length > 1 || o.r || o.R) && !o.h
      const out = []
      let algo = false
      for (const [n, c] of fuentes) {
        const x = lineas(c)
        const si = x.map((v, i) => (re.test(v) !== !!o.v ? i : -1)).filter((i) => i >= 0).slice(0, o.m ? Number(o.m) : undefined)
        if (si.length) algo = true
        const pre = varios ? `${n}:` : ''
        if (o.q) continue
        if (o.l) si.length && out.push(n)
        else if (o.c) out.push(pre + si.length)
        else if (o.o) for (const i of si) for (const m of x[i].matchAll(new RegExp(re.source, re.flags + 'g'))) m[0] && out.push(pre + m[0])
        else {
          const ver = new Set(si.flatMap((i) => Array.from({ length: Number(o.B ?? o.C ?? 0) + Number(o.A ?? o.C ?? 0) + 1 }, (_, k) => i - Number(o.B ?? o.C ?? 0) + k)).filter((i) => i >= 0 && i < x.length))
          for (const i of [...ver].sort((p1, p2) => p1 - p2)) out.push(`${pre}${o.n ? `${i + 1}:` : ''}${x[i]}`)
        }
      }
      return { out: unir(out), err: unir(err), cod: algo ? 0 : 1 }
    },
    cut(a, ent) {
      const [o, l] = opciones(a, 'dfc')
      const sel = o.f ?? o.c ?? no('indica qué campos: cut -d: -f1')
      const ok = (i) => sel.split(',').some((r) => {
        const [x, y] = r.split('-')
        return r.includes('-') ? i >= Number(x || 1) && i <= Number(y || 1e9) : i === Number(x)
      })
      return unir(lineas(entrada(l, ent)).map((v) => {
        const d = o.c ? '' : (o.d ?? '\t')
        const p = v.split(d)
        return !o.c && p.length < 2 ? v : p.filter((_, i) => ok(i + 1)).join(d)
      }))
    },
    sort(a, ent) {
      const [o, l] = opciones(a, 'kt')
      const k = o.k ? parseInt(o.k) - 1 : null
      const num = o.n || /n/.test(o.k || '')
      const v = (x) => (k === null ? x : (o.t ? x.split(o.t) : x.trim().split(/\s+/)).slice(k).join(' '))
      const n = (x) => parseFloat(v(x).trim()) || 0
      let x = lineas(entrada(l, ent)).sort((p, q) => (num ? n(p) - n(q) : v(p) < v(q) ? -1 : v(p) > v(q) ? 1 : 0) || (p < q ? -1 : p > q ? 1 : 0))
      if (o.r || /r/.test(o.k || '')) x.reverse()
      if (o.u) x = [...new Set(x)]
      return unir(x)
    },
    uniq(a, ent) {
      const [o, l] = opciones(a)
      const g = []
      for (const x of lineas(entrada(l, ent))) g.at(-1)?.[0] === x ? g.at(-1)[1]++ : g.push([x, 1])
      return unir(g.filter(([, n]) => (!o.d || n > 1) && (!o.u || n === 1)).map(([x, n]) => (o.c ? `${String(n).padStart(7)} ${x}` : x)))
    },
    wc(a, ent) {
      const [o, l] = opciones(a)
      const x = entrada(l, ent)
      const v = [(x.match(/\n/g) || []).length, x.split(/\s+/).filter(Boolean).length, utf(x).length]
      const r = o.l ? [v[0]] : o.w ? [v[1]] : o.c ? [v[2]] : v
      return r.join(' ') + (l.length === 1 ? ` ${l[0]}` : '') + '\n'
    },
    tr(a, ent) {
      const [o, [x, y = '']] = opciones(a)
      const exp = (k) => k.replace(/\\n/g, '\n').replace(/(.)-(.)/g, (_, p, q) => Array.from({ length: q.charCodeAt() - p.charCodeAt() + 1 }, (_, i) => String.fromCharCode(p.charCodeAt() + i)).join(''))
      const [p, q] = [exp(x ?? no('faltan los caracteres')), exp(y)]
      let r = [...(ent ?? no('tr lee de una tubería'))]
      if (o.d) return r.filter((c) => !p.includes(c)).join('')
      if (q) r = r.map((c) => (p.includes(c) ? q[Math.min(p.indexOf(c), q.length - 1)] : c))
      return o.s ? r.filter((c, i) => c !== r[i - 1] || !(q || p).includes(c)).join('') : r.join('')
    },
    sed(a, ent) {
      const [o, l] = opciones(a)
      const p = l.shift() ?? no('falta la instrucción')
      const x = lineas(entrada(l, ent))
      const r = /^(\d+)(?:,(\d+|\$))?p$/.exec(p)
      if (o.n && r) return unir(x.slice(r[1] - 1, r[2] === '$' ? undefined : Number(r[2] ?? r[1])))
      const m = /^s(.)(.*?)\1(.*?)\1([gi]*)$/.exec(p) || no("este laboratorio admite sed 's/a/b/g' y sed -n '10,20p'")
      return unir(x.map((v) => v.replace(regex(m[2], o.E || o.r, m[4]), m[3].replace(/\\(\d)/g, '$$$1').replace(/&/g, '$$&'))))
    },
    awk(a, ent) {
      const [o, l] = opciones(a, 'F')
      return awk(l.shift() ?? no("falta el programa. Ejemplo: awk '{print $1}'"), o.F, entrada(l, ent))
    },
    find(a) {
      const i = a.findIndex((x) => x.startsWith('-'))
      const bases = i === 0 || !a.length ? ['.'] : a.slice(0, i < 0 ? undefined : i)
      const p = i < 0 ? [] : a.slice(i)
      const pr = []
      const glob = (g, f = '') => new RegExp(`^${g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, f)
      while (p.length) {
        const k = p.shift()
        if (k === '-print' || k === '-ls') continue
        if (k === '-exec') no('-exec está desactivado: la evidencia es de solo lectura')
        const v = p.shift() ?? no(`a ${k} le falta un valor`)
        const cmp = (n) => (/^\+/.test(v) ? n > Number(v.slice(1)) : /^-/.test(v) ? n < Number(v.slice(1)) : n === Number(v))
        const f = {
          '-name': (n, r) => glob(v).test(nom(r)),
          '-iname': (n, r) => glob(v, 'i').test(nom(r)),
          '-type': (n) => (v === 'd') === !!n.d,
          '-user': (n) => n.u === v,
          '-mtime': (n) => cmp(Math.floor((AHORA - n.f) / 864e5)),
          '-mmin': (n) => cmp(Math.floor((AHORA - n.f) / 6e4)),
          '-newer': (n) => n.f > nodo(v).f,
          '-perm': (n) => (/^[-/]/.test(v) ? (n.m & parseInt(v.slice(1), 8)) === parseInt(v.slice(1), 8) : n.m === parseInt(v, 8)),
          '-maxdepth': (n, r, b) => r.slice(b === '/' ? 0 : b.length).split('/').filter(Boolean).length <= Number(v),
        }[k]
        pr.push(f ?? no(`condición desconocida: ${k}`))
      }
      const out = []
      const err = []
      for (const b of bases) {
        const n = nodo(b)
        for (const r of Object.keys(fs).sort()) {
          if (r !== n.r && !r.startsWith(n.r === '/' ? '/' : n.r + '/')) continue
          if (!accesible(r)) continue
          if (fs[r].d && !puede(fs[r]) && r !== n.r) err.push(`find: '${r}': Permiso denegado`)
          if (pr.every((f) => f(fs[r], r, n.r))) out.push(b.startsWith('/') ? r : b.replace(/\/$/, '') + r.slice(n.r.length))
        }
      }
      return { out: unir(out), err: unir(err) }
    },
    stat([p]) {
      const n = nodo(p ?? no('falta el archivo'))
      return `  Archivo: ${p}\n  Tamaño: ${tam(n)}\nAcceso: (${z(n.m.toString(8), 4)}/${modo(n)})  Uid: ${n.u}  Gid: ${n.g}\nModificación: 2026-${corta(n.f)}\n`
    },
    file: ([p]) => `${p}: ${nodo(p ?? no('falta el archivo')).d ? 'directory' : /binario/.test(leer(p)) ? 'ELF 64-bit LSB executable, x86-64' : /imagen\)/.test(leer(p)) ? 'JPEG image data' : /^#!/.test(leer(p)) ? 'Bourne-Again shell script' : 'ASCII text'}\n`,
    strings: (a, ent) => entrada(a, ent),
    sha256sum: (a, ent) => (a.length ? unir(a.map((p) => `${sha256(leer(p))}  ${p}`)) : `${sha256(ent ?? no('falta un archivo'))}  -\n`),
    base64(a, ent) {
      const [o, l] = opciones(a)
      const x = entrada(l, ent)
      if (!o.d && !o.decode) return bytesABase64(utf(x)) + '\n'
      try {
        const r = new TextDecoder().decode(base64ABytes(x))
        return r.endsWith('\n') ? r : r + '\n'
      } catch {
        return no('entrada no válida')
      }
    },
    ps(a) {
      const u = !a.join('').includes('f') 
      return unir([u ? 'USER         PID %CPU COMMAND' : 'UID          PID  PPID CMD', ...PROC.map(([us, p, pp, c, cmd]) => `${us.padEnd(8)} ${String(p).padStart(7)} ${u ? c.toFixed(1).padStart(4) : String(pp).padStart(5)} ${cmd}`)])
    },
    ss: (a) => {
      const f = a.join('')
      const e = ESCUCHA.filter(([p]) => (!/[tu]/.test(f) ? true : f.includes(p[0])))
      return unir(['Netid State   Local Address:Port    Process', ...e.map(([p, d, n, pid]) => `${p.padEnd(5)} ${(p === 'tcp' ? 'LISTEN' : 'UNCONN').padEnd(7)} ${d.padEnd(21)} ${/p/.test(f) ? `users:(("${n}",pid=${pid}))` : ''}`.trimEnd())])
    },
    netstat: (a, e) => CMD.ss(a, e),
    ip: ([x = 'a']) => (x[0] === 'r' ? 'default via 10.20.30.1 dev eth0\n10.20.30.0/24 dev eth0 src 10.20.30.10\n' : '2: eth0: <UP> mtu 1500\n    inet 10.20.30.10/24 brd 10.20.30.255 scope global eth0\n'),
    last: () => 'analista pts/0    10.20.20.8     Mon Dec 14 17:52   still logged in\ndeploy   pts/1    10.20.20.8     Mon Dec 14 10:05 - 10:19  (00:14)\ndeploy   pts/0    192.0.2.66     Mon Dec 14 02:19 - 02:34  (00:15)\n',
    lastb: () => (s.user === 'root' ? unir(registros().linux.filter((r) => r.action === 'failure').slice(-10).reverse().map((r) => `${r.user.padEnd(8)} ssh:notty  ${r.src_ip}     Mon Dec 14 ${hora(new Date(r._time)).slice(0, 5)}`)) : no('/var/log/btmp: Permiso denegado')),
    who: () => 'analista pts/0        2026-12-14 17:52 (10.20.20.8)\n',
    crontab: (a) => (a.includes('-l') ? no(`no hay crontab para ${s.user}. Revisa también /etc/cron.d y /etc/crontab`) : no('usa crontab -l')),
    systemctl: () => 'UNIT            ACTIVE  DESCRIPTION\ncron.service    running Regular background program processing\nnginx.service   running A high performance web server\nphp-fpm.service running PHP FastCGI Process Manager\nssh.service     running OpenBSD Secure Shell server\n',
    journalctl(a) {
      const u = a[a.indexOf('-u') + 1]
      const x = lineas(fs['/var/log/auth.log'].c)
      return unir(a.includes('-u') && /^sshd?/.test(u) ? x.filter((l) => l.includes('sshd[')) : x)
    },
    sudo(a, ent) {
      if (!a.length) no('indica el comando: sudo cat /etc/shadow')
      if (/^(su|bash|sh|-i|-s)$/.test(a[0])) no('usa sudo solo para el comando que lo necesita: deja mejor rastro')
      const antes = s.user
      s.user = 'root'
      try {
        return correr(a, ent)
      } finally {
        s.user = antes
      }
    },
  }
  CMD.more = CMD.less
  CMD.egrep = (a, e) => CMD.grep(['-E', ...a], e)

  const correr = ([c, ...a], ent) => {
    if (/^(rm|mv|cp|touch|mkdir|chmod|chown|nano|vim?|tee|dd|kill|useradd|userdel|passwd)$/.test(c)) no('bloqueado: es evidencia y trabajas en solo lectura')
    if (/^(curl|wget|ssh|nc|ping|apt|python3?)$/.test(c)) no('no disponible en este laboratorio')
    if (!CMD[c]) throw new Fallo(`${c}: orden no encontrada. Escribe help`, { cause: 'sin' })
    try {
      const r = CMD[c](a, ent)
      return typeof r === 'string' ? { out: r, err: '', cod: 0 } : { out: '', err: '', cod: 0, ...r }
    } catch (e) {
      if (!(e instanceof Fallo) || c === 'sudo') throw e
      return { out: '', err: `${c}: ${e.message}\n`, cod: 1 }
    }
  }

  /* Divide en palabras respetando comillas; marca los operadores. */
  const palabras = (txt) => {
    const l = []
    let w = null
    let g = false
    const cierra = () => {
      if (w !== null) l.push({ w, g })
      w = null
      g = false
    }
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i]
      if (c === "'" || c === '"') {
        const j = txt.indexOf(c, i + 1)
        if (j < 0) no(`falta cerrar la comilla ${c}`)
        w = (w ?? '') + txt.slice(i + 1, j)
        i = j
      } else if (c === '\\') {
        if (txt[i + 1] === '\n') i++
        else w = (w ?? '') + (txt[++i] ?? '')
      } else if (/\s/.test(c)) cierra()
      else if (c === '#' && w === null) break
      else if ('|;&'.includes(c)) {
        cierra()
        const o = txt[i + 1] === c ? c + c : c
        i += o.length - 1
        l.push({ op: o })
      } else {
        const r = w === null && /^(?:[12&]?>>?\s*(?:\/dev\/null|&[12])|>>?\s*\S+)/.exec(txt.slice(i))
        if (r) {
          cierra()
          l.push({ red: r[0].replace(/\s/g, '') })
          i += r[0].length - 1
          continue
        }
        if (c === '*' || c === '?') g = true
        w = (w ?? '') + c
      }
    }
    cierra()
    return l
  }
  const expandir = (l) => l.flatMap(({ w, g }) => {
    if (!g) return [w]
    const base = ruta(w)
    const re = new RegExp(`^${base.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')}$`)
    const m = Object.keys(fs).filter((r) => re.test(r) && accesible(r) && !nom(r).startsWith('.')).sort()
    return m.length ? m.map((r) => (w.startsWith('/') ? r : w.includes('/') ? w.slice(0, w.lastIndexOf('/') + 1) + nom(r) : nom(r))) : [w]
  })

  function ejecutar(linea) {
    const txt = linea.trim()
    if (!txt) return { texto: '' }
    s.historial.push(txt)
    let texto = ''
    let limpia = false
    try {
      const f = palabras(txt)
      let i = 0
      let cod = 0
      let previo = ';'
      while (i < f.length) {
        const tubo = [[]]
        while (i < f.length && !(f[i].op && f[i].op !== '|')) {
          if (f[i].op) tubo.push([])
          else tubo.at(-1).push(f[i])
          i++
        }
        const sep = f[i++]?.op
        if (tubo.some((x) => !x.length)) no('hay un | sin comando')
        if (previo === ';' || (previo === '&&' && cod === 0) || (previo === '||' && cod !== 0)) {
          let ent
          for (const p of tubo) {
            const red = p.filter((x) => x.red).map((x) => x.red)
            if (red.some((r) => /^[1&]?>/.test(r) && !r.includes('/dev/null') && !r.includes('&'))) no('no se puede escribir: es evidencia en solo lectura')
            const r = correr(expandir(p.filter((x) => !x.red)), ent)
            if (r.err && !red.some((x) => /^[2&]>/.test(x) && x.includes('null'))) texto += r.err
            ent = red.some((x) => /^[1&]?>/.test(x)) ? '' : r.out
            cod = r.cod
            limpia ||= !!r.limpia
          }
          texto += ent
        }
        previo = sep || ';'
      }
    } catch (e) {
      if (!(e instanceof Fallo)) throw e
      texto += `bash: ${e.message}\n`
    }
    return { texto: texto.replace(/\n$/, ''), limpia }
  }

  function completar(txt) {
    const m = /(\S*)$/.exec(txt)[1]
    const primero = !txt.slice(0, txt.length - m.length).trim() || /[|;&]\s*$|sudo\s+$/.test(txt.slice(0, txt.length - m.length))
    let c
    if (primero && !m.includes('/')) c = Object.keys(CMD).filter((x) => x.startsWith(m))
    else {
      const b = m.slice(0, m.lastIndexOf('/') + 1)
      const q = m.slice(b.length)
      const d = ruta(b || '.')
      c = fs[d]?.d && accesible(d + '/x') ? hijos(d).filter((r) => nom(r).startsWith(q) && (q || !nom(r).startsWith('.'))).map((r) => b + nom(r) + (fs[r].d ? '/' : '')) : []
    }
    if (!c.length) return { texto: txt, opciones: [] }
    let p = c[0]
    for (const x of c) while (!x.startsWith(p)) p = p.slice(0, -1)
    const fin = c.length === 1 && !p.endsWith('/') ? ' ' : ''
    return { texto: txt.slice(0, txt.length - m.length) + p + fin, opciones: c.length > 1 ? c : [] }
  }

  return { ejecutar, completar, historial: s.historial, indicador: () => `${s.user}@web01:${s.cwd.replace(/^\/home\/analista/, '~')}$` }
}

/* Un awk pequeño: patrón, print, sumas, conteos por clave y END. */
function awk(prog, F, txt) {
  const sep = F ? (F === '\\t' ? '\t' : F.length === 1 ? F : new RegExp(F)) : null
  const vars = {}
  const out = []
  const ayuda = () => no("este laboratorio admite: '{print $1,$9}', '$9==404 {print $1}', '{s+=$10} END {print s}' y '{c[$1]++} END {for (k in c) print c[k], k}'")
  const valor = (e, r) => {
    const x = e.trim()
    if (/^"[^"]*"$/.test(x)) return x.slice(1, -1).replace(/\\t/g, '\t').replace(/\\n/g, '\n')
    if (x === 'NR') return r.nr
    if (x === 'NF') return r.f.length
    if (x === '$NF') return r.f.at(-1) ?? ''
    if (/^\$\d+$/.test(x)) return x === '$0' ? r.l : (r.f[x.slice(1) - 1] ?? '')
    if (/^-?\d+(\.\d+)?$/.test(x)) return Number(x)
    const m = /^(\w+)\[(.+)\]$/.exec(x)
    if (m) return vars[m[1]]?.[valor(m[2], r)] ?? ''
    if (/^\w+$/.test(x)) return vars[x] ?? ''
    return ayuda()
  }
  const cumple = (p, r) => p.split('||').some((o) => o.split('&&').every((c) => {
    const x = c.trim()
    const re = /^(!?)\/(.*)\/$/.exec(x)
    if (re) return regex(re[2], true).test(r.l) !== !!re[1]
    const m = /^(.+?)\s*(==|!=|>=|<=|!~|~|>|<)\s*(.+)$/.exec(x) || ayuda()
    const a = valor(m[1], r)
    if (m[2].includes('~')) return regex(m[3].replace(/^\/|\/$/g, ''), true).test(String(a)) === (m[2] === '~')
    const b = valor(m[3], r)
    const n = a !== '' && b !== '' && !Number.isNaN(+a) && !Number.isNaN(+b)
    const [p1, q1] = n ? [+a, +b] : [String(a), String(b)]
    return { '==': p1 === q1, '!=': p1 !== q1, '>=': p1 >= q1, '<=': p1 <= q1, '>': p1 > q1, '<': p1 < q1 }[m[2]]
  }))
  const partes = (e) => e.match(/(?:"[^"]*"|\[[^\]]*\]|[^,"])+/g) || []
  const hacer = (ac, r) => {
    const fr = /^\s*for\s*\(\s*(\w+)\s+in\s+(\w+)\s*\)\s*\{?\s*(print[^}]*)\}?\s*$/.exec(ac)
    if (fr) {
      for (const k of Object.keys(vars[fr[2]] || {})) {
        vars[fr[1]] = k
        hacer(fr[3], r)
      }
      return
    }
    for (const st of ac.split(';').map((x) => x.trim()).filter(Boolean)) {
      if (/^print\b/.test(st)) {
        const e = st.slice(5).trim()
        out.push(e ? partes(e).map((p) => (p.trim().match(/"[^"]*"|\S+/g) || []).map((q) => valor(q, r)).join('')).join(' ') : r.l)
        continue
      }
      const m = /^(\w+)(?:\[(.+)\])?\s*(\+\+|\+=\s*(.+))$/.exec(st) || ayuda()
      const inc = m[3] === '++' ? 1 : Number(valor(m[4], r)) || 0
      if (m[2]) (vars[m[1]] ??= {})[valor(m[2], r)] = (vars[m[1]][valor(m[2], r)] || 0) + inc
      else vars[m[1]] = (vars[m[1]] || 0) + inc
    }
  }
  const reglas = []
  let resto = prog.trim()
  while (resto) {
    const i = resto.indexOf('{')
    if (i < 0) {
      reglas.push([resto, 'print'])
      break
    }
    let n = 0
    let j = i
    for (; j < resto.length; j++) if (resto[j] === '{') n++
    else if (resto[j] === '}' && --n === 0) break
    if (n) no('falta cerrar una llave }')
    reglas.push([resto.slice(0, i).trim(), resto.slice(i + 1, j)])
    resto = resto.slice(j + 1).trim()
  }
  let ult = { l: '', f: [], nr: 0 }
  lineas(txt).forEach((l, i) => {
    ult = { l, nr: i + 1, f: sep ? l.split(sep) : l.trim().split(/\s+/) }
    for (const [p, a] of reglas) if (p !== 'END' && p !== 'BEGIN' && (!p || cumple(p, ult))) hacer(a, ult)
  })
  for (const [p, a] of reglas) if (p === 'END') hacer(a, ult)
  return unir(out.map(String))
}

const MAN = {
  grep: 'filtra líneas. -i sin distinguir mayúsculas, -v excluir, -c contar, -o solo lo que coincide, -E regex extendida, -r en carpetas, -n número de línea.\n  grep -c "Failed" /var/log/auth.log',
  awk: "trabaja por columnas. $1 es la primera, $NF la última.\n  awk '$9==404 {print $1}' /var/log/nginx/access.log",
  cut: 'toma campos por separador.\n  cut -d: -f1,3 /etc/passwd',
  sort: 'ordena. -n numérico, -r al revés, -u sin repetidos, -k2 por la segunda columna.',
  uniq: 'junta líneas repetidas contiguas. -c cuenta. Úsalo después de sort.',
  find: 'busca archivos. -name, -type f|d, -mtime -1 (último día), -perm -4000 (SUID), -user.\n  find / -mtime -1 -type f 2>/dev/null',
  ss: 'conexiones. -t TCP, -u UDP, -l en escucha, -p proceso, -n sin nombres.\n  ss -tulpn',
  ls: 'lista archivos. -l detalle, -a incluye ocultos, -t por fecha.\n  ls -la /tmp',
  head: 'primeras líneas. head -n 5 archivo',
  tail: 'últimas líneas. tail -n 20 archivo',
  base64: 'codifica, o decodifica con -d.\n  base64 -d archivo',
  sha256sum: 'calcula la huella de un archivo.',
  sudo: 'ejecuta un comando como root.\n  sudo ls -la /var/lib/sysupd',
  wc: 'cuenta. -l líneas, -w palabras, -c bytes.',
  sed: "transforma texto. sed 's/a/b/g'  ·  sed -n '10,20p'",
}

const mi = (titulo, pregunta, r, pistas, sol, ex) => ({ titulo, pregunta, r: [r].flat(), pistas, sol, ex })
const A = '/var/log/auth.log'
const W = '/var/log/nginx/access.log'
export const misionesTerminal = [
  mi('Ubícate', 'Lee LEEME.txt. ¿Cuál es el número de caso?', 'QLL-2026-1214', ['ls muestra los archivos y cat los lee.'], 'cat LEEME.txt', 'Antes de investigar, confirma en qué equipo estás, con qué usuario y qué te autorizaron a hacer.'),
  mi('Cuenta los fallos', `¿Cuántas líneas de ${A} dicen «Failed password»?`, '186', ['grep filtra y -c cuenta.'], `grep -c "Failed password" ${A}`, '186 intentos en 17 minutos. Demasiado rápido para una persona.'),
  mi('El origen', '¿Desde qué IP vienen esos fallos?', '192.0.2.66', ['Extrae la IP con grep -oE "from [0-9.]+".', 'Después: sort | uniq -c | sort -rn'], `grep "Failed password" ${A} | grep -oE "from [0-9.]+" | sort | uniq -c | sort -rn`, 'La cadena que conviene saber de memoria.'),
  mi('¿Logró entrar?', '¿Con qué usuario entró esa IP?', 'deploy', ['Los éxitos dicen Accepted.'], `grep "Accepted" ${A} | grep "192.0.2.66"`, 'Adivinó la clave de deploy a las 02:19:40. Los otros accesos de deploy son con clave pública desde TI.'),
  mi('De usuario a root', '¿A qué hora (HH:MM:SS) abrió una consola de root con sudo?', '02:21:03', ['Busca sudo y COMMAND.'], `grep "COMMAND=/bin/bash" ${A}`, 'Un sudo hacia /bin/bash da control total. Los otros sudo de deploy recargan nginx, que es normal.'),
  mi('Cuentas con poder', 'Además de root, ¿qué usuario tiene UID 0?', 'sysupd', ['En /etc/passwd, el UID es el tercer campo, separado por dos puntos.'], "awk -F: '$3==0 {print $1}' /etc/passwd", 'UID 0 es root sin importar el nombre.'),
  mi('Sobrevivir al reinicio', 'Una tarea de cron ejecuta un script sospechoso. ¿Cuál es su ruta completa?', '/var/lib/sysupd/agente.sh', ['Mira /etc/crontab y la carpeta /etc/cron.d'], 'cat /etc/cron.d/*', 'Se ejecuta cada 10 minutos como root. Es la persistencia (T1053.003).'),
  mi('Puertas abiertas', '¿Qué puerto en escucha no corresponde a un servidor web?', '4444', ['ss -tulpn muestra puerto y proceso.'], 'ss -tulpn', 'agente.sh escucha en 4444 en todas las interfaces. 22, 80 y 443 son esperables; 9000 solo es local.'),
  mi('Lo que está escondido', 'Hay una nota codificada en una carpeta oculta de /tmp. ¿A qué IP querían enviar los datos?', '198.51.100.77', ['ls -la muestra lo que empieza con punto.', 'base64 -d decodifica.'], 'base64 -d /tmp/.cache/nota.txt', 'La misma IP que recibió los datos de SRV-FILES01 en el SIEM: es el mismo atacante.'),
  mi('Una llave de más', 'Alguien agregó una clave SSH a deploy. ¿Qué comentario tiene al final?', 'operador@vps-7731', ['Está en el authorized_keys de /home/deploy/.ssh'], 'cat /home/deploy/.ssh/authorized_keys', 'Cambiar la contraseña no la elimina. Por eso al erradicar se revisan las claves (T1098.004).'),
  mi('Cambios recientes', '¿Qué archivo PHP apareció en /srv/portal en el último día?', ['/srv/portal/uploads/imagen.php', 'imagen.php', 'uploads/imagen.php'], ['find con -mtime -1 y -name'], 'find /srv/portal -mtime -1 -name "*.php"', 'Un PHP en una carpeta de imágenes es una web shell hasta que se demuestre lo contrario (T1505.003).'),
  mi('La huella', 'Calcula el SHA-256 de ese archivo. ¿Cuáles son sus primeros 8 caracteres?', '', ['sha256sum y la ruta.'], 'sha256sum /srv/portal/uploads/imagen.php', 'El hash permite buscarlo en otros equipos y en inteligencia sin mover el archivo.'),
  mi('Permisos peligrosos', 'Entre los binarios con SUID, ¿cuál está fuera de /usr/bin?', ['/usr/local/bin/respaldo', 'respaldo'], ['find / -perm -4000', 'Agrega 2>/dev/null para quitar los errores.'], 'find / -perm -4000 -type f 2>/dev/null', 'Se creó a las 02:28. Con SUID de root permite volver a tener control total.'),
  mi('El otro atacante', `En ${W}, ¿qué herramienta usa la IP con más errores 404? Escribe su User-Agent.`, ['gobuster/3.6', 'gobuster'], ['El código está en la columna 9 y la IP en la 1.', 'El User-Agent es el último campo entre comillas: cut -d\'"\' -f6'], `awk '$9==404 {print $1}' ${W} | sort | uniq -c | sort -rn | head -3 ; grep "203.0.113.88" ${W} | cut -d'"' -f6 | sort | uniq -c`, 'gobuster prueba nombres de carpetas. Es otra IP y otra hora: no asumas que todo es un solo ataque.'),
]
misionesTerminal[11].r = [sha256(construir()['/srv/portal/uploads/imagen.php'].c).slice(0, 8)]

const norma = (x) => String(x).trim().toLowerCase().replace(/^["'«]|["'»]$/g, '')
export const aciertaTerminal = (m, x) => m.r.some((r) => norma(r) === norma(x)) || (/^[0-9a-f]{64}$/.test(norma(x)) && norma(x).startsWith(m.r[0]))
