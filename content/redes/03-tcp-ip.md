---
titulo: Modelo TCP/IP y encapsulación
resumen: El modelo que sí usa internet y cómo cada capa envuelve a la anterior.
---
TCP/IP es el modelo que **de verdad** funciona en internet. Nació antes que OSI y agrupa las funciones en cuatro capas.

## Equivalencia con OSI

| TCP/IP | Capas OSI | Protocolos |
|---|---|---|
| **Aplicación** | 7, 6 y 5 | HTTP, DNS, SMTP, SSH, TLS, Kerberos |
| **Transporte** | 4 | TCP, UDP, QUIC |
| **Internet** | 3 | IPv4, IPv6, ICMP, IPsec |
| **Acceso a la red** | 2 y 1 | Ethernet, Wi-Fi, ARP, PPP |

Algunos libros separan la última en enlace y física, y hablan de cinco capas. Ambas versiones son válidas.

## Encapsulación paso a paso

Al enviar, cada capa agrega su **cabecera**. Al recibir, cada capa quita la suya. Avanza para verlo.

@@widget encapsulado

## Lo que lleva cada cabecera

**Ethernet (14 bytes, más 4 de FCS al final)**: MAC de destino, MAC de origen y EtherType, que indica qué va dentro. `0x0800` es IPv4, `0x0806` ARP, `0x86DD` IPv6 y `0x8100` una etiqueta de VLAN.

**IPv4 (20 a 60 bytes)**: los campos que más vas a mirar:

- **TTL**: baja en uno por cada router. Al llegar a 0 el paquete se descarta y se avisa con ICMP. Evita bucles infinitos.
- **Protocolo**: qué va dentro. `1` ICMP, `6` TCP, `17` UDP, `47` GRE, `50` ESP, `89` OSPF.
- **IP de origen e IP de destino**.
- **Identificación, banderas y desplazamiento**: controlan la fragmentación.

**TCP (20 a 60 bytes)**: puertos, números de secuencia y confirmación, banderas y ventana. **UDP (8 bytes)**: puertos, longitud y suma de verificación.

:::dato El TTL delata al sistema operativo
Linux y macOS suelen iniciar en 64, Windows en 128 y muchos equipos de red en 255. Si recibes un paquete con TTL 117, lo más probable es un Windows a 11 saltos. Es una pista, no una prueba: el valor se puede cambiar.
:::

## MTU, MSS y fragmentación

- **MTU**: tamaño máximo del paquete que cabe en el enlace. En Ethernet, **1500 bytes**.
- **MSS**: datos que caben en un segmento TCP. Con MTU 1500 son **1460**: 1500 menos 20 de IP y 20 de TCP.
- Si el paquete no cabe y lleva activado *Don't Fragment*, el router lo descarta y responde ICMP tipo 3, código 4.

:::ojo Un túnel que «conecta pero no carga»
Una VPN agrega cabeceras y reduce el espacio útil. Si algún equipo bloquea ICMP, el origen nunca se entera de que debe enviar paquetes más pequeños. Síntoma clásico: el ping funciona y las páginas se quedan a medias. Se corrige ajustando la MTU o el MSS del túnel.
:::

:::entrevista ¿Qué diferencia hay entre OSI y TCP/IP?
OSI es un modelo **teórico** de siete capas que sirve para enseñar y diagnosticar. TCP/IP es el modelo **práctico** de cuatro capas sobre el que funciona internet. TCP/IP junta aplicación, presentación y sesión en una sola capa, y enlace con física en otra. En el día a día hablo con números de OSI, por ejemplo «un WAF es de capa 7», pero los protocolos que analizo son los de TCP/IP.
:::

:::quiz
? ¿Cuántas capas tiene el modelo TCP/IP clásico?
- Tres
+ Cuatro
- Seis
- Siete
= Aplicación, transporte, internet y acceso a la red.

? Con una MTU de 1500 bytes y cabeceras IPv4 y TCP sin opciones, ¿cuál es el MSS?
- 1500
- 1480
+ 1460
- 1440
= 1500 menos 20 bytes de IP y 20 de TCP da 1460.

? ¿Qué campo de la cabecera IP evita que un paquete circule para siempre?
- La suma de verificación
+ El TTL
- El número de protocolo
- La bandera DF
= Cada router resta uno al TTL. En cero, descarta el paquete y envía ICMP *Time Exceeded*.

? En una cabecera IPv4 ves el campo protocolo con valor 17. ¿Qué transporta?
- TCP
- ICMP
+ UDP
- GRE
= 1 es ICMP, 6 es TCP, 17 es UDP y 47 es GRE.
:::
