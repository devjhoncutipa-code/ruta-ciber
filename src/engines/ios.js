/* Simulador de un switch de capa 3 con Cisco IOS: modos, abreviaturas, ayuda, configuración y misiones. */
import { enCidr } from './consulta/util.js'

const PUERTOS = Array.from({ length: 24 }, (_, i) => `GigabitEthernet0/${i + 1}`)
const nuevoPuerto = () => ({ desc: '', modo: 'dynamic', acceso: 1, voz: 0, nativa: 1, permitidas: 'ALL', noneg: false, apagado: false, ps: null, dhcp: false, tasa: 0, arp: false, rapido: false, bpdu: false })
export function estadoInicial() {
  return {
    nombre: 'Switch', secreto: '', banner: '', dominio: '', rsa: 0, ssh: '1.99', cifrar: false, busca: true, http: true, enruta: false, usuarios: {}, log: [], ntp: [],
    vlans: { 1: 'default' }, i: Object.fromEntries(PUERTOS.map((p) => [p, nuevoPuerto()])), svi: { 1: { ip: '', mask: '', apagado: true, desc: '', in: '', out: '' } },
    lineas: { con: { login: '', clave: '', tiempo: '10 0' }, vty: { login: 'login', clave: '', tiempo: '10 0', transporte: 'all', acl: '' } },
    snoop: { on: false, vlans: [] }, dai: [], acl: {}, guardado: '',
  }
}

const corto = (n) => n.replace('GigabitEthernet', 'Gi').replace('Vlan', 'Vl')
const listaVlans = (t) => {
  const l = []
  for (const x of t.split(',')) {
    const [a, b = a] = x.split('-').map(Number)
    if (!(a >= 1 && b <= 4094 && a <= b)) return null
    for (let v = a; v <= b; v++) l.push(v)
  }
  return l
}
const esIp = (t) => /^\d+(\.\d+){3}$/.test(t || '') && t.split('.').every((x) => +x < 256)
const num = (ip) => ip.split('.').reduce((a, b) => a * 256 + +b, 0)

function leerInterfaces(t) {
  let m = /^(?:range\s+)?v(?:l(?:a(?:n)?)?)?\s*(\d+)$/i.exec(t)
  if (m) return +m[1] >= 1 && +m[1] <= 4094 ? [`Vlan${+m[1]}`] : null
  const rango = /^r(?:a(?:n(?:g(?:e)?)?)?)?\s+/i.test(t)
  const cuerpo = rango ? t.replace(/^\w+\s+/, '') : t
  const l = []
  for (const x of cuerpo.split(',')) {
    m = /^\s*g[a-z]*\s*0\/(\d+)\s*(?:-\s*(?:g[a-z]*\s*0\/)?(\d+))?\s*$/i.exec(x)
    if (!m || (m[2] && !rango)) return null
    for (let n = +m[1]; n <= +(m[2] || m[1]); n++) {
      if (n < 1 || n > 24) return null
      l.push(`GigabitEthernet0/${n}`)
    }
  }
  return l
}

const SERVICIOS = { domain: 53, bootps: 67, bootpc: 68, tftp: 69, www: 80, ntp: 123, snmp: 161, syslog: 514, telnet: 23, ftp: 21, smtp: 25, pop3: 110 }
const NOMBRES = Object.fromEntries(Object.entries(SERVICIOS).map(([a, b]) => [b, a]))
function leerRegla(accion, texto, tipo) {
  const f = texto.trim().toLowerCase().split(/\s+/)
  const direccion = () => {
    const a = f.shift()
    if (a === 'any') return { ip: '0.0.0.0', w: '255.255.255.255' }
    if (a === 'host') return esIp(f[0]) ? { ip: f.shift(), w: '0.0.0.0' } : null
    if (!esIp(a)) return null
    if (!esIp(f[0])) return tipo === 'standard' ? { ip: a, w: '0.0.0.0' } : null
    return { ip: a, w: f.shift() }
  }
  const puerto = () => {
    if (!['eq', 'gt', 'lt', 'range', 'neq'].includes(f[0])) return null
    const op = f.shift()
    const n = () => {
      const x = f.shift()
      return SERVICIOS[x] ?? (/^\d+$/.test(x || '') && +x < 65536 ? +x : NaN)
    }
    return op === 'range' ? { op, a: n(), b: n() } : { op, a: n() }
  }
  const r = { accion, proto: 'ip' }
  if (tipo === 'extended') {
    r.proto = f.shift()
    if (!['ip', 'tcp', 'udp', 'icmp'].includes(r.proto)) return null
  }
  if (!(r.src = direccion())) return null
  if (tipo === 'extended') {
    r.sp = puerto()
    if (!(r.dst = direccion())) return null
    r.dp = puerto()
    if ((r.sp || r.dp) && !['tcp', 'udp'].includes(r.proto)) return null
    if ([r.sp, r.dp].some((p) => p && (Number.isNaN(p.a) || Number.isNaN(p.b ?? 0)))) return null
    if (f[0] === 'established' && r.proto === 'tcp') r.est = !!f.shift()
  }
  if (f[0] === 'log') r.log = !!f.shift()
  return f.length ? null : r
}
const verDir = (d) => (d.w === '255.255.255.255' ? 'any' : d.w === '0.0.0.0' ? `host ${d.ip}` : `${d.ip} ${d.w}`)
const verPuerto = (p) => (p ? ` ${p.op} ${NOMBRES[p.a] || p.a}${p.b ? ' ' + p.b : ''}` : '')
const verRegla = (r, tipo) => `${r.accion}${tipo === 'extended' ? ' ' + r.proto : ''} ${verDir(r.src)}${verPuerto(r.sp)}${r.dst ? ' ' + verDir(r.dst) + verPuerto(r.dp) : ''}${r.est ? ' established' : ''}${r.log ? ' log' : ''}`
const casa = (d, ip) => {
  const libre = num(d.w)
  const fijo = (~libre >>> 0)
  return ((num(d.ip) & fijo) >>> 0) === ((num(ip) & fijo) >>> 0)
}
const casaP = (p, n) => !p || { eq: n === p.a, neq: n !== p.a, gt: n > p.a, lt: n < p.a, range: n >= p.a && n <= p.b }[p.op]
/* paquete: {proto, src, dst, dp} → true si la lista lo permite */
export function pasaAcl(acl, k) {
  if (!acl || !acl.reglas.length) return true
  for (const r of acl.reglas) if ((r.proto === 'ip' || r.proto === k.proto) && casa(r.src, k.src) && (!r.dst || casa(r.dst, k.dst)) && casaP(r.dp, k.dp) && !r.sp && !r.est) return r.accion === 'permit'
  return false
}

export function verConfig(s) {
  const l = ['version 15.2']
  if (s.cifrar) l.push('service password-encryption')
  l.push('!', `hostname ${s.nombre}`, '!')
  const cl = (c) => (s.cifrar ? '7 0822455D0A16' : c)
  if (s.secreto) l.push('enable secret 9 $9$oculto', '!')
  for (const [u, x] of Object.entries(s.usuarios)) l.push(`username ${u}${x.priv !== 1 ? ` privilege ${x.priv}` : ''} ${x.secreto ? 'secret 9 $9$oculto' : `password ${cl(x.clave)}`}`)
  if (s.enruta) l.push('ip routing')
  if (!s.busca) l.push('no ip domain-lookup')
  if (s.dominio) l.push(`ip domain-name ${s.dominio}`)
  if (s.snoop.vlans.length) l.push(`ip dhcp snooping vlan ${s.snoop.vlans.join(',')}`)
  if (s.snoop.on) l.push('ip dhcp snooping')
  if (s.dai.length) l.push(`ip arp inspection vlan ${s.dai.join(',')}`)
  for (const [v, n] of Object.entries(s.vlans)) if (+v !== 1) l.push('!', `vlan ${v}`, ` name ${n}`)
  for (const [n, p] of Object.entries(s.i)) {
    l.push('!', `interface ${n}`)
    if (p.desc) l.push(` description ${p.desc}`)
    if (p.acceso !== 1) l.push(` switchport access vlan ${p.acceso}`)
    if (p.nativa !== 1) l.push(` switchport trunk native vlan ${p.nativa}`)
    if (p.permitidas !== 'ALL') l.push(` switchport trunk allowed vlan ${p.permitidas}`)
    if (p.modo !== 'dynamic') l.push(` switchport mode ${p.modo}`)
    if (p.noneg) l.push(' switchport nonegotiate')
    if (p.voz) l.push(` switchport voice vlan ${p.voz}`)
    if (p.ps) {
      if (p.ps.max !== 1) l.push(` switchport port-security maximum ${p.ps.max}`)
      if (p.ps.modo !== 'shutdown') l.push(` switchport port-security violation ${p.ps.modo}`)
      if (p.ps.pega) l.push(' switchport port-security mac-address sticky')
      if (p.ps.on) l.push(' switchport port-security')
    }
    if (p.arp) l.push(' ip arp inspection trust')
    if (p.apagado) l.push(' shutdown')
    if (p.rapido) l.push(' spanning-tree portfast')
    if (p.bpdu) l.push(' spanning-tree bpduguard enable')
    if (p.tasa) l.push(` ip dhcp snooping limit rate ${p.tasa}`)
    if (p.dhcp) l.push(' ip dhcp snooping trust')
  }
  for (const [v, p] of Object.entries(s.svi)) l.push('!', `interface Vlan${v}`, ...(p.desc ? [` description ${p.desc}`] : []), p.ip ? ` ip address ${p.ip} ${p.mask}` : ' no ip address', ...(p.in ? [` ip access-group ${p.in} in`] : []), ...(p.out ? [` ip access-group ${p.out} out`] : []), ...(p.apagado ? [' shutdown'] : []))
  l.push('!', s.http ? 'ip http server' : 'no ip http server')
  if (s.ssh === '2') l.push('ip ssh version 2')
  for (const [n, a] of Object.entries(s.acl)) l.push('!', `ip access-list ${a.tipo} ${n}`, ...a.reglas.map((r) => ' ' + verRegla(r, a.tipo)))
  for (const h of s.log) l.push(`logging host ${h}`)
  for (const h of s.ntp) l.push(`ntp server ${h}`)
  if (s.banner) l.push(`banner motd ^C${s.banner}^C`)
  for (const [n, x] of [['con 0', s.lineas.con], ['vty 0 15', s.lineas.vty]]) l.push('!', `line ${n}`, ...(x.tiempo !== '10 0' ? [` exec-timeout ${x.tiempo}`] : []), ...(x.clave ? [` password ${cl(x.clave)}`] : []), ...(x.login ? [` ${x.login}`] : []), ...(x.acl ? [` access-class ${x.acl} in`] : []), ...(x.transporte ? [` transport input ${x.transporte}`] : []))
  return [...l, '!', 'end'].join('\n')
}

const P = (t, n) => String(t).padEnd(n)
const conectado = (n) => [1, 2, 3, 5, 8, 12, 24].includes(+n.split('/')[1])
const ESPERA = { trunk: 'trunk' }
const muestra = {
  'running-config': (s) => 'Building configuration...\n\n' + verConfig(s),
  'startup-config': (s) => s.guardado || 'startup-config is not present',
  'vlan brief': (s) => ['VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------', ...Object.entries(s.vlans).map(([v, n]) => {
    const p = Object.entries(s.i).filter(([, x]) => x.modo !== 'trunk' && x.acceso === +v).map(([k]) => corto(k))
    const f = []
    for (let i = 0; i < p.length || i === 0; i += 4) f.push((i ? ' '.repeat(48) : '') + p.slice(i, i + 4).join(', '))
    return `${P(v, 5)}${P(n, 33)}active    ${f.join('\n')}`
  })].join('\n'),
  'interfaces trunk': (s) => {
    const t = Object.entries(s.i).filter(([, x]) => x.modo === 'trunk' && !x.apagado)
    return t.length ? ['Port        Mode             Encapsulation  Status        Native vlan', ...t.map(([n, x]) => `${P(corto(n), 12)}${P('on', 17)}${P('802.1q', 15)}${P('trunking', 14)}${x.nativa}`), '', 'Port        Vlans allowed on trunk', ...t.map(([n, x]) => P(corto(n), 12) + (x.permitidas === 'ALL' ? '1-4094' : x.permitidas))].join('\n') : ''
  },
  'interfaces status': (s) => ['Port      Name               Status       Vlan       Duplex  Speed Type', ...Object.entries(s.i).map(([n, x]) => `${P(corto(n), 10)}${P(x.desc.slice(0, 18), 19)}${P(x.apagado ? 'disabled' : conectado(n) ? 'connected' : 'notconnect', 13)}${P(ESPERA[x.modo] || x.acceso, 11)}${P(conectado(n) ? 'a-full' : 'auto', 8)}${P(conectado(n) ? 'a-1000' : 'auto', 6)}10/100/1000BaseTX`)].join('\n'),
  'ip interface brief': (s) => ['Interface              IP-Address      OK? Method Status                Protocol', ...Object.entries(s.svi).map(([v, x]) => `${P('Vlan' + v, 23)}${P(x.ip || 'unassigned', 16)}YES ${P(x.ip ? 'manual' : 'unset', 7)}${P(x.apagado ? 'administratively down' : 'up', 22)}${x.apagado ? 'down' : 'up'}`), ...Object.entries(s.i).map(([n, x]) => `${P(n, 23)}${P('unassigned', 16)}YES unset  ${P(x.apagado ? 'administratively down' : conectado(n) ? 'up' : 'down', 22)}${!x.apagado && conectado(n) ? 'up' : 'down'}`)].join('\n'),
  'port-security': (s) => ['Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action', '---------------------------------------------------------------------------', ...Object.entries(s.i).filter(([, x]) => x.ps?.on).map(([n, x]) => `${P('   ' + corto(n), 17)}${P(x.ps.max, 15)}${P(conectado(n) ? 1 : 0, 14)}${P(0, 15)}${x.ps.modo[0].toUpperCase() + x.ps.modo.slice(1)}`)].join('\n'),
  'ip dhcp snooping': (s) => [`Switch DHCP snooping is ${s.snoop.on ? 'enabled' : 'disabled'}`, `DHCP snooping is configured on following VLANs:`, s.snoop.vlans.join(',') || 'none', '', 'Interface                  Trusted    Rate limit (pps)', ...Object.entries(s.i).filter(([, x]) => x.dhcp || x.tasa).map(([n, x]) => `${P(n, 27)}${P(x.dhcp ? 'yes' : 'no', 11)}${x.tasa || 'unlimited'}`)].join('\n'),
  'ip dhcp snooping binding': (s) => (s.snoop.on && s.snoop.vlans.includes(10) ? 'MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface\n3C:52:82:1A:07:24   10.20.10.24      84211       dhcp-snooping   10    GigabitEthernet0/2\nTotal number of bindings: 1' : 'Total number of bindings: 0'),
  'ip arp inspection': (s) => ['Source Mac Validation      : Disabled', '', ' Vlan     Configuration    Operation', ...s.dai.map((v) => ` ${P(v, 9)}Enabled          Active`)].join('\n'),
  'access-lists': (s) => Object.entries(s.acl).map(([n, a]) => [`${a.tipo === 'extended' ? 'Extended' : 'Standard'} IP access list ${n}`, ...a.reglas.map((r, i) => `    ${(i + 1) * 10} ${verRegla(r, a.tipo)}`)].join('\n')).join('\n'),
  'ip ssh': (s) => (s.rsa ? `SSH Enabled - version ${s.ssh === '2' ? '2.0' : '1.99'}\nAuthentication timeout: 120 secs; Authentication retries: 3` : 'SSH Disabled - version 1.99\n%Please create RSA keys to enable SSH (and of atleast 768 bits for SSH v2).'),
  version: (s) => `Cisco IOS Software (simulado), Version 15.2\n${s.nombre} uptime is 3 weeks, 2 days\n24 Gigabit Ethernet interfaces`,
  'mac address-table': (s) => ['Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----', ...Object.entries(s.i).filter(([n, x]) => conectado(n) && !x.apagado).map(([n, x], i) => `${P(String(x.modo === 'trunk' ? x.nativa : x.acceso).padStart(4), 8)}3c52.821a.07${(36 + i * 7).toString(16)}    ${P(x.ps?.on && x.ps.pega ? 'STATIC' : 'DYNAMIC', 12)}${corto(n)}`)].join('\n'),
  'cdp neighbors': () => 'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID\nSW-CORE          Gig 0/24          141            R S I   WS-C3850  Gig 1/0/2',
  history: (s, c) => c.hist.slice(-10).map((x) => '  ' + x).join('\n'),
}

/* Cada orden es un patrón. Los trozos <n>, <ip>, PALABRA y LINEA son parámetros. */
const O = (modos, patron, ayuda, f) => ({ modos: modos.split(' '), p: patron.split(' '), ayuda, f })
const cada = (f) => (c, a, no) => {
  let aviso
  for (const n of c.sel) {
    const r = f(n.startsWith('Vlan') ? c.s.svi[n.slice(4)] : c.s.i[n], a, no, c.s, n)
    if (r?.startsWith('%Warning')) aviso = r
    else if (r) return r
  }
  return aviso
}
const fisico = (f) => (c, a, no) => (c.sel[0].startsWith('Vlan') ? "% Invalid input detected at '^' marker. (esta orden es para puertos físicos)" : cada(f)(c, a, no))
const deSvi = (f) => (c, a, no) => (c.sel[0].startsWith('Vlan') ? cada(f)(c, a, no) : "% Invalid input detected at '^' marker. (en este switch, la IP va en una interfaz VLAN)")
const poner = (k, v) => (c, a, no) => {
  c.s[k] = no ? { nombre: 'Switch', busca: false, http: false, cifrar: false, enruta: false }[k] ?? '' : v === undefined ? a[0] : v
}
const lista = (k) => (c, a, no) => {
  c.s[k] = no ? c.s[k].filter((x) => x !== a[0]) : [...new Set([...c.s[k], a[0]])]
}
const segura = (x) => (x.ps ??= { on: false, max: 1, modo: 'shutdown', pega: false })
const guardar = (c) => {
  c.s.guardado = verConfig(c.s)
  return 'Building configuration...\n[OK]'
}
const vlansSet = (toma) => (c, a, no) => {
  const l = listaVlans(a[0] || '1-4094')
  if (!l) return '% Bad VLAN list'
  const o = toma(c.s)
  const act = o.get()
  o.set(no ? act.filter((x) => !l.includes(x)) : [...new Set([...act, ...l])].sort((x, y) => x - y))
}

const ORDENES = [
  O('usuario priv', 'enable', 'Entrar al modo privilegiado', (c) => { c.modo = 'priv' }),
  O('priv', 'configure terminal', 'Entrar al modo de configuración global', (c) => { c.modo = 'config'; return 'Enter configuration commands, one per line.  End with CNTL/Z.' }),
  O('priv', 'copy running-config startup-config', 'Guardar la configuración', (c) => 'Destination filename [startup-config]?\n' + guardar(c)),
  O('priv', 'write memory', 'Guardar la configuración', guardar), O('priv', 'write', 'Guardar la configuración', guardar),
  O('priv', 'disable', 'Volver al modo de usuario', (c) => { c.modo = 'usuario' }),
  O('usuario priv', 'ping <ip>', 'Probar conectividad', (c, [ip]) => { const ok = Object.values(c.s.svi).some((x) => x.ip && !x.apagado && enCidr(ip, `${x.ip}/${num(x.mask).toString(2).replace(/0/g, '').length}`)); return `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n${ok ? '.!!!!' : '.....'}\nSuccess rate is ${ok ? 80 : 0} percent (${ok ? 4 : 0}/5)` }),
  ...Object.keys(muestra).map((k) => O(/^(version|ip interface brief|vlan brief|history)$/.test(k) ? 'usuario priv' : 'priv', 'show ' + k, 'Mostrar información', (c) => muestra[k](c.s, c))),
  O('priv', 'show port-security interface LINEA', 'Detalle de un puerto', (c, [t]) => { const n = leerInterfaces(t); const x = n && c.s.i[n[0]]; if (!x) return "% Invalid input detected at '^' marker."; const p = x.ps || { on: false, max: 1, modo: 'shutdown', pega: false }; return `Port Security              : ${p.on ? 'Enabled' : 'Disabled'}\nPort Status                : ${p.on ? 'Secure-up' : 'Secure-down'}\nViolation Mode             : ${p.modo[0].toUpperCase() + p.modo.slice(1)}\nMaximum MAC Addresses      : ${p.max}\nSticky MAC Addresses       : ${p.on && p.pega ? 1 : 0}\nSecurity Violation Count   : 0` }),
  O('config', 'hostname PALABRA', 'Nombre del equipo', (c, [n], no) => (!no && !/^[a-z][\w-]{0,62}$/i.test(n) ? '% Hostname contains one or more illegal characters.' : poner('nombre')(c, [n], no))),
  O('config', 'enable secret LINEA', 'Contraseña de modo privilegiado, con hash', poner('secreto')),
  O('config', 'enable password LINEA', 'Contraseña débil (evítala)', () => '% Aviso del simulador: usa «enable secret»; «enable password» se guarda de forma reversible.'),
  O('config', 'service password-encryption', 'Ofuscar contraseñas en la configuración', poner('cifrar', true)),
  O('config', 'banner motd LINEA', 'Aviso legal al conectarse', (c, [t], no) => { if (no) { c.s.banner = ''; return } const d = t[0]; const fin = t.indexOf(d, 1); if (fin < 0) return '% Escribe el texto entre dos delimitadores, por ejemplo: banner motd #Solo personal autorizado#'; c.s.banner = t.slice(1, fin) }),
  O('config', 'username PALABRA privilege <0-15> secret LINEA', 'Cuenta local', (c, [u, p, x], no) => { if (no) delete c.s.usuarios[u]; else c.s.usuarios[u] = { priv: +p, secreto: x } }),
  O('config', 'username PALABRA secret LINEA', 'Cuenta local con hash', (c, [u, x], no) => { if (no) delete c.s.usuarios[u]; else c.s.usuarios[u] = { priv: 1, secreto: x } }),
  O('config', 'username PALABRA password LINEA', 'Cuenta local con clave reversible', (c, [u, x], no) => { if (no) delete c.s.usuarios[u]; else c.s.usuarios[u] = { priv: 1, clave: x } }),
  O('config', 'ip domain-name PALABRA', 'Dominio (necesario para las claves RSA)', poner('dominio')), O('config', 'ip domain name PALABRA', 'Dominio', poner('dominio')),
  O('config', 'ip domain-lookup', 'Resolver nombres mal escritos', poner('busca', true)), O('config', 'ip domain lookup', 'Resolver nombres mal escritos', poner('busca', true)),
  O('config', 'crypto key generate rsa modulus <360-4096>', 'Crear las claves para SSH', (c, [b]) => { if (c.s.nombre === 'Switch') return '% Please define a hostname other than Switch.'; if (!c.s.dominio) return '% Please define a domain-name first.'; c.s.rsa = +b; return `The name for the keys will be: ${c.s.nombre}.${c.s.dominio}\n% Generating ${b} bit RSA keys, keys will be non-exportable...\n[OK] (elapsed time was 2 seconds)` }),
  O('config', 'ip ssh version <1-2>', 'Versión de SSH', (c, [v], no) => { if (!no && +v === 2 && c.s.rsa < 768) return 'Please create RSA keys (of atleast 768 bits size) to enable SSH v2.'; c.s.ssh = no ? '1.99' : v }),
  O('config', 'ip http server', 'Servidor web sin cifrar', poner('http', true)), O('config', 'ip routing', 'Enrutamiento entre VLAN', poner('enruta', true)),
  O('config', 'logging host <ip>', 'Enviar registros a un servidor syslog', lista('log')), O('config', 'ntp server <ip>', 'Sincronizar la hora', lista('ntp')),
  O('config', 'vlan LINEA', 'Crear o editar VLAN', (c, [t], no) => { const l = listaVlans(t); if (!l) return '% Bad VLAN list'; if (no) { for (const v of l) if (v !== 1) delete c.s.vlans[v]; return } for (const v of l) c.s.vlans[v] ??= 'VLAN' + String(v).padStart(4, '0'); c.modo = 'vlan'; c.sel = l }),
  O('vlan', 'name PALABRA', 'Nombre de la VLAN', (c, [n], no) => { if (c.sel.length > 1) return '% Solo se puede nombrar una VLAN a la vez.'; c.s.vlans[c.sel[0]] = no ? 'VLAN' + String(c.sel[0]).padStart(4, '0') : n }),
  O('config', 'interface LINEA', 'Elegir interfaz o rango', (c, [t], no) => { const l = leerInterfaces(t); if (!l) return "% Invalid input detected at '^' marker. (ejemplos: g0/1 · range g0/1 - 12 · vlan 10)"; if (no) { if (l[0].startsWith('Vlan')) delete c.s.svi[l[0].slice(4)]; return } if (l[0].startsWith('Vlan')) c.s.svi[l[0].slice(4)] ??= { ip: '', mask: '', apagado: false, desc: '', in: '', out: '' }; c.modo = 'if'; c.sel = l; c.rango = l.length > 1 }),
  O('config', 'line console 0', 'Puerto de consola', (c) => { c.modo = 'line'; c.sel = ['con'] }), O('config', 'line con 0', 'Puerto de consola', (c) => { c.modo = 'line'; c.sel = ['con'] }),
  O('config', 'line vty <0-15> <0-15>', 'Acceso remoto', (c, [a, b]) => { c.modo = 'line'; c.sel = ['vty']; if (a !== '0' || b !== '15') return '% El simulador configura siempre las líneas 0 a 15 juntas.' }),
  O('config', 'ip dhcp snooping', 'Activar DHCP snooping', (c, a, no) => { c.s.snoop.on = !no }),
  O('config', 'ip dhcp snooping vlan PALABRA', 'VLAN protegidas', vlansSet((s) => ({ get: () => s.snoop.vlans, set: (v) => { s.snoop.vlans = v } }))),
  O('config', 'ip arp inspection vlan PALABRA', 'Activar DAI en unas VLAN', vlansSet((s) => ({ get: () => s.dai, set: (v) => { s.dai = v } }))),
  ...['extended', 'standard'].map((t) => O('config', `ip access-list ${t} PALABRA`, `Lista de acceso ${t === 'extended' ? 'extendida' : 'estándar'}`, (c, [n], no) => { if (no) { delete c.s.acl[n]; return } if (c.s.acl[n] && c.s.acl[n].tipo !== t) return '% Ya existe una lista con ese nombre y otro tipo.'; c.s.acl[n] ??= { tipo: t, reglas: [] }; c.modo = 'acl'; c.sel = [n] })),
  ...['permit', 'deny'].map((x) => O('acl', `${x} LINEA`, x === 'permit' ? 'Permitir' : 'Denegar', (c, [t], no) => { const a = c.s.acl[c.sel[0]]; const r = leerRegla(x, t, a.tipo); if (!r) return `% Invalid input detected at '^' marker. (forma: ${x} ${a.tipo === 'extended' ? 'tcp|udp|icmp|ip ORIGEN WILDCARD DESTINO WILDCARD [eq PUERTO] [log]' : 'ORIGEN WILDCARD'})`; const v = verRegla(r, a.tipo); if (no) a.reglas = a.reglas.filter((y) => verRegla(y, a.tipo) !== v); else if (!a.reglas.some((y) => verRegla(y, a.tipo) === v)) a.reglas.push(r) })),
  O('if', 'description LINEA', 'Texto descriptivo', cada((x, [t], no) => { x.desc = no ? '' : t })),
  O('if', 'shutdown', 'Apagar la interfaz', cada((x, a, no) => { x.apagado = !no })),
  ...['access', 'trunk'].map((m) => O('if', `switchport mode ${m}`, m === 'access' ? 'Puerto de usuario' : 'Enlace troncal', fisico((x, a, no) => { x.modo = no ? 'dynamic' : m }))),
  O('if', 'switchport access vlan <1-4094>', 'VLAN del puerto', fisico((x, [v], no, s) => { if (no) { x.acceso = 1; return } x.acceso = +v; if (!s.vlans[v]) { s.vlans[v] = 'VLAN' + v.padStart(4, '0') } })),
  O('if', 'switchport voice vlan <1-4094>', 'VLAN de voz', fisico((x, [v], no) => { x.voz = no ? 0 : +v })),
  O('if', 'switchport nonegotiate', 'Desactivar DTP', fisico((x, a, no, s, n) => { if (!no && x.modo === 'dynamic') return `Command rejected: Conflict between 'nonegotiate' and 'dynamic' status on this interface: ${corto(n)}`; x.noneg = !no })),
  O('if', 'switchport trunk native vlan <1-4094>', 'VLAN nativa', fisico((x, [v], no) => { x.nativa = no ? 1 : +v })),
  O('if', 'switchport trunk allowed vlan PALABRA', 'VLAN permitidas', fisico((x, [t], no) => { if (!no && !listaVlans(t)) return '% Bad VLAN allowed list'; x.permitidas = no ? 'ALL' : t })),
  O('if', 'switchport trunk encapsulation dot1q', 'Etiquetado 802.1Q', fisico(() => {})),
  O('if', 'switchport port-security', 'Activar la seguridad de puerto', fisico((x, a, no, s, n) => { if (!no && x.modo === 'dynamic') return `Command rejected: ${n} is a dynamic port.`; segura(x).on = !no })),
  O('if', 'switchport port-security maximum <1-8192>', 'Máximo de MAC', fisico((x, [m], no) => { segura(x).max = no ? 1 : +m })),
  ...['protect', 'restrict', 'shutdown'].map((v) => O('if', `switchport port-security violation ${v}`, { protect: 'Descarta sin avisar', restrict: 'Descarta, cuenta y registra', shutdown: 'Apaga el puerto (err-disabled)' }[v], fisico((x, a, no) => { segura(x).modo = no ? 'shutdown' : v }))),
  O('if', 'switchport port-security mac-address sticky', 'Aprender y fijar las MAC', fisico((x, a, no) => { segura(x).pega = !no })),
  O('if', 'ip dhcp snooping trust', 'Confiar en las ofertas DHCP', fisico((x, a, no) => { x.dhcp = !no })), O('if', 'ip dhcp snooping limit rate <1-2048>', 'Límite de paquetes DHCP por segundo', fisico((x, [r], no) => { x.tasa = no ? 0 : +r })),
  O('if', 'ip arp inspection trust', 'Confiar en el ARP de este puerto', fisico((x, a, no) => { x.arp = !no })),
  O('if', 'spanning-tree portfast', 'Paso directo a reenvío', fisico((x, a, no) => { x.rapido = !no; if (!no) return '%Warning: portfast should only be enabled on ports connected to a single host.' })),
  O('if', 'spanning-tree bpduguard enable', 'Apagar el puerto si recibe BPDU', fisico((x, a, no) => { x.bpdu = !no })),
  O('if', 'ip address <ip> <ip>', 'Dirección IP', deSvi((x, [ip, m], no) => { x.ip = no ? '' : ip; x.mask = no ? '' : m })),
  ...['in', 'out'].map((d) => O('if', `ip access-group PALABRA ${d}`, `Aplicar lista (${d})`, deSvi((x, [n], no) => { x[d] = no ? '' : n }))),
  O('line', 'password LINEA', 'Contraseña de la línea', (c, [t], no) => { c.s.lineas[c.sel[0]].clave = no ? '' : t }),
  O('line', 'login local', 'Pedir usuario y clave locales', (c, a, no) => { c.s.lineas[c.sel[0]].login = no ? '' : 'login local' }), O('line', 'login', 'Pedir solo la clave de la línea', (c, a, no) => { c.s.lineas[c.sel[0]].login = no ? '' : 'login' }),
  O('line', 'exec-timeout <0-35791> <0-2147483>', 'Cerrar sesiones inactivas', (c, [m, s], no) => { c.s.lineas[c.sel[0]].tiempo = no ? '10 0' : `${m} ${s}` }), O('line', 'exec-timeout <0-35791>', 'Cerrar sesiones inactivas', (c, [m], no) => { c.s.lineas[c.sel[0]].tiempo = no ? '10 0' : `${m} 0` }),
  ...['ssh', 'telnet', 'all', 'none'].map((t) => O('line', `transport input ${t}`, 'Protocolos de entrada', (c, a, no) => { c.s.lineas[c.sel[0]].transporte = no ? 'all' : t })),
  O('line', 'access-class PALABRA in', 'Limitar quién se conecta', (c, [n], no) => { c.s.lineas[c.sel[0]].acl = no ? '' : n }),
]

const SUF = { usuario: '>', priv: '#', config: '(config)#', vlan: '(config-vlan)#', line: '(config-line)#' }
const esParam = (t) => /^(<|PALABRA$|LINEA$)/.test(t)
const valeParam = (t, v) => {
  if (t === '<ip>') return esIp(v)
  const m = /^<(\d+)-(\d+)>$/.exec(t)
  return m ? /^\d+$/.test(v) && +v >= +m[1] && +v <= +m[2] : true
}

export function crearIos(estado = estadoInicial()) {
  const c = { s: estado, modo: 'usuario', sel: [], rango: false, hist: [] }
  const indicador = () => c.s.nombre + (c.modo === 'if' ? (c.rango ? '(config-if-range)#' : '(config-if)#') : c.modo === 'acl' ? `(config-${c.s.acl[c.sel[0]]?.tipo === 'standard' ? 'std' : 'ext'}-nacl)#` : SUF[c.modo])
  const delModo = (m) => ORDENES.filter((o) => o.modos.includes(m))

  /* Avanza palabra a palabra descartando patrones; así salen gratis las abreviaturas y la ayuda. */
  const recorre = (fichas, modo) => {
    let vivos = delModo(modo).map((o) => ({ o, a: [] }))
    for (let i = 0; i < fichas.length; i++) {
      const t = fichas[i]
      const lin = vivos.filter((v) => v.fin)
      const resto = vivos.filter((v) => !v.fin && v.o.p.length > i)
      const lit = resto.filter((v) => !esParam(v.o.p[i]) && v.o.p[i].startsWith(t.toLowerCase()))
      const exactas = lit.filter((v) => v.o.p[i] === t.toLowerCase())
      const uso = exactas.length ? exactas : lit
      const palabras = new Set(uso.map((v) => v.o.p[i]))
      if (palabras.size > 1) return { error: 'ambiguo', i, opciones: [...palabras] }
      let sig = uso
      if (!sig.length) {
        sig = resto.filter((v) => esParam(v.o.p[i]) && valeParam(v.o.p[i], t))
        for (const v of sig) {
          if (v.o.p[i] === 'LINEA') {
            v.a.push(fichas.slice(i).join(' '))
            v.fin = true
          } else v.a.push(t)
        }
      }
      sig = [...sig, ...lin]
      if (!sig.length) return { error: 'mal', i }
      vivos = sig
    }
    return { vivos }
  }
  const siguientes = (vivos, n) => {
    const m = new Map()
    for (const { o, fin } of vivos) {
      const t = fin ? '<cr>' : o.p[n] || '<cr>'
      if (!m.has(t)) m.set(t, n === o.p.length - 1 || !o.p[n] ? (o.p[n] ? o.ayuda : '') : '')
    }
    return [...m].sort((a, b) => (a[0] === '<cr>') - (b[0] === '<cr>') || a[0].localeCompare(b[0]))
  }
  const PROPIAS = { exit: 'Salir de este modo', end: 'Volver al modo privilegiado', no: 'Negar una orden', do: 'Ejecutar una orden privilegiada' }
  const nombre = { PALABRA: 'WORD', LINEA: 'LINE', '<ip>': 'A.B.C.D' }

  function ayuda(txt) {
    let modo = c.modo
    let f = txt.trim().split(/\s+/).filter(Boolean)
    const parcial = txt && !/\s$/.test(txt) ? f.pop() : ''
    if (f[0] === 'do' && !['usuario', 'priv'].includes(modo)) {
      modo = 'priv'
      f = f.slice(1)
    } else if (f[0] === 'no') f = f.slice(1)
    const r = recorre(f, modo)
    if (r.error) return r.error === 'ambiguo' ? '% Ambiguous command' : '% Unrecognized command'
    let l = siguientes(r.vivos, f.length)
    if (!f.length) l = [...l, ...Object.entries(PROPIAS).filter(([k]) => k === 'exit' || !['usuario', 'priv'].includes(modo))]
    if (parcial) l = l.filter(([t]) => t.startsWith(parcial.toLowerCase()))
    if (!l.length) return '% Unrecognized command'
    return parcial ? l.map(([t]) => t).join('  ') : l.map(([t, a]) => `  ${P(nombre[t] || t, 14)} ${a}`).join('\n')
  }

  function ejecutar(linea) {
    const cruda = linea.trim()
    if (cruda.endsWith('?')) return { texto: ayuda(linea.replace(/^\s+/, '').replace(/\?\s*$/, '')) }
    if (!cruda || cruda[0] === '!') return { texto: '' }
    c.hist.push(cruda)
    let f = cruda.split(/\s+/)
    let modo = c.modo
    const conf = !['usuario', 'priv'].includes(modo)
    const w = f[0].toLowerCase()
    if (w === 'exit' || w === 'ex') {
      c.modo = conf ? (modo === 'config' ? 'priv' : 'config') : 'usuario'
      c.rango = false
      return { texto: '' }
    }
    if (conf && w === 'end') {
      c.modo = 'priv'
      c.rango = false
      return { texto: '' }
    }
    let salto = 0
    let no = false
    if (conf && w === 'do') {
      modo = 'priv'
      salto = 1
    } else if (conf && w === 'no') {
      no = true
      salto = 1
    }
    f = f.slice(salto)
    let r = recorre(f, modo)
    /* IOS acepta órdenes globales desde un submodo. */
    if (r.error === 'mal' && conf && modo !== 'config' && modo !== 'priv') {
      const g = recorre(f, 'config')
      if (!g.error) r = g
    }
    if (r.error === 'ambiguo') return { texto: `% Ambiguous command:  "${cruda}"\n  Puede ser: ${r.opciones.join(', ')}`, error: true }
    if (r.error) {
      const partes = [...linea.matchAll(/\S+/g)]
      const pos = indicador().length + (partes[r.i + salto]?.index ?? 0)
      const otro = Object.entries({ priv: 'el modo privilegiado (enable)', config: 'el modo de configuración (configure terminal)', if: 'una interfaz (interface …)', line: 'una línea (line vty 0 15)' }).find(([m]) => m !== modo && !recorre(f, m).error)
      return { texto: `${' '.repeat(pos)}^\n% Invalid input detected at '^' marker.${otro ? `\n  Pista del simulador: esa orden existe en ${otro[1]}.` : ''}`, error: true }
    }
    const completos = r.vivos.filter((v) => v.fin || v.o.p.length === f.length)
    const v = completos[0] || (no && f.length ? r.vivos[0] : null)
    if (!v) return { texto: '% Incomplete command.', error: true }
    const salida = v.o.f(c, v.a, no) || ''
    return { texto: salida, error: /^(%(?!Warning| Generating)|Command rejected|Please create)/.test(salida) }
  }

  function completar(txt) {
    const f = txt.split(/\s+/)
    const ult = f.pop()
    if (!ult) return { texto: txt, opciones: [] }
    const conf = !['usuario', 'priv'].includes(c.modo)
    const es = conf && f[0] === 'do'
    const base = es || (conf && f[0] === 'no') ? f.slice(1) : f
    const r = recorre(base.filter(Boolean), es ? 'priv' : c.modo)
    if (r.error) return { texto: txt, opciones: [] }
    const l = siguientes(r.vivos, base.length).map(([t]) => t).filter((t) => !esParam(t) && t !== '<cr>' && t.startsWith(ult.toLowerCase()))
    return l.length === 1 ? { texto: txt.slice(0, txt.length - ult.length) + l[0] + ' ', opciones: [] } : { texto: txt, opciones: l }
  }
  return { ejecutar, completar, ayuda, indicador, historial: () => c.hist, estado: () => c.s }
}

const G = (s, a, b) => Array.from({ length: b - a + 1 }, (_, i) => s.i[`GigabitEthernet0/${a + i}`])
const t = (texto, ok) => ({ texto, ok })
const BASE = ['enable', 'configure terminal']
export const misionesIos = [
  { id: 'base', titulo: 'Configuración base segura', nivel: 1, previo: [], contexto: 'Llega un switch nuevo, sin configurar. Déjalo listo antes de conectarlo.', tareas: [
    t('Nómbralo SW-PISO2', (s) => s.nombre === 'SW-PISO2'), t('Protege el modo privilegiado con una clave con hash', (s) => !!s.secreto), t('Ofusca el resto de contraseñas de la configuración', (s) => s.cifrar), t('Pon un aviso legal al conectarse', (s) => !!s.banner), t('Apaga el servidor web sin cifrar', (s) => !s.http), t('Envía los registros a 10.20.30.50', (s) => s.log.includes('10.20.30.50')), t('Sincroniza la hora con 10.20.30.5', (s) => s.ntp.includes('10.20.30.5')), t('Guarda la configuración', (s) => /hostname SW-PISO2/.test(s.guardado)),
  ], sol: [...BASE, 'hostname SW-PISO2', 'enable secret Una-Frase-Larga-2026', 'service password-encryption', 'banner motd #Solo personal autorizado#', 'no ip http server', 'logging host 10.20.30.50', 'ntp server 10.20.30.5', 'end', 'copy running-config startup-config'], ex: 'Sin hora correcta ni registros remotos, el SOC no puede reconstruir qué pasó. El aviso legal no detiene a nadie, pero respalda acciones posteriores.' },
  { id: 'ssh', titulo: 'Administración solo por SSH', nivel: 1, previo: [...BASE, 'hostname SW-PISO2', 'enable secret x', 'end'], contexto: 'El switch acepta Telnet: usuario y clave viajan en claro. La red de administración es 10.20.99.0/24.', tareas: [
    t('Define el dominio quilla.example', (s) => s.dominio === 'quilla.example'), t('Crea claves RSA de 2048 bits o más', (s) => s.rsa >= 2048), t('Fuerza SSH versión 2', (s) => s.ssh === '2'), t('Crea el usuario admin con «secret»', (s) => !!s.usuarios.admin?.secreto), t('En las VTY, pide usuario local', (s) => s.lineas.vty.login === 'login local'), t('En las VTY, acepta solo SSH', (s) => s.lineas.vty.transporte === 'ssh'), t('Cierra sesiones tras 5 minutos o menos', (s) => { const [m, x] = s.lineas.vty.tiempo.split(' ').map(Number); const n = m * 60 + x; return n > 0 && n <= 300 }),
    t('Permite entrar solo desde 10.20.99.0/24', (s) => { const a = s.acl[s.lineas.vty.acl]; return !!a?.reglas.length && pasaAcl(a, { proto: 'tcp', src: '10.20.99.14', dst: '10.20.99.2', dp: 22 }) && !pasaAcl(a, { proto: 'tcp', src: '10.20.10.24', dst: '10.20.99.2', dp: 22 }) }),
  ], sol: [...BASE, 'ip domain-name quilla.example', 'crypto key generate rsa modulus 2048', 'ip ssh version 2', 'username admin privilege 15 secret Otra-Frase-Larga-26', 'ip access-list standard GESTION', 'permit 10.20.99.0 0.0.0.255', 'exit', 'line vty 0 15', 'login local', 'transport input ssh', 'exec-timeout 5 0', 'access-class GESTION in', 'end'], ex: 'Las claves RSA necesitan nombre y dominio porque se llaman nombre.dominio. «login local» usa los usuarios creados; «login» a secas pediría la clave de la línea.' },
  { id: 'vlan', titulo: 'Separar áreas con VLAN', nivel: 1, previo: [...BASE, 'hostname SW-PISO2', 'end'], contexto: 'Usuarios e invitados comparten la misma red. Sepáralos.', tareas: [
    t('Crea la VLAN 10 con nombre USUARIOS', (s) => s.vlans[10] === 'USUARIOS'), t('Crea la VLAN 50 con nombre INVITADOS', (s) => s.vlans[50] === 'INVITADOS'), t('Puertos 1 a 12: acceso, VLAN 10', (s) => G(s, 1, 12).every((p) => p.modo === 'access' && p.acceso === 10)), t('Puertos 13 a 16: acceso, VLAN 50', (s) => G(s, 13, 16).every((p) => p.modo === 'access' && p.acceso === 50)), t('Apaga los puertos libres 17 a 23', (s) => G(s, 17, 23).every((p) => p.apagado) && !G(s, 1, 16).some((p) => p.apagado)),
  ], sol: [...BASE, 'vlan 10', 'name USUARIOS', 'vlan 50', 'name INVITADOS', 'interface range g0/1 - 12', 'switchport mode access', 'switchport access vlan 10', 'interface range g0/13 - 16', 'switchport mode access', 'switchport access vlan 50', 'interface range g0/17 - 23', 'shutdown', 'end', 'show vlan brief'], ex: 'Dos VLAN no se ven entre sí en capa 2. Un puerto libre encendido es una puerta abierta para quien entre a la oficina.' },
  { id: 'troncal', titulo: 'Un troncal sin sorpresas', nivel: 2, previo: [...BASE, 'hostname SW-PISO2', 'vlan 10', 'name USUARIOS', 'vlan 50', 'name INVITADOS', 'end'], contexto: 'El puerto 24 va al switch central y negocia solo. Eso permite saltos entre VLAN.', tareas: [
    t('Crea la VLAN 999 con nombre NATIVA', (s) => s.vlans[999] === 'NATIVA'), t('Puerto 24 en modo troncal fijo', (s) => G(s, 24, 24)[0].modo === 'trunk'), t('VLAN nativa 999', (s) => G(s, 24, 24)[0].nativa === 999), t('Permite solo las VLAN 10 y 50', (s) => (listaVlans(G(s, 24, 24)[0].permitidas) || []).join() === '10,50'), t('Desactiva la negociación DTP', (s) => G(s, 24, 24)[0].noneg),
  ], sol: [...BASE, 'vlan 999', 'name NATIVA', 'interface g0/24', 'switchport mode trunk', 'switchport trunk native vlan 999', 'switchport trunk allowed vlan 10,50', 'switchport nonegotiate', 'end', 'show interfaces trunk'], ex: 'Una VLAN nativa sin usuarios frena el doble etiquetado; quitar DTP impide que un equipo se haga pasar por switch.' },
  { id: 'puerto', titulo: 'Puertos de usuario protegidos', nivel: 2, previo: [...BASE, 'hostname SW-PISO2', 'vlan 10', 'name USUARIOS', 'interface range g0/1 - 12', 'switchport access vlan 10', 'end'], contexto: 'Alguien conectó un mini switch bajo su escritorio (puertos 1 a 12).', tareas: [
    t('Pon los puertos 1 a 12 en modo acceso', (s) => G(s, 1, 12).every((p) => p.modo === 'access')), t('Activa port security', (s) => G(s, 1, 12).every((p) => p.ps?.on)), t('Máximo 2 MAC por puerto', (s) => G(s, 1, 12).every((p) => p.ps?.max === 2)), t('Que aprenda y fije las MAC', (s) => G(s, 1, 12).every((p) => p.ps?.pega)), t('Ante una violación, descarta y registra sin apagar', (s) => G(s, 1, 12).every((p) => p.ps?.modo === 'restrict')), t('Activa PortFast y BPDU Guard', (s) => G(s, 1, 12).every((p) => p.rapido && p.bpdu)),
  ], sol: [...BASE, 'interface range g0/1 - 12', 'switchport mode access', 'switchport port-security', 'switchport port-security maximum 2', 'switchport port-security mac-address sticky', 'switchport port-security violation restrict', 'spanning-tree portfast', 'spanning-tree bpduguard enable', 'end', 'show port-security'], ex: '«protect» descarta en silencio, «restrict» además registra y «shutdown» deja el puerto en err-disabled. BPDU Guard apaga el puerto si aparece otro switch que hable STP.' },
  { id: 'capa2', titulo: 'DHCP falso y ARP falso', nivel: 3, previo: [...BASE, 'hostname SW-PISO2', 'vlan 10', 'name USUARIOS', 'interface range g0/1 - 12', 'switchport mode access', 'switchport access vlan 10', 'interface g0/24', 'switchport mode trunk', 'end'], contexto: 'Un equipo repartió direcciones IP falsas y otro suplantó la puerta de enlace. El servidor DHCP real está detrás del puerto 24.', tareas: [
    t('Activa DHCP snooping de forma global', (s) => s.snoop.on), t('Actívalo en la VLAN 10', (s) => s.snoop.vlans.includes(10)), t('Confía solo en el puerto 24', (s) => Object.entries(s.i).filter(([, p]) => p.dhcp).map(([n]) => n).join() === 'GigabitEthernet0/24'), t('Limita a 15 paquetes DHCP por segundo los puertos 1 a 12', (s) => G(s, 1, 12).every((p) => p.tasa === 15)), t('Activa la inspección ARP en la VLAN 10', (s) => s.dai.includes(10)), t('Confía en el ARP solo en el puerto 24', (s) => Object.entries(s.i).filter(([, p]) => p.arp).map(([n]) => n).join() === 'GigabitEthernet0/24'),
  ], sol: [...BASE, 'ip dhcp snooping', 'ip dhcp snooping vlan 10', 'ip arp inspection vlan 10', 'interface g0/24', 'ip dhcp snooping trust', 'ip arp inspection trust', 'interface range g0/1 - 12', 'ip dhcp snooping limit rate 15', 'end', 'show ip dhcp snooping'], ex: 'DAI compara cada ARP con la tabla que construye DHCP snooping: por eso van en ese orden. Los equipos con IP fija necesitan una entrada manual.' },
  { id: 'acl', titulo: 'Invitados: internet sí, empresa no', nivel: 3, previo: [...BASE, 'hostname SW-PISO2', 'ip routing', 'vlan 50', 'name INVITADOS', 'interface vlan 50', 'ip address 10.50.0.1 255.255.255.0', 'no shutdown', 'end'], contexto: 'La red de invitados es 10.50.0.0/24 (VLAN 50). Todo lo interno vive en 10.0.0.0/8 y el DNS es 10.20.30.5.', tareas: [
    t('Aplica una ACL extendida de entrada en la interfaz VLAN 50', (s) => s.acl[s.svi[50]?.in]?.tipo === 'extended'), t('Permite DNS (UDP 53) hacia 10.20.30.5', (s) => aclInv(s, 'udp', '10.20.30.5', 53, true)), t('Bloquea todo lo demás hacia 10.0.0.0/8', (s) => aclInv(s, 'tcp', '10.20.30.10', 443, false) && aclInv(s, 'tcp', '10.20.30.5', 445, false) && aclInv(s, 'udp', '10.20.30.7', 53, false)), t('Registra lo bloqueado', (s) => !!s.acl[s.svi[50]?.in]?.reglas.some((r) => r.accion === 'deny' && r.log)), t('Permite el resto (internet)', (s) => aclInv(s, 'tcp', '203.0.113.150', 443, true)),
  ], sol: [...BASE, 'ip access-list extended INVITADOS', 'permit udp 10.50.0.0 0.0.0.255 host 10.20.30.5 eq domain', 'deny ip any 10.0.0.0 0.255.255.255 log', 'permit ip any any', 'exit', 'interface vlan 50', 'ip access-group INVITADOS in', 'end', 'show access-lists'], ex: 'La lista se lee de arriba abajo y termina en un «deny any» invisible. La excepción va primero y el permiso general al final.' },
]
function aclInv(s, proto, dst, dp, debe) {
  const a = s.acl[s.svi[50]?.in]
  return !!a?.reglas.length && pasaAcl(a, { proto, src: '10.50.0.25', dst, dp }) === debe
}
export function abrirMision(m) {
  const k = crearIos()
  for (const l of m.previo) k.ejecutar(l)
  k.historial().length = 0
  return k
}
