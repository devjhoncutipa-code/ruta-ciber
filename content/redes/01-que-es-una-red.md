---
titulo: Qué es una red y quién hace qué
resumen: Los equipos que mueven tus datos, en qué se fija cada uno y qué registro le deja al SOC.
---
Una red es un conjunto de equipos que intercambian datos siguiendo reglas comunes, los **protocolos**. En un SOC casi toda investigación termina en la misma pregunta: *¿quién habló con quién, cuándo y por dónde?* Para responderla necesitas saber qué ve cada equipo del camino.

## Tipos de red

| Red | Alcance | Ejemplo |
|---|---|---|
| **LAN** | Un local u oficina | Los equipos de una sede |
| **WLAN** | LAN sin cables | El Wi-Fi corporativo |
| **MAN** | Una ciudad | Sedes unidas por fibra metropolitana |
| **WAN** | Países o continentes | Internet, enlaces MPLS o SD-WAN |
| **VPN** | Red privada sobre otra pública | Teletrabajo, unión entre sedes |

## Tres direcciones que no debes confundir

- **MAC**: identifica la tarjeta de red dentro del segmento local. 48 bits, por ejemplo `00:1A:2B:3C:4D:5E`. Cambia en cada salto entre redes.
- **IP**: identifica al equipo entre redes distintas. Se mantiene de origen a destino, salvo que haya NAT.
- **Puerto**: identifica el servicio o proceso dentro del equipo. Va de 0 a 65535.

:::entrevista ¿Por qué hacen falta la MAC y la IP a la vez?
La IP dice **a dónde** debe llegar el paquete, aunque el destino esté en otra red. La MAC dice **a qué equipo del segmento** se entrega en este salto. Cuando mi PC visita un servidor en internet, la IP de destino es la del servidor, pero la MAC de destino es la de mi puerta de enlace. En cada router la trama se rehace con MAC nuevas y la IP se conserva.
:::

## Los equipos y en qué se fijan

| Equipo | Capa | Decide según | Lo que aporta al SOC |
|---|---|---|---|
| **Hub** | 1 | Nada: repite la señal a todos | Nada. Ya no debería existir |
| **Switch** | 2 | MAC de destino | Puerto físico de un equipo, alertas de port security |
| **Router** | 3 | IP de destino | NetFlow, rutas, ACL denegadas |
| **Punto de acceso** | 1-2 | Asociación Wi-Fi | Qué cliente se conectó y cuándo |
| **Firewall** | 3-7 | IP, puerto, aplicación, usuario | Tráfico permitido y bloqueado: tu fuente más consultada |
| **IDS / IPS** | 3-7 | Firmas y anomalías | Alertas de explotación y escaneo |
| **Proxy web** | 7 | URL, categoría, usuario | Qué sitio visitó cada persona |
| **WAF** | 7 | Contenido HTTP | Intentos de SQLi, XSS y similares |
| **Balanceador** | 4-7 | Carga y estado de servidores | IP real del cliente en `X-Forwarded-For` |

## A quién le llega un mensaje

- **Unicast**: uno a uno. La mayoría del tráfico.
- **Broadcast**: a todos los del segmento. ARP y DHCP lo usan. No atraviesa routers.
- **Multicast**: a un grupo suscrito. OSPF, IPTV, mDNS.
- **Anycast**: al nodo más cercano de varios con la misma IP. Así funcionan los DNS públicos y las CDN.

Un **dominio de broadcast** es todo lo que recibe un mismo broadcast. Lo delimitan los routers y las VLAN. Un **dominio de colisión** es el tramo donde dos equipos podrían transmitir a la vez y chocar: en un switch moderno, cada puerto es el suyo.

## Cómo se ordena una red corporativa

- **Núcleo, distribución y acceso**: el diseño clásico de Cisco. Los usuarios se conectan al acceso, las políticas viven en distribución y el núcleo solo mueve tráfico rápido.
- **DMZ**: zona intermedia para lo que se publica en internet. Si comprometen el servidor web, no quedan dentro de la red interna.
- **Red de gestión**: separada, solo para administrar equipos.
- **Tráfico norte-sur**: entra o sale de la red. **Este-oeste**: se mueve por dentro, y es donde ocurre el movimiento lateral.

:::ojo El punto ciego más común
Muchas empresas solo registran el tráfico norte-sur en el firewall perimetral. Si un atacante ya está dentro y salta de un servidor a otro en la misma VLAN, ese firewall no ve nada. Por eso existen la segmentación interna, el EDR y el NDR.
:::

:::quiz
? Un usuario visita un servidor en internet. ¿Qué MAC de destino lleva la trama que sale de su PC?
+ La de su puerta de enlace
- La del servidor web
- La del servidor DNS
- `FF:FF:FF:FF:FF:FF`
= El servidor está en otra red, así que la trama se entrega al router local. La IP de destino sí es la del servidor.

? ¿Qué equipo limita un dominio de broadcast?
- Un hub
- Un switch sin VLAN
+ Un router
- Un repetidor
= Los routers no reenvían broadcast. Las VLAN también lo separan, porque cada una es un dominio propio.

? Un atacante salta de un servidor a otro dentro del centro de datos. ¿Qué tipo de tráfico genera?
- Norte-sur
+ Este-oeste
- Anycast
- Broadcast
= El tráfico interno entre servidores se llama este-oeste. El que entra o sale de la red es norte-sur.

? ¿Para qué sirve una DMZ?
- Para cifrar el tráfico interno
- Para acelerar la navegación
+ Para aislar los servicios publicados en internet de la red interna
- Para guardar copias de seguridad
= Si cae un servicio expuesto, la DMZ evita que el atacante quede directamente en la red interna.
:::
