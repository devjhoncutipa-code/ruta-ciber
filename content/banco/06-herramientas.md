---
titulo: Herramientas y firewall
---
## ¿Qué filtros de Wireshark usas más?
@ nivel: basico | leccion: herramientas/wireshark

`ip.addr ==` para un equipo, `tcp.port ==` para un servicio, `dns` y `http.request` para ver a dónde fue, y `tcp.flags.syn == 1 && tcp.flags.ack == 0` para intentos de conexión. Empiezo por **conversaciones** y **jerarquía de protocolos** para ubicarme, y termino con **Follow TCP Stream** para leer la conversación completa.

- [ ] Al menos tres filtros correctos
- [ ] Diferencia de filtro de captura y visualización, o un orden de análisis
- [ ] Follow TCP Stream

## ¿Qué es Nmap y qué significan open, closed y filtered?
@ nivel: basico | leccion: herramientas/nmap

Descubre equipos, puertos y servicios. **Open**: hay algo escuchando. **Closed**: el equipo responde, pero no hay servicio. **Filtered**: no llega respuesta, probablemente un firewall descarta. Lo uso solo en redes con **autorización**. Desde el SOC me interesa el otro lado: cómo se ve un escaneo, con un origen que toca muchos puertos en segundos.

- [ ] Los tres estados
- [ ] Solo con autorización
- [ ] Cómo se ve desde la defensa

## ¿Cómo procesa un firewall sus reglas?
@ nivel: basico | leccion: fundamentos/defensa

**De arriba hacia abajo, y gana la primera coincidencia.** Al final hay una denegación implícita. Por eso las específicas van arriba y las generales abajo: si una regla amplia queda encima, **tapa** a las demás. Reviso también el sentido, la interfaz, si hay NAT y que se esté registrando el tráfico.

- [ ] Orden y primera coincidencia
- [ ] Denegación implícita
- [ ] Específicas antes que generales

## ¿Qué es una VIP en FortiGate?
@ nivel: medio | leccion: herramientas/fortigate

Es el objeto que hace **DNAT**: traduce una IP pública, y si quiero un puerto, hacia un servidor interno. Se usa como **destino** en una política de WAN a DMZ. Publico solo el puerto necesario, con perfil de IPS y registro activado. No lo confundo con el **IP Pool**, que es para la salida, es decir, SNAT.

- [ ] DNAT de pública a privada
- [ ] Se usa como destino en la política
- [ ] La diferencia con IP Pool

## Un tráfico no pasa por el FortiGate. ¿Cómo lo diagnosticas?
@ nivel: medio | leccion: herramientas/fortigate

Miro los **registros** por la IP de origen: qué política actuó y si es `policyid=0`, que es la denegación implícita. Si no aparece nada, uso `diagnose sniffer packet` para confirmar que el paquete **llega**. Si llega y no sale, `diagnose debug flow` me dice el motivo: sin ruta, sin política o bloqueado por un perfil. Reviso el orden de políticas y la ruta de regreso, y desactivo el debug al terminar.

- [ ] Registros y policyid 0
- [ ] Sniffer para ver si llega
- [ ] Debug flow para ver el motivo
- [ ] Orden de políticas o ruta

## ¿Qué diferencia hay entre certificate-inspection y deep-inspection?
@ nivel: medio | leccion: herramientas/fortigate

La primera solo mira el **certificado y el nombre del sitio**: sirve para filtrar por dominio. La segunda **descifra** el contenido, así que el antivirus y el IPS pueden ver dentro de HTTPS. Requiere instalar el certificado del firewall en los equipos y excluir categorías como banca y salud por privacidad, además de aplicaciones que no lo toleran.

- [ ] Una no ve el contenido y la otra descifra
- [ ] Requiere certificado en los equipos
- [ ] Excepciones por privacidad

## ¿Qué diferencia hay entre una ACL estándar y una extendida?
@ nivel: medio | leccion: herramientas/cisco

La **estándar** filtra solo por IP de **origen** y se coloca cerca del **destino**. La **extendida** filtra por origen, destino, protocolo y puerto, y se coloca cerca del **origen** para descartar pronto. Las dos terminan en un `deny` implícito, así que si solo escribo negaciones bloqueo todo.

- [ ] Qué filtra cada una
- [ ] Dónde se coloca
- [ ] Deny implícito al final

## ¿Cómo aseguras un switch?
@ nivel: medio | leccion: herramientas/cisco

Por planos. **Gestión**: SSH v2, sin Telnet, usuarios propios o TACACS+ y VLAN aparte. **Puertos**: apagar los que no se usan, modo acceso, port security y BPDU Guard. **Troncales**: solo VLAN necesarias, nativa sin uso y sin DTP. **Capa 2**: DHCP snooping y Dynamic ARP Inspection. **Registro**: NTP y syslog hacia el SIEM.

- [ ] SSH y gestión separada
- [ ] Port security y puertos apagados
- [ ] DHCP snooping o DAI
- [ ] NTP y syslog

## ¿Qué SIEM conoces?
@ nivel: basico | leccion: herramientas/productos-siem

Respondo con lo que **practiqué**: «Monté Wazuh con agentes en Windows y Linux, y escribí una regla propia. Practico consultas en SPL y KQL». Después muestro que conozco el resto: en QRadar los casos se llaman **offenses** y el lenguaje es AQL; Sentinel usa KQL; Splunk usa SPL. La lógica es la misma: filtrar, agrupar y comparar.

- [ ] Uno practicado, con un ejemplo concreto
- [ ] Vocabulario de al menos otro
- [ ] Honestidad sobre el nivel

## ¿Qué diferencia hay entre Suricata y Zeek?
@ nivel: medio | leccion: herramientas/ids-suricata-zeek

**Suricata** compara el tráfico con **reglas** y genera alertas; también puede bloquear en línea. **Zeek** no busca firmas: **describe** todo lo que pasa en registros muy detallados de conexiones, DNS, HTTP o certificados, ideales para investigar y cazar. Se usan juntos: uno avisa y el otro da el contexto.

- [ ] Suricata usa firmas y alerta
- [ ] Zeek genera registros detallados
- [ ] Se complementan

## ¿Cómo analizas un archivo sospechoso?
@ nivel: medio | leccion: soc/inteligencia-osint

Calculo su **SHA-256** y busco el **hash** en VirusTotal antes de subir nada: subir el archivo lo hace visible a terceros y puede filtrar datos o avisar al atacante. Si no hay resultados, uso una **sandbox** autorizada por la empresa y observo procesos, archivos y conexiones. Extraigo indicadores y los busco en el resto de la red. Nunca lo abro en mi equipo.

- [ ] Hash antes de subir
- [ ] Riesgo de subir archivos confidenciales
- [ ] Sandbox y búsqueda de indicadores

## ¿Qué herramientas de OSINT usas para investigar una IP o un dominio?
@ nivel: basico | leccion: soc/inteligencia-osint

Para una IP: **AbuseIPDB**, VirusTotal y WHOIS o ASN para ver a quién pertenece. Para un dominio: fecha de registro, registros DNS y **urlscan.io** para ver la página sin visitarla. Shodan o Censys me dicen qué tiene expuesto. Ninguna decide sola: una IP limpia puede ser maliciosa mañana y una marcada puede ser un servicio compartido.

- [ ] Al menos tres herramientas
- [ ] Para qué usa cada una
- [ ] La reputación no es una prueba por sí sola
