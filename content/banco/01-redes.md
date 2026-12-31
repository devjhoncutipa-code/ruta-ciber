---
titulo: Redes
---
## Explícame el modelo OSI
@ nivel: basico | leccion: redes/modelo-osi

Es un modelo de **siete capas** que describe cómo viaja un dato: física, enlace, red, transporte, sesión, presentación y aplicación. Lo uso sobre todo para **diagnosticar**: si hay enlace pero no hay IP, el problema está entre las capas 2 y 3; si hay ping pero la web no abre, miro transporte y aplicación. En seguridad también ubica los controles: un firewall clásico decide en las capas 3 y 4, un WAF en la 7.

- [ ] Nombra las siete capas en orden
- [ ] Da un uso práctico, como diagnosticar por capas
- [ ] Relaciona al menos un control o ataque con su capa

## ¿Qué diferencia hay entre el modelo OSI y TCP/IP?
@ nivel: basico | leccion: redes/tcp-ip

OSI es un modelo **teórico** de siete capas que sirve para enseñar y ubicar problemas. TCP/IP es el que **se usa de verdad** y tiene cuatro: acceso a la red, internet, transporte y aplicación. La capa de aplicación de TCP/IP reúne las tres superiores de OSI, y la de acceso junta física y enlace.

- [ ] OSI es referencia y TCP/IP es la implementación real
- [ ] Siete capas frente a cuatro
- [ ] Qué capas se agrupan

## ¿Cuál es la diferencia entre TCP y UDP?
@ nivel: basico | leccion: redes/tcp-udp

**TCP** establece conexión, confirma la entrega y ordena los datos; lo usan HTTP, SSH o SMB. **UDP** envía sin conexión ni confirmación: es más rápido y liviano, ideal para DNS, voz, DHCP o NTP. En un SOC importa porque un origen UDP es **fácil de falsificar**, y por eso se usa en ataques de amplificación, mientras que en TCP hace falta completar el saludo.

- [ ] Orientado a conexión frente a sin conexión
- [ ] Confirmación y orden frente a velocidad
- [ ] Dos ejemplos de protocolos de cada uno

## Describe el saludo de tres vías de TCP
@ nivel: basico | leccion: redes/tcp-udp

El cliente envía **SYN**, el servidor responde **SYN-ACK** y el cliente cierra con **ACK**. Ahí sincronizan sus números de secuencia y la conexión queda establecida. Si el puerto está cerrado, la respuesta es **RST**; si hay un firewall que descarta, no llega nada. En un SYN flood el atacante manda muchos SYN y nunca envía el ACK final, para agotar la tabla de conexiones.

- [ ] SYN, SYN-ACK, ACK
- [ ] RST si está cerrado y silencio si está filtrado
- [ ] Lo relaciona con un escaneo o con SYN flood

## ¿Qué pasa desde que escribes una dirección web hasta que ves la página?
@ nivel: medio | leccion: redes/http-tls

El equipo revisa su caché y, si no tiene la IP, pregunta por **DNS**. Con la IP decide si el destino está en su red; como no lo está, usa **ARP** para obtener la MAC de la puerta de enlace. Abre una conexión **TCP** al 443, negocia **TLS** y valida el certificado, y luego envía la petición **HTTP**. El servidor responde y el navegador dibuja la página. En el camino hay **NAT** en el router y un firewall que evalúa la conexión.

- [ ] DNS antes que nada
- [ ] ARP para llegar a la puerta de enlace
- [ ] Saludo TCP, luego TLS con certificado, luego HTTP
- [ ] Menciona NAT o firewall

## ¿Qué es una subred y para qué se usa?
@ nivel: basico | leccion: redes/subredes

Es una división de una red más grande. Se hace para **ordenar**, reducir el tráfico de difusión y, sobre todo en seguridad, para **segmentar**: si usuarios, servidores y cámaras están en redes distintas, un firewall controla lo que pasa entre ellas y un equipo infectado no alcanza todo.

- [ ] División de una red con una máscara
- [ ] Reduce difusión
- [ ] Segmentación como control de seguridad

## ¿Cuántos equipos caben en una /26? ¿Y en una /30?
@ nivel: medio | leccion: redes/subredes

En una **/26** quedan 6 bits para equipos: 2⁶ son 64 direcciones, menos la de red y la de difusión, **62 utilizables**. En una **/30** quedan 2 bits: 4 direcciones, **2 utilizables**, por eso se usa en enlaces entre dos routers.

- [ ] 62 en una /26
- [ ] 2 en una /30
- [ ] Explica que se restan red y difusión

## ¿Qué rangos de IP son privados?
@ nivel: basico | leccion: redes/ipv4

**10.0.0.0/8**, **172.16.0.0/12** y **192.168.0.0/16**. No se enrutan en internet, así que salen con NAT. Ojo con el segundo: llega solo hasta 172.31.255.255; una 172.40.x.x es pública. También reconozco 127.0.0.0/8 como local y 169.254.0.0/16 como la que se asigna el equipo cuando falla DHCP.

- [ ] Los tres rangos correctos
- [ ] 172.16 llega hasta 172.31
- [ ] Reconoce 169.254 como fallo de DHCP

## ¿Qué es NAT y qué problema le crea a una investigación?
@ nivel: medio | leccion: redes/enrutamiento-nat

Traduce direcciones privadas a públicas para que muchos equipos compartan una IP. El problema es que, desde afuera, **todos parecen el mismo origen**. Para saber qué equipo interno fue necesito los registros del firewall con la **traducción y el puerto de origen**, a la hora exacta. Tampoco es un control de seguridad por sí solo: ocultar no es filtrar.

- [ ] Traduce privadas a públicas
- [ ] Oculta el equipo real y hacen falta registros con puerto y hora
- [ ] NAT no reemplaza a un firewall

## ¿Cómo funciona DNS y por qué le interesa a un SOC?
@ nivel: medio | leccion: redes/dns-dhcp

Traduce nombres a IP. El equipo consulta a su servidor, que si no tiene la respuesta pregunta a los raíz, luego a los del dominio superior y al final al autoritativo. Usa el **53 en UDP**, y TCP para respuestas grandes o transferencias de zona. A un SOC le interesa porque **casi todo malware pregunta algo por DNS**: permite ver dominios recién creados, túneles con subdominios largos o generación automática de nombres.

- [ ] Jerarquía: raíz, dominio superior, autoritativo
- [ ] Puerto 53 en UDP y también TCP
- [ ] Un uso en detección, como túneles o dominios maliciosos

## Explica el proceso DORA de DHCP
@ nivel: basico | leccion: redes/dns-dhcp

**Discover, Offer, Request, Acknowledge.** El equipo pregunta por difusión si hay un servidor, este ofrece una IP, el equipo la solicita y el servidor confirma. Usa UDP 67 y 68. Un ataque típico es el **DHCP falso**, que entrega una puerta de enlace o un DNS malicioso, y se evita con **DHCP snooping** en el switch.

- [ ] Las cuatro etapas en orden
- [ ] UDP 67 y 68
- [ ] Riesgo de servidor DHCP falso y DHCP snooping

## ¿Qué es una VLAN?
@ nivel: basico | leccion: redes/switching

Es una red lógica dentro de un mismo switch. Separa equipos en **dominios de difusión** distintos aunque compartan el cableado. Para que hablen entre sí hace falta un router o un switch de capa 3, y **ahí se aplican las reglas**. Entre switches las VLAN viajan por un enlace **troncal** con etiquetas 802.1Q.

- [ ] Separación lógica en capa 2
- [ ] Se necesita enrutamiento entre VLAN
- [ ] Troncal con 802.1Q

## ¿Qué es ARP y cómo se ataca?
@ nivel: medio | leccion: redes/switching

ARP averigua la **MAC** que corresponde a una IP dentro de la red local. No tiene autenticación, así que cualquiera puede responder «yo soy la puerta de enlace». Eso es **ARP spoofing** y permite interceptar tráfico. Se detecta cuando una misma MAC aparece con varias IP, y se previene con **Dynamic ARP Inspection** apoyado en DHCP snooping.

- [ ] Traduce IP a MAC en la red local
- [ ] No tiene autenticación y permite un ataque de intermediario
- [ ] Dynamic ARP Inspection como defensa

## ¿Qué puertos conoces y cuáles no deberían estar expuestos a internet?
@ nivel: basico | leccion: redes/puertos

Los más usados: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 445 SMB, 389 LDAP, 88 Kerberos, 3389 RDP, 3306 MySQL, 1433 SQL Server. **No deberían verse desde internet** RDP, SMB, Telnet ni bases de datos: son la puerta típica del ransomware. Si alguien necesita acceso remoto, que sea por VPN con MFA.

- [ ] Al menos ocho puertos correctos
- [ ] RDP, SMB, Telnet y bases de datos no deben exponerse
- [ ] Alternativa: VPN con MFA

## ¿Qué diferencia hay entre un hub, un switch y un router?
@ nivel: basico | leccion: redes/que-es-una-red

El **hub** repite todo por todos los puertos, sin entender nada: capa 1 y hoy está en desuso. El **switch** aprende las MAC y entrega solo al puerto correcto: capa 2. El **router** une redes distintas y elige el camino por IP: capa 3. En seguridad importa porque en un switch solo ves tu propio tráfico; para monitorear hace falta un puerto espejo o un TAP.

- [ ] Hub capa 1, switch capa 2, router capa 3
- [ ] El switch usa MAC y el router usa IP
- [ ] Un detalle práctico, como el puerto espejo

## ¿Cómo diagnosticas a un usuario que no puede entrar a un sitio?
@ nivel: medio | leccion: redes/diagnostico

Primero acoto: ¿solo esa persona o todos?, ¿solo ese sitio?, ¿desde cuándo? Después voy **de abajo hacia arriba**: enlace, IP válida con `ipconfig`, ping a la puerta de enlace, `nslookup` para ver si resuelve, `Test-NetConnection` al 443 para ver si el puerto responde, y por último el certificado, el proxy y los registros del firewall. En cuanto un paso falla, ahí me concentro.

- [ ] Pregunta el alcance antes de tocar nada
- [ ] Sigue un orden por capas
- [ ] Nombra comandos concretos

## ¿Cuál es la diferencia entre HTTP y HTTPS? ¿Qué garantiza el candado?
@ nivel: basico | leccion: redes/http-tls

HTTPS es HTTP dentro de **TLS**: cifra el contenido, comprueba que no se altere y valida la identidad del servidor con un certificado. El candado significa que la conexión es **cifrada** y que el certificado corresponde a **ese dominio**. **No** significa que el sitio sea confiable: un phishing también puede tener candado.

- [ ] Cifrado, integridad y autenticación del servidor
- [ ] Puerto 80 y 443
- [ ] El candado no garantiza que el sitio sea legítimo

## ¿Qué es una VPN y qué tipos conoces?
@ nivel: medio | leccion: redes/vpn

Crea un túnel cifrado sobre una red que no controlas. Hay dos usos principales: **sitio a sitio**, que une oficinas, y **acceso remoto**, para personas. Los protocolos habituales son **IPsec**, SSL/TLS y WireGuard. Desde el SOC la vigilo con atención: es una entrada directa, así que exijo **MFA**, parches al día y alertas por accesos desde ubicaciones inusuales.

- [ ] Túnel cifrado sobre una red no confiable
- [ ] Sitio a sitio y acceso remoto
- [ ] MFA y monitoreo de accesos
