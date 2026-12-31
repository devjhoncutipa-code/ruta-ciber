/*
 * Mazos de repaso. Se generan a partir de los mismos datos de consulta,
 * así una corrección en puertos.js o eventos.js llega también a las tarjetas.
 */
import { puertos } from './puertos.js'
import { eventos, tiposInicio, sysmon } from './eventos.js'
import { glosario } from './glosario.js'
import { capas } from './osi.js'
import { tacticas } from './attack.js'
import { codigosHttp } from './http.js'

const conceptos = [
  ['tcp-saludo', 'Tres pasos del saludo TCP', 'SYN → SYN-ACK → ACK', 'redes/tcp-udp'],
  ['rst', 'Envías un SYN y recibes RST. ¿Qué significa?', 'El equipo responde, pero el puerto está cerrado.', 'redes/tcp-udp'],
  ['filtrado', 'Envías un SYN y no llega nada. ¿Qué significa?', 'Probablemente un firewall descarta el paquete: puerto filtrado.', 'herramientas/nmap'],
  ['privadas', 'Tres rangos de IP privadas', '10.0.0.0/8, 172.16.0.0/12 (hasta 172.31) y 192.168.0.0/16', 'redes/ipv4'],
  ['apipa', '¿Qué indica una IP 169.254.x.x?', 'El equipo no recibió respuesta de DHCP.', 'redes/ipv4'],
  ['dora', '¿Qué significa DORA?', 'Discover, Offer, Request, Acknowledge: las cuatro etapas de DHCP.', 'redes/dns-dhcp'],
  ['hosts-24', '¿Cuántos equipos caben en una /24?', '254. Son 256 menos red y difusión.', 'redes/subredes'],
  ['hosts-26', '¿Cuántos equipos caben en una /26?', '62. Son 64 menos red y difusión.', 'redes/subredes'],
  ['hosts-27', '¿Cuántos equipos caben en una /27?', '30. Son 32 menos red y difusión.', 'redes/subredes'],
  ['hosts-30', '¿Cuántos equipos caben en una /30?', '2. Se usa en enlaces entre routers.', 'redes/subredes'],
  ['mascara-26', 'Máscara de una /26', '255.255.255.192', 'redes/subredes'],
  ['mascara-20', 'Máscara de una /20', '255.255.240.0', 'redes/subredes'],
  ['mss', 'MSS con MTU de 1500 y sin opciones', '1460 bytes: 1500 menos 20 de IP y 20 de TCP.', 'redes/tcp-ip'],
  ['ttl-so', 'TTL inicial de Windows y de Linux', 'Windows 128, Linux 64. Es una pista, no una prueba.', 'redes/tcp-ip'],
  ['cifrar', 'Cifrar, codificar y calcular un hash: ¿cuál protege, cuál no y cuál es de una vía?', 'Cifrar protege y se revierte con clave. Codificar no protege. El hash es de una sola vía.', 'fundamentos/criptografia'],
  ['claves', '¿Cómo se guardan las contraseñas?', 'Con un hash lento y sal única: Argon2id, bcrypt o PBKDF2.', 'fundamentos/criptografia'],
  ['mfa-fuerte', '¿Qué MFA resiste mejor el phishing?', 'FIDO2 o passkeys, porque la clave está ligada al dominio real.', 'fundamentos/identidad'],
  ['spraying', 'Un fallo en cada una de 200 cuentas desde una misma IP', 'Password spraying (T1110.003).', 'fundamentos/ataques-contrasenas'],
  ['bruta', '900 fallos en una sola cuenta', 'Fuerza bruta. Lo decisivo: ¿hubo un acceso correcto después?', 'fundamentos/ataques-contrasenas'],
  ['ids-ips', 'IDS frente a IPS', 'El IDS recibe una copia y avisa. El IPS está en línea y bloquea.', 'herramientas/ids-suricata-zeek'],
  ['spf-dkim', 'SPF, DKIM y DMARC en una frase cada uno', 'SPF: qué servidores pueden enviar. DKIM: firma del mensaje. DMARC: qué hacer si fallan.', 'fundamentos/ingenieria-social'],
  ['auth-log', '¿Dónde ves los accesos SSH en Ubuntu y en RHEL?', 'Ubuntu: /var/log/auth.log. RHEL: /var/log/secure. También con journalctl.', 'sistemas/linux-registros'],
  ['uniq', '¿Por qué sort va antes de uniq -c?', 'Porque uniq solo junta líneas repetidas que están contiguas.', 'sistemas/linux-registros'],
  ['755', 'Permisos 755 y 600', '755: el dueño todo, los demás leer y ejecutar. 600: solo el dueño lee y escribe.', 'sistemas/linux-base'],
  ['utf16', 'El Base64 de PowerShell se ve con letras separadas al decodificarlo. ¿Por qué?', 'Está en UTF-16LE. SQBFAFgA es IEX.', 'sistemas/sysmon-powershell'],
  ['kerberoast', 'Muchos 4769 de un usuario con cifrado 0x17', 'Posible Kerberoasting (T1558.003).', 'sistemas/active-directory'],
  ['triaje', 'Las cinco preguntas del triaje', '¿Qué la disparó? ¿Quién y qué? ¿Es normal? ¿Qué pasó antes y después? ¿Tuvo éxito?', 'soc/triaje'],
  ['fn-fp', '¿Qué es peor, falso positivo o falso negativo?', 'El falso negativo: hay un ataque y nadie lo sabe.', 'soc/triaje'],
  ['vp-benigno', 'Un escáner autorizado dispara una alerta de escaneo', 'Verdadero positivo benigno: la regla acertó, pero estaba autorizado.', 'soc/triaje'],
  ['picerl', 'Seis fases de respuesta a incidentes (SANS)', 'Preparación, identificación, contención, erradicación, recuperación y lecciones aprendidas.', 'soc/respuesta-incidentes'],
  ['no-apagar', '¿Por qué aislar y no apagar un equipo comprometido?', 'Al apagarlo se pierde la memoria: procesos, conexiones y claves.', 'soc/respuesta-incidentes'],
  ['csf', 'Las seis funciones de NIST CSF 2.0', 'Gobernar, identificar, proteger, detectar, responder y recuperar.', 'fundamentos/normas'],
  ['dc-spl', 'SPL: contar usuarios distintos por IP', 'stats dc(user) by src_ip', 'soc/spl'],
  ['dcount', 'KQL: contar usuarios distintos por IP', 'summarize dcount(TargetUserName) by IpAddress', 'soc/kql'],
  ['igual-kql', 'KQL: diferencia entre == y =~', '== distingue mayúsculas y =~ no.', 'soc/kql'],
  ['has', 'KQL: ¿por qué has es mejor que contains?', 'Busca palabras completas con el índice, así que es mucho más rápido.', 'soc/kql'],
  ['offense', '¿Cómo llama QRadar a un caso?', 'Offense, con una magnitud para priorizar.', 'herramientas/productos-siem'],
  ['policy0', 'FortiGate: ¿qué significa policyid=0?', 'Ninguna política coincidió y actuó la denegación implícita.', 'herramientas/fortigate'],
  ['vip', 'FortiGate: VIP frente a IP Pool', 'VIP es DNAT, para publicar un servidor. IP Pool es SNAT, para salir.', 'herramientas/fortigate'],
  ['acl', 'ACL estándar y extendida: ¿dónde se coloca cada una?', 'Estándar cerca del destino. Extendida cerca del origen.', 'herramientas/cisco'],
  ['syn-filtro', 'Wireshark: filtro para intentos de conexión', 'tcp.flags.syn == 1 && tcp.flags.ack == 0', 'herramientas/wireshark'],
  ['defense-evasion', '¿Qué pasó con Defense Evasion en ATT&CK v19?', 'Se dividió en Stealth (TA0005) y Defense Impairment (TA0112). Ahora hay 15 tácticas.', 'soc/mitre-attack'],
  ['hash-vt', 'Archivo sospechoso: ¿qué consultas primero en VirusTotal?', 'Su hash. Subir el archivo lo hace visible para terceros.', 'soc/inteligencia-osint'],
  ['star', '¿Qué significa STAR?', 'Situación, tarea, acción y resultado. La acción es la parte más larga.', 'entrevista/presentarte'],
  ['no-se', '¿Qué respondes si no sabes algo?', 'Lo admites, razonas en voz alta y dices cómo lo averiguarías.', 'entrevista/casos-tecnicos'],
]

const lista = (x) => x.join(', ')

export const mazos = [
  {
    id: 'puertos',
    n: 'Puertos',
    d: 'Número, servicio y por qué importa.',
    leccion: 'redes/puertos',
    cartas: puertos
      .filter((p) => p.k)
      .map((p) => ({ id: `puertos:${p.p}`, f: `Puerto ${p.p}`, sub: p.t, r: p.s, nota: p.n })),
  },
  {
    id: 'eventos',
    n: 'Eventos de Windows',
    d: 'Los identificadores que más preguntan.',
    leccion: 'sistemas/windows-eventos',
    cartas: [
      ...eventos.filter((x) => x.k).map((x) => ({ id: `eventos:${x.id}`, f: `Evento ${x.id}`, sub: x.log, r: x.n, nota: x.d })),
      ...tiposInicio.map((x) => ({ id: `eventos:tipo-${x.id}`, f: `Inicio de sesión tipo ${x.id}`, sub: 'Campo del 4624', r: x.n, nota: x.d })),
      ...sysmon.filter((x) => x.k).map((x) => ({ id: `eventos:sysmon-${x.id}`, f: `Sysmon ${x.id}`, sub: 'Sysmon', r: x.n, nota: x.d })),
    ],
  },
  {
    id: 'siglas',
    n: 'Siglas',
    d: 'Qué significan y para qué sirven.',
    cartas: glosario.filter((x) => x.k).map((x) => ({ id: `siglas:${x.s}`, f: x.s, sub: 'Sigla', r: x.x, nota: x.d })),
  },
  {
    id: 'osi',
    n: 'Modelo OSI',
    d: 'Capas, unidades, equipos y ataques.',
    leccion: 'redes/modelo-osi',
    cartas: capas.flatMap((c) => [
      { id: `osi:${c.n}`, f: `Capa ${c.n}`, sub: 'Nombre y unidad de datos', r: `${c.nombre} · ${c.pdu}`, nota: c.hace },
      { id: `osi:${c.n}-ataques`, f: `Ataques de capa ${c.n}`, sub: c.nombre, r: lista(c.ataques.slice(0, 4)), nota: `Defensas: ${lista(c.defensas)}.` },
    ]),
  },
  {
    id: 'attack',
    n: 'MITRE ATT&CK',
    d: 'Las 15 tácticas, en orden.',
    leccion: 'soc/mitre-attack',
    cartas: tacticas.map((x) => ({ id: `attack:${x.id}`, f: x.en, sub: x.id, r: x.es, nota: `${x.d} Dónde mirar: ${x.busca}` })),
  },
  {
    id: 'http',
    n: 'Códigos HTTP',
    d: 'Qué significan en una investigación.',
    leccion: 'redes/http-tls',
    cartas: codigosHttp
      .filter((x) => ![201, 204, 206, 304, 405, 408, 413, 504].includes(x.c))
      .map((x) => ({ id: `http:${x.c}`, f: `HTTP ${x.c}`, sub: 'Código de respuesta', r: x.n, nota: x.d })),
  },
  {
    id: 'conceptos',
    n: 'Conceptos clave',
    d: 'Lo que más se repite en una entrevista.',
    cartas: conceptos.map(([id, f, r, leccion]) => ({ id: `conceptos:${id}`, f, sub: 'Concepto', r, nota: '', leccion })),
  },
]

export const cartaPorId = Object.fromEntries(mazos.flatMap((m) => m.cartas.map((c) => [c.id, { ...c, mazo: m.id, leccion: c.leccion || m.leccion || null }])))
