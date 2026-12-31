/* Viaje de un paquete: cada parada muestra las cabeceras reales de ese tramo. */
const PC = ['3c:52:82:1a:07:37', '10.20.10.37']
const GWL = '00:09:0f:aa:01:01'
const GWS = '00:09:0f:aa:01:03'
const WAN = '00:09:0f:aa:01:09'
const ISP = '70:4c:a5:20:00:01'
const p = (en, t, d, cab, q) => ({ en, t, d, cab, q })
const c = (macO, macD, ipO, ipD, extra, ttl) => ({ macO, macD, ipO, ipD, extra, ttl })
export const viajes = [
  { id: 'local', titulo: 'Al equipo de al lado', d: 'De PC-VENTAS-07 a una impresora de la misma red.', nodos: ['PC', 'Switch', 'Impresora'], pasos: [
    p(0, '¿Está en mi red?', 'La PC (10.20.10.37/24) compara con su máscara: 10.20.10.90 también es 10.20.10.0. Es entrega directa, sin router.', null, { q: '¿Qué le falta para enviar la trama?', op: ['La MAC de la impresora', 'La MAC del router', 'La IP pública'], ok: 0, ex: 'Conoce la IP, pero Ethernet entrega por MAC.' }),
    p(1, 'Pregunta ARP', '«¿Quién tiene 10.20.10.90?». Va a todos los equipos de la VLAN.', c(PC[0], 'ff:ff:ff:ff:ff:ff', '—', '—', 'ARP: ¿quién tiene 10.20.10.90?', '—'), { q: '¿Por dónde envía el switch esta trama?', op: ['Por todos los puertos de la VLAN, menos el de origen', 'Solo por el puerto de la impresora', 'Por todos los puertos de todas las VLAN'], ok: 0, ex: 'Una difusión llega a todo su dominio de difusión: la VLAN.' }),
    p(2, 'Respuesta ARP', 'La impresora responde solo a la PC, y la PC guarda el dato en su tabla ARP.', c('00:80:77:31:0a:90', PC[0], '—', '—', 'ARP: 10.20.10.90 está en 00:80:77:31:0a:90', '—')),
    p(2, 'Datos', 'Ahora sí: la trama va directa al puerto donde el switch aprendió esa MAC.', c(PC[0], '00:80:77:31:0a:90', PC[1], '10.20.10.90', 'TCP 51820 → 9100', 128), { q: '¿Bajó el TTL en el camino?', op: ['No: no pasó por ningún router', 'Sí, en el switch', 'Sí, en ambos equipos'], ok: 0, ex: 'Solo los equipos de capa 3 restan TTL.' }),
  ] },
  { id: 'servidor', titulo: 'A otra VLAN', d: 'De PC-VENTAS-07 al servidor web interno, pasando por el firewall.', nodos: ['PC', 'Switch', 'Firewall', 'Switch', 'web01'], pasos: [
    p(0, 'Otra red', '10.20.30.10 no es de 10.20.10.0/24. La PC entregará a su puerta de enlace, 10.20.10.1.', null, { q: '¿A qué MAC envía la trama?', op: ['A la del firewall (puerta de enlace)', 'A la de web01', 'A la de difusión'], ok: 0, ex: 'La IP de destino es la de web01, pero la MAC es la del siguiente salto.' }),
    p(1, 'Primer tramo', 'El switch lee solo la MAC. En el troncal agrega la etiqueta 802.1Q de la VLAN 10.', c(PC[0], GWL, PC[1], '10.20.30.10', 'TCP 51820 → 443 · VLAN 10', 128)),
    p(2, 'El firewall decide', 'Quita la cabecera Ethernet, busca la ruta, revisa la política de lan a dmz y crea una sesión.', c(PC[0], GWL, PC[1], '10.20.30.10', 'Política: Usuarios → Servidores, HTTPS', 128), { q: 'Si no hubiera ninguna política que coincida, ¿qué pasaría?', op: ['Se descarta por la denegación implícita', 'Pasa y se registra', 'Se envía a internet'], ok: 0, ex: 'Al final de la lista siempre hay un «denegar todo».' }),
    p(3, 'Segundo tramo', 'Trama nueva: cambian las dos MAC, el TTL baja en uno y las IP siguen iguales.', c(GWS, '00:50:56:a1:30:10', PC[1], '10.20.30.10', 'TCP 51820 → 443 · VLAN 30', 127), { q: '¿Qué IP de origen verá web01 en su registro?', op: ['10.20.10.37', '10.20.30.1', 'La IP pública'], ok: 0, ex: 'Entre redes internas no hizo falta NAT. Por eso puedes saber qué PC fue.' }),
    p(4, 'Llegada', 'web01 responde. El firewall reconoce la sesión y deja volver la respuesta sin otra política.', c('00:50:56:a1:30:10', GWS, '10.20.30.10', PC[1], 'TCP 443 → 51820 [SYN, ACK]', 64)),
  ] },
  { id: 'internet', titulo: 'A un sitio de internet', d: 'DNS, NAT y TLS: todo lo que pasa al abrir una página.', nodos: ['PC', 'DNS interno', 'Firewall', 'Proveedor', 'Sitio web'], pasos: [
    p(0, 'Un nombre, no una IP', 'Escribes noticias.example. La PC no tiene la respuesta en su caché.', null, { q: '¿Qué necesita primero?', op: ['Resolver el nombre con DNS', 'Abrir una conexión TCP al 443', 'Pedir una IP por DHCP'], ok: 0, ex: 'Sin IP de destino no hay a dónde conectarse.' }),
    p(1, 'Consulta DNS', 'SRV-DC01 busca la respuesta (raíz, .example, servidor autoritativo) y la guarda según su TTL.', c(PC[0], GWL, PC[1], '10.20.30.5', 'UDP 53124 → 53 · A noticias.example', 128)),
    p(2, 'Sale por la puerta de enlace', 'La PC ya sabe que es 203.0.113.150 e inicia TCP al puerto 443.', c(PC[0], GWL, PC[1], '203.0.113.150', 'TCP 51820 → 443 [SYN]', 128), { q: 'Una IP 10.x no se enruta en internet. ¿Qué hace el firewall?', op: ['Cambia la IP y el puerto de origen (PAT)', 'Cambia la IP de destino', 'Encapsula en una VPN'], ok: 0, ex: 'Y lo anota en su tabla para devolver la respuesta a la PC correcta.' }),
    p(3, 'Con IP pública', 'El origen ahora es 198.51.100.2 con un puerto nuevo. El sitio nunca verá la IP privada.', c(WAN, ISP, '198.51.100.2', '203.0.113.150', 'TCP 40233 → 443 [SYN]', 127), { q: 'Un tercero te reporta un ataque desde 198.51.100.2. ¿Qué pides para saber qué PC fue?', op: ['Hora exacta, puerto de origen y tus registros de NAT', 'La dirección MAC', 'Solo la IP'], ok: 0, ex: 'Decenas de equipos comparten esa IP. El puerto y la hora la vuelven única.' }),
    p(4, 'Saludo TCP y TLS', 'SYN, SYN-ACK, ACK. Luego el Client Hello lleva el nombre del sitio (SNI) y el servidor presenta su certificado.', c('—', '—', '198.51.100.2', '203.0.113.150', 'TLS 1.3 Client Hello · SNI noticias.example', 116), { q: 'Con HTTPS, ¿qué alcanza a ver tu firewall sin descifrar?', op: ['IP, puerto, SNI y volumen', 'La página completa', 'Usuario y contraseña'], ok: 0, ex: 'Por eso el SNI, los tiempos y los tamaños valen tanto para el SOC.' }),
    p(0, 'La respuesta vuelve', 'El firewall busca 40233 en su tabla de NAT, repone 10.20.10.37:51820 y entrega a la PC.', c(GWL, PC[0], '203.0.113.150', PC[1], 'TCP 443 → 51820 · datos cifrados', 52)),
  ] },
]
