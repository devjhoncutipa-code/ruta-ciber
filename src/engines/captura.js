/* Capturas sintéticas con campos al estilo de Wireshark y un filtro de visualización. */
import { crearAzar } from './azar.js'
import { enCidr } from './consulta/util.js'

const MAC = {
  '10.20.10.37': '3c:52:82:1a:07:37', '10.20.10.24': '3c:52:82:1a:07:24', '10.20.10.66': '00:0c:29:5e:10:66', '10.20.10.33': '3c:52:82:1a:07:33',
  '10.20.30.10': '00:50:56:a1:30:10', '10.20.30.11': '00:50:56:a1:30:11', '10.20.30.5': '00:50:56:a1:30:05',
}
const GW = '00:09:0f:aa:01:01'
const mac = (ip) => MAC[ip] || GW
const BANDERAS = { S: 'SYN', SA: 'SYN, ACK', A: 'ACK', PA: 'PSH, ACK', F: 'FIN, ACK', R: 'RST', RA: 'RST, ACK' }

class Captura {
  constructor() {
    this.p = []
    this.t = 0
    this.flujos = 0
  }
  base(src, dst, len) {
    return { 'frame.time_relative': Math.round(this.t * 1e6) / 1e6, 'frame.len': len, 'eth.src': mac(src), 'eth.dst': mac(dst), 'ip.src': src, 'ip.dst': dst, 'ip.ttl': src.startsWith('10.') ? 128 : 52 }
  }
  pon(f, proto, info, capas, datos) {
    this.p.push({ f: { ...f, 'frame.number': this.p.length + 1 }, proto, info, capas, datos })
    return this
  }
  espera(s) {
    this.t += s
    return this
  }
  tcp(src, sp, dst, dp, b, { len = 0, stream, seq = 0, ack = 0, proto = 'TCP', info, extra = {}, capa, datos } = {}) {
    const x = b === 'PA' || b === 'SA' || b === 'A' || b === 'F' || b === 'RA'
    const f = {
      ...this.base(src, dst, 54 + len), 'ip.proto': 6, 'tcp.srcport': sp, 'tcp.dstport': dp, 'tcp.stream': stream, 'tcp.len': len, 'tcp.seq': seq, 'tcp.ack': ack, 'tcp.flags': BANDERAS[b],
      'tcp.flags.syn': +b.includes('S'), 'tcp.flags.ack': +x, 'tcp.flags.reset': +b.includes('R'), 'tcp.flags.fin': +(b === 'F'), 'tcp.flags.push': +b.includes('P'), ...extra,
    }
    this.pon(f, proto, info || `${sp} → ${dp} [${BANDERAS[b]}] Seq=${seq} Ack=${ack} Len=${len}`, ['eth', 'ip', 'tcp', ...(capa ? [capa] : [])], datos)
    this.t += 0.0004
    return this
  }
  abre(c, sp, s, dp, rtt = 0.02) {
    const stream = this.flujos++
    this.tcp(c, sp, s, dp, 'S', { stream }).espera(rtt).tcp(s, dp, c, sp, 'SA', { stream, ack: 1 }).tcp(c, sp, s, dp, 'A', { stream, seq: 1, ack: 1 })
    return stream
  }
  http(c, sp, s, dp, stream, { m = 'GET', uri, host, ua, cuerpo = '', st = 200, tipo = 'text/html', resp = '', largo, cab = '' }) {
    const pet = `${m} ${uri} HTTP/1.1\nHost: ${host}\nUser-Agent: ${ua}\n${cuerpo ? `Content-Type: application/x-www-form-urlencoded\nContent-Length: ${cuerpo.length}\n` : ''}\n${cuerpo}`
    this.tcp(c, sp, s, dp, 'PA', { len: pet.length, stream, seq: 1, ack: 1, proto: 'HTTP', info: `${m} ${uri} HTTP/1.1`, capa: 'http', datos: pet, extra: { 'http.request': 1, 'http.request.method': m, 'http.request.uri': uri, 'http.host': host, 'http.user_agent': ua, ...(cuerpo ? { 'http.file_data': cuerpo } : {}) } })
    const n = largo ?? resp.length
    const nom = { 200: 'OK', 302: 'Found', 404: 'Not Found' }[st]
    const r = `HTTP/1.1 ${st} ${nom}\nContent-Type: ${tipo}\nContent-Length: ${n}\n${cab}\n${resp}`
    this.espera(0.03).tcp(s, dp, c, sp, 'PA', { len: Math.min(1460, n + 90), stream, seq: 1, ack: pet.length + 1, proto: 'HTTP', info: `HTTP/1.1 ${st} ${nom} (${tipo})`, capa: 'http', datos: r, extra: { 'http.response': 1, 'http.response.code': st, 'http.content_type': tipo, 'http.content_length': n } })
    return this
  }
  tls(c, sp, s, sni, stream, sent = 420, rcv = 610) {
    this.tcp(c, sp, s, 443, 'PA', { len: 517, stream, proto: 'TLSv1.3', info: `Client Hello (SNI=${sni})`, capa: 'tls', extra: { 'tls.handshake.type': 1, 'tls.handshake.extensions_server_name': sni } })
    this.espera(0.02).tcp(s, 443, c, sp, 'PA', { len: 1200, stream, proto: 'TLSv1.3', info: 'Server Hello, Application Data', capa: 'tls', extra: { 'tls.handshake.type': 2 } })
    this.tcp(c, sp, s, 443, 'PA', { len: sent, stream, proto: 'TLSv1.3', info: 'Application Data', capa: 'tls', extra: { 'tls.record.content_type': 23 } })
    this.espera(0.02).tcp(s, 443, c, sp, 'PA', { len: rcv, stream, proto: 'TLSv1.3', info: 'Application Data', capa: 'tls', extra: { 'tls.record.content_type': 23 } })
    return this.tcp(c, sp, s, 443, 'F', { stream })
  }
  dns(c, nombre, tipo, resp, sp = 53124) {
    const s = '10.20.30.5'
    const q = { 'dns.qry.name': nombre, 'dns.qry.type': { A: 1, TXT: 16 }[tipo], 'dns.qry.name.len': nombre.length }
    this.pon({ ...this.base(c, s, 60 + nombre.length), 'ip.proto': 17, 'udp.srcport': sp, 'udp.dstport': 53, 'dns.flags.response': 0, ...q }, 'DNS', `Standard query ${tipo} ${nombre}`, ['eth', 'ip', 'udp', 'dns']).espera(0.012)
    return this.pon({ ...this.base(s, c, 76 + nombre.length), 'ip.proto': 17, 'udp.srcport': 53, 'udp.dstport': sp, 'dns.flags.response': 1, ...q, ...(tipo === 'A' ? { 'dns.a': resp } : { 'dns.txt': resp }) }, 'DNS', `Standard query response ${tipo} ${nombre} ${resp}`, ['eth', 'ip', 'udp', 'dns']).espera(0.002)
  }
  arp(op, sm, sip, tm, tip) {
    const f = { 'frame.time_relative': Math.round(this.t * 1e6) / 1e6, 'frame.len': 60, 'eth.src': sm, 'eth.dst': op === 1 ? 'ff:ff:ff:ff:ff:ff' : tm, 'arp.opcode': op, 'arp.src.hw_mac': sm, 'arp.src.proto_ipv4': sip, 'arp.dst.hw_mac': tm, 'arp.dst.proto_ipv4': tip }
    return this.pon(f, 'ARP', op === 1 ? `Who has ${tip}? Tell ${sip}` : `${sip} is at ${sm}`, ['eth', 'arp'])
  }
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0'
const ruido = (k, az, c = '10.20.10.33') => {
  const d = az.elegir([['correo.nube.example', '198.51.100.120'], ['noticias.example', '203.0.113.150'], ['documentos.nube.example', '198.51.100.131']])
  const sp = az.entero(49200, 65000)
  k.dns(c, d[0], 'A', d[1], sp)
  k.tls(c, sp, d[1], d[0], k.abre(c, sp, d[1], 443), az.entero(200, 1300), az.entero(400, 1400)).espera(az.real())
}

const GENERA = {
  puertas(k, az) {
    const [a, v] = ['10.20.10.66', '10.20.30.10']
    k.arp(1, mac(a), a, '00:00:00:00:00:00', '10.20.10.1').espera(0.001).arp(2, GW, '10.20.10.1', mac(a), a).espera(0.2)
    const abiertos = [22, 80, 443]
    const filtrados = [3306, 8080]
    for (const p of [21, 22, 23, 25, 53, 80, 110, 135, 139, 143, 443, 445, 993, 1433, 3306, 3389, 5432, 5900, 6379, 8080]) {
      const stream = k.flujos++
      k.tcp(a, 40112, v, p, 'S', { stream })
      if (filtrados.includes(p)) k.espera(0.01)
      else if (abiertos.includes(p)) k.espera(0.0006).tcp(v, p, a, 40112, 'SA', { stream, ack: 1 }).tcp(a, 40112, v, p, 'R', { stream, seq: 1 })
      else k.espera(0.0006).tcp(v, p, a, 40112, 'RA', { stream, ack: 1 })
      if (p === 110) ruido(k, az)
    }
  },
  candado(k, az) {
    const [c, s] = ['10.20.10.24', '10.20.30.10']
    ruido(k, az)
    k.dns(c, 'intranet.quilla.example', 'A', s)
    const f = k.abre(c, 50210, s, 80, 0.001)
    k.http(c, 50210, s, 80, f, { uri: '/login', host: 'intranet.quilla.example', ua: UA, resp: '<form method="post" action="/login">…</form>' }).espera(6)
    const g = k.abre(c, 50214, s, 80, 0.001)
    k.http(c, 50214, s, 80, g, { m: 'POST', uri: '/login', host: 'intranet.quilla.example', ua: UA, cuerpo: 'usuario=lvargas&clave=Verano2026%21', st: 302, resp: '', cab: 'Location: /inicio\nSet-Cookie: sesion=8f2c11aa; Path=/\n' })
    const x = k.abre(c, 50215, s, 80, 0.001)
    k.http(c, 50215, s, 80, x, { uri: '/inicio', host: 'intranet.quilla.example', ua: UA, resp: '<h1>Bienvenida, lvargas</h1>' })
    ruido(k, az)
  },
  latido(k, az) {
    const [c, s] = ['10.20.30.11', '198.51.100.23']
    for (let i = 0; i < 10; i++) {
      const ini = i * 60
      k.t = ini + az.real() * 0.05
      const f = k.abre(c, 51820 + i, s, 443, 0.09)
      k.tls(c, 51820 + i, s, 'panel-soporte.example', f, 842, 1310)
      if (i % 3 === 1) {
        k.t = ini + 21
        ruido(k, az)
      }
    }
  },
  tunel(k, az) {
    const c = '10.20.10.37'
    const az32 = 'abcdefghijklmnopqrstuvwxyz234567'
    ruido(k, az, c)
    for (let i = 0; i < 26; i++) {
      const b = Array.from({ length: 52 }, () => az32[az.entero(0, 31)]).join('')
      k.dns(c, `${b}.t1.actualiza-cdn.example`, 'TXT', `"ok${i}"`, 55000 + i).espera(0.8)
      if (i === 12) ruido(k, az)
    }
  },
  gemelos(k, az) {
    const [v, a, gw] = ['10.20.10.24', '10.20.10.66', '10.20.10.1']
    const cero = '00:00:00:00:00:00'
    k.arp(1, mac(v), v, cero, gw).espera(0.001).arp(2, GW, gw, mac(v), v).espera(1)
    ruido(k, az, v)
    for (let i = 0; i < 6; i++) {
      k.arp(2, mac(a), gw, mac(v), v).espera(0.02).arp(2, mac(a), v, GW, gw).espera(1.9)
      if (i === 2) {
        const n = k.p.length
        ruido(k, az, v)
        for (const p of k.p.slice(n)) if (p.f['ip.src'] === v) p.f['eth.dst'] = mac(a)
      }
    }
    for (const p of k.p.slice(3)) if (p.proto === 'ARP' && p.f['eth.src'] === mac(a) && p.f['arp.src.proto_ipv4'] === gw) {
      p.f['arp.duplicate-address-detected'] = 1
      p.info += ' (duplicate use of 10.20.10.1 detected!)'
    }
  },
  factura(k, az) {
    const [c, s] = ['10.20.10.24', '198.51.100.140']
    ruido(k, az, c)
    k.dns(c, 'cdn.quilla-pagos.example', 'A', s)
    const f = k.abre(c, 50990, s, 80, 0.12)
    k.http(c, 50990, s, 80, f, { uri: '/doc/factura_2291.pdf', host: 'cdn.quilla-pagos.example', ua: 'WindowsPowerShell/5.1', tipo: 'application/octet-stream', largo: 684112, resp: 'MZ·· [contenido binario retirado] ···This program cannot be run in DOS mode···' })
    for (let i = 0; i < 6; i++) k.tcp(s, 80, c, 50990, 'A', { len: 1460, stream: f, seq: 1460 * (i + 1) })
    k.tcp(c, 50990, s, 80, 'F', { stream: f }).espera(11)
    for (let i = 0; i < 3; i++) {
      const g = k.abre(c, 51002 + i, s, 80, 0.12)
      k.http(c, 51002 + i, s, 80, g, { m: 'POST', uri: '/estado', host: 'cdn.quilla-pagos.example', ua: 'WindowsPowerShell/5.1', cuerpo: `equipo=PC-CONTA-04&usuario=lvargas&n=${i + 1}`, resp: 'espera' }).espera(30)
    }
    ruido(k, az)
  },
}

const cache = {}
export function paquetes(id) {
  if (!cache[id]) {
    const k = new Captura()
    GENERA[id](k, crearAzar(id))
    cache[id] = k.p
  }
  return cache[id]
}

const q = (p, r, filtro, ex) => ({ p, r: [r].flat(), filtro, ex })
export const capturas = [
  { id: 'puertas', titulo: 'Alguien toca todas las puertas', nivel: 1, leccion: 'herramientas/nmap', contexto: 'El IDS avisa de actividad extraña hacia el servidor web 10.20.30.10.', preguntas: [
    q('¿Qué IP inicia tantas conexiones?', '10.20.10.66', 'tcp.flags.syn == 1 && tcp.flags.ack == 0', 'Un SYN sin ACK es un intento. Casi todos salen del mismo origen hacia puertos distintos.'),
    q('¿Cuántos puertos del servidor están abiertos?', '3', 'ip.src == 10.20.30.10 && tcp.flags.syn == 1 && tcp.flags.ack == 1', 'Responden SYN-ACK el 22, el 80 y el 443.'),
    q('Dos puertos no respondieron nada. ¿Cuál es el menor?', '3306', 'ip.addr == 10.20.10.66 && tcp.port in {3306, 8080}', 'Solo hay SYN y ninguna respuesta: un firewall descarta. Nmap los llamaría «filtered».'),
    q('Tras cada SYN-ACK, el origen no completa el saludo. ¿Qué bandera envía?', ['RST', 'reset'], 'ip.src == 10.20.10.66 && tcp.flags.reset == 1', 'Es un escaneo SYN o «medio abierto»: averigua si el puerto está abierto sin establecer la conexión (T1046).'),
  ] },
  { id: 'candado', titulo: 'Un formulario sin candado', nivel: 1, leccion: 'redes/http-tls', contexto: 'Una auditoría pregunta si la intranet protege las contraseñas al iniciar sesión.', preguntas: [
    q('¿Qué método HTTP envía el formulario?', 'POST', 'http.request.method == "POST"', 'POST envía los datos en el cuerpo, pero eso no los cifra.'),
    q('¿Qué usuario inició sesión?', 'lvargas', 'http.file_data contains "usuario"', 'Sigue el flujo TCP: se lee la petición completa.'),
    q('¿Qué clave escribió? (en el flujo, %21 es un signo de exclamación)', ['Verano2026!', 'Verano2026%21'], 'http.request.method == "POST"', 'Cualquiera en el camino puede leerla. La solución es HTTPS en todo el sitio y HSTS.'),
    q('¿Qué código respondió el servidor al inicio de sesión?', '302', 'http.response.code == 302', 'Una redirección a /inicio con una cookie nueva suele indicar que entró.'),
  ] },
  { id: 'latido', titulo: 'Un latido cada minuto', nivel: 2, leccion: 'soc/mitre-attack', contexto: 'SRV-RDP01 (10.20.30.11) no debería navegar. Son diez minutos de su tráfico.', preguntas: [
    q('¿Con qué IP externa habla?', '198.51.100.23', 'ip.src == 10.20.30.11 && tcp.flags.syn == 1', 'Todas sus conexiones van al mismo destino.'),
    q('¿Cada cuántos segundos abre una conexión?', '60', 'ip.src == 10.20.30.11 && tcp.flags.syn == 1', 'Compara la columna de tiempo: 0, 60, 120… Una persona no navega así.'),
    q('El contenido va cifrado, pero el nombre del sitio no. ¿Cuál es?', 'panel-soporte.example', 'ip.src == 10.20.30.11 && tls.handshake.type == 1', 'El SNI del Client Hello viaja en claro. Es un indicador que puedes buscar en toda la red.'),
    q('¿Cuántos bytes de datos envía en cada conexión después del saludo TLS?', '842', 'ip.src == 10.20.30.11 && tls.record.content_type == 23', 'Siempre 842 (tcp.len). Tamaño e intervalo constantes: beaconing (T1071.001).'),
  ] },
  { id: 'tunel', titulo: 'Preguntas demasiado largas', nivel: 2, leccion: 'redes/dns-dhcp', contexto: 'El firewall de 10.20.10.37 solo permite DNS hacia el servidor interno. Aun así, salen datos.', preguntas: [
    q('¿Qué tipo de registro DNS se repite?', 'TXT', 'dns.qry.type == 16', 'TXT admite texto libre, así que sirve para recibir datos.'),
    q('¿Qué dominio registrado recibe esas consultas?', ['actualiza-cdn.example', 't1.actualiza-cdn.example'], 'dns.qry.name contains "actualiza"', 'Lo que está a la izquierda cambia siempre: ahí van los datos.'),
    q('¿Cuántas consultas (sin contar respuestas) van a ese dominio?', '26', 'dns.qry.name contains "actualiza" && dns.flags.response == 0', 'Mira el contador de paquetes mostrados.'),
    q('¿Cuántos caracteres tiene cada nombre consultado?', '77', 'dns.qry.name.len > 50', 'Un nombre normal rara vez pasa de 40. Longitud, volumen y tipo TXT juntos delatan un túnel (T1071.004).'),
  ] },
  { id: 'gemelos', titulo: 'Dos equipos, una puerta de enlace', nivel: 2, leccion: 'redes/switching', contexto: 'En la red de usuarios hay cortes breves y avisos de certificado. La puerta de enlace es 10.20.10.1.', preguntas: [
    q('¿Cuál es la MAC legítima de 10.20.10.1? (la primera que responde)', '00:09:0f:aa:01:01', 'arp.src.proto_ipv4 == 10.20.10.1', 'La primera respuesta llegó tras una pregunta normal.'),
    q('¿Qué otra MAC asegura ser 10.20.10.1?', '00:0c:29:5e:10:66', 'arp.duplicate-address-detected', 'Nadie le preguntó: son respuestas ARP no solicitadas.'),
    q('¿Qué equipo es la víctima?', '10.20.10.24', 'arp.duplicate-address-detected', 'Las respuestas falsas van dirigidas a ella. Las otras engañan a la puerta de enlace en el sentido contrario.'),
    q('¿Qué función del switch lo evitaría? (sigla de tres letras)', ['DAI', 'Dynamic ARP Inspection'], 'arp', 'Dynamic ARP Inspection compara cada ARP con la tabla de DHCP snooping (T1557.002).'),
  ] },
  { id: 'factura', titulo: 'La factura que no era un PDF', nivel: 3, leccion: 'soc/inteligencia-osint', contexto: 'PC-CONTA-04 (10.20.10.24) abrió un documento y el EDR se quejó. Reconstruye qué bajó.', preguntas: [
    q('¿Qué dominio consultó justo antes de la descarga?', 'cdn.quilla-pagos.example', 'dns && ip.src == 10.20.10.24', 'Imita a quilla.example.'),
    q('¿Qué User-Agent hizo la petición?', ['WindowsPowerShell/5.1', 'PowerShell'], 'http.request', 'No fue un navegador: fue PowerShell. Es un indicador muy útil en el proxy.'),
    q('El archivo dice .pdf. ¿Con qué dos letras empieza su contenido?', 'MZ', 'http.content_type contains "octet-stream"', 'MZ es la firma de un ejecutable de Windows. Un PDF empieza por %PDF.'),
    q('Después envía datos cada 30 segundos. ¿A qué ruta?', '/estado', 'http.request.method == "POST"', 'Informa equipo y usuario: comando y control sin cifrar. Aísla el equipo y busca ese dominio en toda la red.'),
  ] },
]
export const aciertaCaptura = (p, x) => p.r.some((r) => r.toLowerCase() === String(x).trim().toLowerCase().replace(/^["«]|["».]$/g, ''))

/* ---------- Filtro de visualización ---------- */
const DOBLES = { 'ip.addr': ['ip.src', 'ip.dst'], 'eth.addr': ['eth.src', 'eth.dst'], 'tcp.port': ['tcp.srcport', 'tcp.dstport'], 'udp.port': ['udp.srcport', 'udp.dstport'] }
const PROTOS = new Set(['eth', 'ip', 'tcp', 'udp', 'dns', 'http', 'tls', 'arp', 'icmp', 'frame'])
let conocidos
export const camposCaptura = () => (conocidos ??= [...new Set([...capturas.flatMap((c) => paquetes(c.id).flatMap((p) => Object.keys(p.f))), ...Object.keys(DOBLES)])].sort())

export function compilarFiltro(txt) {
  const mal = (m) => {
    throw new Error(m)
  }
  const re = /\s*("(?:\\.|[^"])*"|&&|\|\||==|!=|>=|<=|[!<>(){},]|[\w.:/-]+)/gy
  const f = []
  while (re.lastIndex < txt.length && txt.slice(re.lastIndex).trim()) {
    const d = re.lastIndex
    const m = re.exec(txt)
    if (!m) mal(txt[d] === '"' || txt.slice(d).trim()[0] === '"' ? 'Falta cerrar una comilla.' : txt.slice(d).trim()[0] === '=' ? 'Para comparar se usa «==».' : `No entiendo «${txt.slice(d).trim()[0]}».`)
    f.push(m[1])
  }
  if (!f.length) return () => true
  let i = 0
  const vals = (p, c) => (DOBLES[c] ? DOBLES[c].map((k) => p.f[k]) : [p.f[c]]).filter((v) => v !== undefined)
  const limpio = (v) => (v?.[0] === '"' ? v.slice(1, -1) : v)
  const o = () => {
    let a = y()
    while (/^(\|\||or)$/.test(f[i])) {
      i++
      const [x, b] = [a, y()]
      a = (p) => x(p) || b(p)
    }
    return a
  }
  const y = () => {
    let a = no()
    while (/^(&&|and)$/.test(f[i])) {
      i++
      const [x, b] = [a, no()]
      a = (p) => x(p) && b(p)
    }
    return a
  }
  const no = () => {
    if (/^(!|not)$/.test(f[i])) {
      i++
      const a = no()
      return (p) => !a(p)
    }
    if (f[i] === '(') {
      i++
      const a = o()
      if (f[i++] !== ')') mal('Falta cerrar un paréntesis.')
      return a
    }
    return cond()
  }
  const cond = () => {
    const c = f[i++]
    if (!c) mal('El filtro está incompleto.')
    if (!/^[a-z]/i.test(c)) mal(`No esperaba «${c}» ahí.`)
    if (!PROTOS.has(c) && !camposCaptura().includes(c)) mal(`El campo «${c}» no existe en estas capturas. Ejemplos: ip.addr, tcp.port, dns.qry.name, http.request.`)
    const op = f[i]
    if (!op || /^(&&|\|\||and|or|\))$/.test(op)) return PROTOS.has(c) ? (p) => c === 'frame' || p.capas.includes(c) : (p) => vals(p, c).length > 0
    if (!/^(==|!=|>=|<=|>|<|eq|ne|gt|lt|ge|le|in|contains|matches)$/.test(op)) mal(`No conozco el operador «${op}». ¿Falta && o || entre condiciones?`)
    i++
    const v = f[i++]
    if (op === 'in') {
      if (v !== '{') mal('La forma es: tcp.port in {80, 443}')
      const l = []
      while (f[i] !== '}') {
        if (i >= f.length) mal('Falta cerrar la llave }.')
        if (f[i] !== ',') l.push(limpio(f[i]))
        i++
      }
      i++
      return (p) => vals(p, c).some((x) => l.includes(String(x)))
    }
    if (v === undefined) mal(`Falta el valor después de «${op}».`)
    const x = limpio(v)
    if (op === 'contains') {
      const b = x.toLowerCase()
      if (c === 'frame') return (p) => (p.info + ' ' + (p.datos || '')).toLowerCase().includes(b)
      return (p) => (c === 'http' || c === 'tcp' ? [p.datos || ''] : vals(p, c)).some((k) => String(k).toLowerCase().includes(b))
    }
    if (op === 'matches') {
      let r
      try {
        r = new RegExp(x, 'i')
      } catch {
        mal('La expresión regular no es válida.')
      }
      return (p) => vals(p, c).some((k) => r.test(String(k)))
    }
    const g = { '==': (a) => a === 0, eq: (a) => a === 0, '!=': (a) => a !== 0, ne: (a) => a !== 0, '>': (a) => a > 0, gt: (a) => a > 0, '<': (a) => a < 0, lt: (a) => a < 0, '>=': (a) => a >= 0, ge: (a) => a >= 0, '<=': (a) => a <= 0, le: (a) => a <= 0 }[op]
    const cmp = (k) => {
      if (x.includes('/') && c.startsWith('ip.')) return enCidr(String(k), x) ? 0 : 1
      const [a, b] = [Number(k), Number(x)]
      if (!Number.isNaN(a) && !Number.isNaN(b)) return a - b
      const [s, t] = [String(k).toLowerCase(), x.toLowerCase()]
      return s === t ? 0 : s < t ? -1 : 1
    }
    /* Desde Wireshark 3.6, != exige que ningún valor sea igual. */
    return op === '!=' || op === 'ne' ? (p) => vals(p, c).length > 0 && vals(p, c).every((k) => g(cmp(k))) : (p) => vals(p, c).some((k) => g(cmp(k)))
  }
  const a = o()
  if (i < f.length) mal(`No esperaba «${f[i]}». ¿Falta && o ||?`)
  return a
}

const TIT = { eth: 'Ethernet II', ip: 'Protocolo de Internet v4', tcp: 'TCP', udp: 'UDP', dns: 'DNS', http: 'HTTP', tls: 'TLS', arp: 'ARP' }
export function detalle(p) {
  const l = [{ t: `Trama ${p.f['frame.number']}: ${p.f['frame.len']} bytes`, c: Object.entries(p.f).filter(([k]) => k.startsWith('frame.')) }]
  for (const c of p.capas) {
    const x = Object.entries(p.f).filter(([k]) => k.startsWith(c + '.'))
    const [a, b] = c === 'eth' ? [p.f['eth.src'], p.f['eth.dst']] : c === 'ip' ? [p.f['ip.src'], p.f['ip.dst']] : c === 'tcp' || c === 'udp' ? [p.f[`${c}.srcport`], p.f[`${c}.dstport`]] : []
    l.push({ t: a ? `${TIT[c]}: ${a} → ${b}` : TIT[c], c: x })
  }
  return l
}
export function flujo(id, p) {
  const n = p.f['tcp.stream']
  if (n === undefined) return null
  const todos = paquetes(id).filter((x) => x.f['tcp.stream'] === n)
  const cliente = todos[0].f['ip.src']
  return { n, partes: todos.filter((x) => x.f['tcp.len'] > 0).map((x) => ({ cliente: x.f['ip.src'] === cliente, texto: x.datos || (x.proto === 'TCP' ? `[${x.f['tcp.len']} bytes binarios]` : `[${x.f['tcp.len']} bytes cifrados · ${x.info}]`) })) }
}
export function conversaciones(id) {
  const m = new Map()
  for (const p of paquetes(id)) {
    if (!p.f['ip.src']) continue
    const k = [p.f['ip.src'], p.f['ip.dst']].sort().join(' ↔ ')
    const g = m.get(k) || { k, n: 0, b: 0 }
    g.n++
    g.b += p.f['frame.len']
    m.set(k, g)
  }
  return [...m.values()].sort((a, b) => b.n - a.n)
}
