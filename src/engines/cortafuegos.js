/* Firewall con la lógica de FortiGate: VIP, ruta, primera coincidencia, denegación implícita y NAT. */
import { ipANumero } from './subred.js'

export const interfaces = {
  lan: { n: 'lan', d: 'Usuarios', red: '10.20.10.0/24' },
  admin: { n: 'admin', d: 'Administración', red: '10.20.20.0/24' },
  dmz: { n: 'dmz', d: 'Servidores publicados', red: '10.20.30.0/24' },
  invitados: { n: 'invitados', d: 'Wi-Fi de visitas', red: '10.20.40.0/24' },
  datos: { n: 'datos', d: 'Bases de datos', red: '10.20.50.0/24' },
  wan1: { n: 'wan1', d: 'Internet', red: '0.0.0.0/0' },
}

export const direcciones = {
  all: ['0.0.0.0/0'],
  'LAN-USUARIOS': ['10.20.10.0/24'],
  'LAN-ADMIN': ['10.20.20.0/24'],
  'RED-INVITADOS': ['10.20.40.0/24'],
  'SRV-WEB': ['10.20.30.10/32'],
  'SRV-RDP01': ['10.20.30.11/32'],
  'SRV-DNS': ['10.20.30.5/32'],
  'SRV-BD': ['10.20.50.15/32'],
  PROVEEDOR: ['203.0.113.80/32'],
  'IP-BLOQUEADAS': ['203.0.113.45/32', '192.0.2.66/32', '198.51.100.23/32'],
  'VIP-WEB': ['198.51.100.10/32'],
  'VIP-RDP': ['198.51.100.11/32'],
}

const vips = {
  'VIP-WEB': { externa: '198.51.100.10', interna: '10.20.30.10' },
  'VIP-RDP': { externa: '198.51.100.11', interna: '10.20.30.11' },
}

export const servicios = {
  ALL: null,
  HTTP: ['tcp/80'],
  HTTPS: ['tcp/443'],
  DNS: ['udp/53', 'tcp/53'],
  SSH: ['tcp/22'],
  RDP: ['tcp/3389'],
  SMB: ['tcp/445'],
  MYSQL: ['tcp/3306'],
  PING: ['icmp/0'],
}

const enRed = (ip, cidr) => {
  const [base, p] = cidr.split('/')
  const t = 2 ** (32 - Number(p))
  return Math.floor(ipANumero(ip) / t) === Math.floor(ipANumero(base) / t)
}

export const nombreServicio = (proto, puerto) =>
  Object.entries(servicios).find(([, v]) => v?.includes(`${proto}/${puerto}`))?.[0] || `${proto.toUpperCase()}/${puerto}`

const interfazDe = (ip) => Object.values(interfaces).find((i) => i.n !== 'wan1' && enRed(ip, i.red))?.n || 'wan1'
const esPrivada = (ip) => ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some((r) => enRed(ip, r))

export function evaluar(paquete, politicas) {
  const pasos = []
  const { srcip, proto, puerto } = paquete
  const entrada = interfazDe(srcip)
  pasos.push({ t: 'Entrada', d: `Llega por ${entrada}: ${srcip} → ${paquete.dstip}, ${nombreServicio(proto, puerto)}` })

  const vip = Object.entries(vips).find(([, v]) => entrada === 'wan1' && v.externa === paquete.dstip)
  const destino = vip ? vip[1].interna : paquete.dstip
  if (vip) pasos.push({ t: 'DNAT', d: `${vip[0]} traduce ${paquete.dstip} a ${destino}` })

  const salida = interfazDe(destino)
  pasos.push({ t: 'Ruta', d: `${destino} se alcanza por ${salida}` })

  for (const p of politicas) {
    if (!p.activa) {
      pasos.push({ t: `Política ${p.id}`, d: 'Desactivada, se salta', salta: true })
      continue
    }
    let motivo = ''
    if (p.srcintf !== 'any' && p.srcintf !== entrada) motivo = `espera entrada por ${p.srcintf}`
    else if (p.dstintf !== 'any' && p.dstintf !== salida) motivo = `espera salida por ${p.dstintf}`
    else if (!direcciones[p.src].some((r) => enRed(srcip, r))) motivo = `el origen no está en ${p.src}`
    else if (vip ? p.dst !== vip[0] && p.dst !== 'all' : !direcciones[p.dst].some((r) => enRed(destino, r))) motivo = `el destino no está en ${p.dst}`
    else if (!p.svc.some((s) => !servicios[s] || servicios[s].includes(`${proto}/${puerto}`))) motivo = `el servicio no está en ${p.svc.join(', ')}`
    if (motivo) {
      pasos.push({ t: `Política ${p.id}`, d: `No coincide: ${motivo}`, salta: true })
      continue
    }
    const permitido = p.accion === 'accept'
    pasos.push({ t: `Política ${p.id}`, d: `Coincide «${p.nombre}» → ${permitido ? 'permitir' : 'denegar'}`, ok: permitido, coincide: true })
    if (permitido && salida === 'wan1' && esPrivada(srcip) && !p.nat) {
      pasos.push({ t: 'NAT', d: 'Sale con IP privada: internet no sabe a dónde responder', ok: false })
      return { veredicto: 'sin-retorno', politica: p.id, entrada, salida, destino, pasos, log: p.log }
    }
    if (permitido && salida === 'wan1' && p.nat) pasos.push({ t: 'SNAT', d: 'Sale con la IP pública del firewall', ok: true })
    return { veredicto: permitido ? 'permitido' : 'denegado', politica: p.id, entrada, salida, destino, pasos, log: p.log }
  }
  pasos.push({ t: 'Política 0', d: 'Ninguna coincide: denegación implícita', ok: false, coincide: true })
  return { veredicto: 'denegado', politica: 0, entrada, salida, destino, pasos, log: false }
}

export const textoVeredicto = { permitido: 'Permitido', denegado: 'Denegado', 'sin-retorno': 'Sale, pero sin respuesta' }

export function aFortiOS(politicas) {
  const l = ['config firewall policy']
  for (const p of politicas) {
    l.push(`    edit ${p.id}`)
    l.push(`        set name "${p.nombre}"`)
    if (!p.activa) l.push('        set status disable')
    l.push(`        set srcintf "${p.srcintf}"`)
    l.push(`        set dstintf "${p.dstintf}"`)
    if (p.accion === 'accept') l.push('        set action accept')
    l.push(`        set srcaddr "${p.src}"`)
    l.push(`        set dstaddr "${p.dst}"`)
    l.push('        set schedule "always"')
    l.push(`        set service ${p.svc.map((s) => `"${s}"`).join(' ')}`)
    if (p.log) l.push('        set logtraffic all')
    if (p.nat) l.push('        set nat enable')
    l.push('    next')
  }
  l.push('end')
  return l.join('\n')
}

export function rastreo(paquete, r) {
  const num = { tcp: 6, udp: 17, icmp: 1 }[paquete.proto]
  const pre = 'id=65308 trace_id=1 func='
  const l = [
    `${pre}print_pkt_detail msg="vd-root:0 received a packet(proto=${num}, ${paquete.srcip}:51820->${paquete.dstip}:${paquete.puerto}) from ${r.entrada}."`,
    `${pre}init_ip_session_common msg="allocate a new session-0001a2b3"`,
  ]
  if (r.destino !== paquete.dstip) l.push(`${pre}fw_pre_route_handler msg="VIP-${r.destino}:${paquete.puerto}, outdev-${r.entrada}"`)
  l.push(`${pre}vf_ip_route_input_common msg="find a route: gw-${r.salida === 'wan1' ? '198.51.100.1' : r.destino} via ${r.salida}"`)
  l.push(
    r.veredicto === 'denegado'
      ? `${pre}fw_forward_handler msg="Denied by forward policy check (policy ${r.politica})"`
      : `${pre}fw_forward_handler msg="Allowed by Policy-${r.politica}:${r.veredicto === 'permitido' && r.salida === 'wan1' ? ' SNAT' : ''}"`,
  )
  return l.join('\n')
}

const pol = (id, nombre, srcintf, dstintf, src, dst, svc, extra = {}) => ({ id, nombre, srcintf, dstintf, src, dst, svc, accion: 'accept', nat: false, log: true, activa: true, ...extra })
const pru = (d, srcip, dstip, proto, puerto, espera) => ({ d, srcip, dstip, proto, puerto, espera })

export const escenarios = [
  {
    id: 'orden',
    titulo: 'El bloqueo que no bloquea',
    leccion: 'herramientas/fortigate',
    contexto: 'Inteligencia pasó tres IP maliciosas y alguien creó la política de bloqueo. Aun así, un equipo de usuarios sigue conectándose a 198.51.100.23.',
    pista: 'Lee la tabla de arriba hacia abajo con ese paquete en mente. ¿Qué política lo atrapa primero?',
    leccionFinal: 'Gana la primera coincidencia. Un bloqueo creado al final queda tapado por un permiso amplio. En consola se corrige con «move 30 before 10».',
    politicas: [
      pol(10, 'Usuarios-a-Internet', 'lan', 'wan1', 'LAN-USUARIOS', 'all', ['ALL'], { nat: true }),
      pol(20, 'Usuarios-a-DNS', 'lan', 'dmz', 'LAN-USUARIOS', 'SRV-DNS', ['DNS']),
      pol(30, 'Bloqueo-Inteligencia', 'lan', 'wan1', 'all', 'IP-BLOQUEADAS', ['ALL'], { accion: 'deny' }),
    ],
    pruebas: [
      pru('Usuario hacia la IP maliciosa', '10.20.10.37', '198.51.100.23', 'tcp', 443, 'denegado'),
      pru('Usuario navega por HTTPS', '10.20.10.37', '198.51.100.200', 'tcp', 443, 'permitido'),
      pru('Usuario consulta el DNS interno', '10.20.10.37', '10.20.30.5', 'udp', 53, 'permitido'),
    ],
  },
  {
    id: 'publicacion',
    titulo: 'Un servidor demasiado publicado',
    leccion: 'fundamentos/defensa',
    contexto: 'Una auditoría externa encontró abiertos SSH en el servidor web y escritorio remoto en SRV-RDP01. La web debe seguir disponible. El proveedor necesita RDP, pero solo desde su IP fija.',
    pista: 'La política de la web permite más servicios de los necesarios. La del proveedor permite a cualquiera.',
    leccionFinal: 'Publica solo el puerto necesario y limita el origen siempre que puedas. Lo ideal para el proveedor sería una VPN con MFA y acceso con fecha de fin.',
    politicas: [
      pol(10, 'Publicar-Web', 'wan1', 'dmz', 'all', 'VIP-WEB', ['ALL']),
      pol(20, 'Proveedor-temporal', 'wan1', 'dmz', 'all', 'VIP-RDP', ['RDP']),
      pol(30, 'Usuarios-a-Internet', 'lan', 'wan1', 'LAN-USUARIOS', 'all', ['HTTP', 'HTTPS'], { nat: true }),
    ],
    pruebas: [
      pru('Cliente abre la web por HTTPS', '203.0.113.9', '198.51.100.10', 'tcp', 443, 'permitido'),
      pru('Internet intenta SSH en la web', '203.0.113.9', '198.51.100.10', 'tcp', 22, 'denegado'),
      pru('Internet intenta RDP', '203.0.113.45', '198.51.100.11', 'tcp', 3389, 'denegado'),
      pru('El proveedor entra por RDP', '203.0.113.80', '198.51.100.11', 'tcp', 3389, 'permitido'),
    ],
  },
  {
    id: 'invitados',
    titulo: 'Las visitas ven los servidores',
    leccion: 'redes/switching',
    contexto: 'Desde el Wi-Fi de visitas se puede abrir una carpeta compartida de un servidor. Las visitas solo deben navegar.',
    pista: 'Mira la interfaz de salida de la política de invitados. «any» incluye a tus servidores.',
    leccionFinal: 'Evita «any» en las interfaces. Una red de visitas solo debe salir a internet, sin ruta hacia lo interno, y con los servicios justos.',
    politicas: [
      pol(10, 'Invitados', 'invitados', 'any', 'RED-INVITADOS', 'all', ['ALL'], { nat: true }),
      pol(20, 'Usuarios-a-Internet', 'lan', 'wan1', 'LAN-USUARIOS', 'all', ['HTTP', 'HTTPS'], { nat: true }),
      pol(30, 'Admin-a-Servidores', 'admin', 'dmz', 'LAN-ADMIN', 'all', ['SSH', 'RDP', 'HTTPS']),
    ],
    pruebas: [
      pru('Visita navega por HTTPS', '10.20.40.61', '198.51.100.200', 'tcp', 443, 'permitido'),
      pru('Visita abre una carpeta del servidor', '10.20.40.61', '10.20.30.11', 'tcp', 445, 'denegado'),
      pru('Visita llega a la base de datos', '10.20.40.61', '10.20.50.15', 'tcp', 3306, 'denegado'),
      pru('Administración entra por SSH', '10.20.20.8', '10.20.30.10', 'tcp', 22, 'permitido'),
    ],
  },
  {
    id: 'navegacion',
    titulo: 'Nadie puede navegar',
    leccion: 'redes/enrutamiento-nat',
    contexto: 'Tras una migración, los usuarios no abren ninguna página. El enlace está arriba y el firewall llega a internet. Los registros muestran sesiones permitidas sin respuesta y consultas DNS denegadas.',
    pista: 'Hay dos fallas distintas: una es del nombre y la otra, de la dirección con la que salen.',
    leccionFinal: 'Sin DNS no hay nombre que abrir y sin SNAT la respuesta nunca vuelve. Un registro con bytes enviados y cero recibidos suele delatar lo segundo.',
    politicas: [
      pol(10, 'Usuarios-a-Internet', 'lan', 'wan1', 'LAN-USUARIOS', 'all', ['HTTP', 'HTTPS'], { nat: false }),
      pol(20, 'Usuarios-a-DNS', 'lan', 'dmz', 'LAN-USUARIOS', 'SRV-DNS', ['PING']),
      pol(30, 'DNS-a-Internet', 'dmz', 'wan1', 'SRV-DNS', 'all', ['DNS'], { nat: true }),
    ],
    pruebas: [
      pru('Usuario consulta el DNS interno', '10.20.10.21', '10.20.30.5', 'udp', 53, 'permitido'),
      pru('Usuario navega por HTTPS', '10.20.10.21', '198.51.100.200', 'tcp', 443, 'permitido'),
      pru('El DNS interno consulta afuera', '10.20.30.5', '198.51.100.53', 'udp', 53, 'permitido'),
      pru('Usuario intenta RDP hacia internet', '10.20.10.21', '203.0.113.45', 'tcp', 3389, 'denegado'),
    ],
  },
  {
    id: 'minimo',
    titulo: 'La base de datos al alcance de todos',
    leccion: 'fundamentos/identidad',
    contexto: 'La base de datos de clientes solo debe aceptar al servidor web por MySQL y a administración por SSH. Hoy responde a más gente, y el SOC no tiene registros del tráfico entre la web y los datos.',
    pista: 'Reduce servicios, elimina lo que nadie necesita y revisa el campo de registro.',
    leccionFinal: 'Mínimo privilegio también es una regla de red. Y sin «logtraffic all» no habrá con qué investigar cuando algo pase.',
    exigeLog: [10],
    politicas: [
      pol(10, 'Web-a-Datos', 'dmz', 'datos', 'SRV-WEB', 'SRV-BD', ['ALL'], { log: false }),
      pol(20, 'Usuarios-a-Datos', 'lan', 'datos', 'LAN-USUARIOS', 'SRV-BD', ['MYSQL', 'SMB']),
      pol(30, 'Admin-a-Datos', 'admin', 'datos', 'LAN-ADMIN', 'SRV-BD', ['SSH']),
      pol(40, 'Datos-a-Internet', 'datos', 'wan1', 'SRV-BD', 'all', ['ALL'], { nat: true }),
    ],
    pruebas: [
      pru('La web consulta la base', '10.20.30.10', '10.20.50.15', 'tcp', 3306, 'permitido'),
      pru('La web intenta SSH hacia la base', '10.20.30.10', '10.20.50.15', 'tcp', 22, 'denegado'),
      pru('Un usuario se conecta a la base', '10.20.10.21', '10.20.50.15', 'tcp', 3306, 'denegado'),
      pru('Administración entra por SSH', '10.20.20.8', '10.20.50.15', 'tcp', 22, 'permitido'),
      pru('La base envía datos a internet', '10.20.50.15', '198.51.100.77', 'tcp', 443, 'denegado'),
    ],
  },
]

export function verificar(esc, politicas) {
  const filas = esc.pruebas.map((p) => {
    const r = evaluar(p, politicas)
    return { ...p, r, ok: r.veredicto === p.espera }
  })
  const registros = (esc.exigeLog || []).map((id) => {
    const p = politicas.find((x) => x.id === id && x.activa)
    return { d: `La política ${id} registra todo el tráfico`, ok: !!p?.log }
  })
  return { filas, registros, resuelto: filas.every((f) => f.ok) && registros.every((x) => x.ok) }
}
