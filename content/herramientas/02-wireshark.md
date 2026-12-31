---
titulo: Wireshark y tcpdump
resumen: Los filtros que de verdad se usan y un orden para analizar cualquier captura.
---
Una captura no miente: muestra lo que realmente pasó por la red. El reto es encontrar lo importante entre miles de paquetes.

## Dos tipos de filtro que se confunden

| | De captura | De visualización |
|---|---|---|
| Cuándo | **Antes**: decide qué se guarda | **Después**: decide qué se muestra |
| Sintaxis | BPF: `host 10.0.0.5 and port 443` | `ip.addr == 10.0.0.5 && tcp.port == 443` |
| Si te equivocas | Ese tráfico **se pierde** | Cambias el filtro y listo |

## Filtros de visualización esenciales

| Quieres ver | Filtro |
|---|---|
| Un equipo | `ip.addr == 10.20.1.15` |
| Origen o destino | `ip.src == …`, `ip.dst == …` |
| Un puerto | `tcp.port == 445` |
| Intentos de conexión | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| Conexiones rechazadas | `tcp.flags.reset == 1` |
| Peticiones web | `http.request` |
| Formularios enviados | `http.request.method == "POST"` |
| Un dominio | `dns.qry.name contains "ejemplo"` |
| Inicio de TLS | `tls.handshake.type == 1` |
| Texto en cualquier parte | `frame contains "password"` |
| Quitar ruido | `!(arp \|\| dns \|\| icmp)` |
| Retransmisiones | `tcp.analysis.retransmission` |

:::ojo Excluir una IP
Para descartar un equipo escribe `!(ip.addr == 10.0.0.5)`. La forma `ip.addr != 10.0.0.5` no significaba lo mismo en versiones antiguas: mostraba paquetes donde **alguna** de las dos IP era distinta, o sea, casi todos.
:::

## Un orden para analizar

1. **Statistics → Capture File Properties**: ¿cuánto dura y cuántos paquetes hay?
2. **Statistics → Protocol Hierarchy**: ¿algo fuera de lugar? Mucho DNS o ICMP llama la atención.
3. **Statistics → Conversations**: ¿quién habló más?, ¿con quién?, ¿cuánto?
4. **Filtra** lo interesante.
5. **Follow → TCP Stream**: lee la conversación completa.
6. **File → Export Objects → HTTP**: extrae los archivos transferidos.
7. **Anota** IP, puertos, dominios, horas y número de paquete.

:::entrevista Te doy una captura y te digo que un equipo está infectado. ¿Por dónde empiezas?
Por la **vista general**: duración, jerarquía de protocolos y conversaciones, para ubicar al equipo y con quién habló más. Después el **DNS**, que me dice qué dominios buscó. Sigo con las peticiones **HTTP** y los **Client Hello** de TLS para ver el nombre del sitio. Busco patrones: conexiones regulares, descargas de ejecutables, User-Agent raros. Sigo el flujo de lo sospechoso, extraigo los objetos, calculo su hash y armo la línea de tiempo.
:::

## tcpdump: cuando no hay ventana

```bash
# Guardar el tráfico de un equipo hacia el 443, sin resolver nombres
sudo tcpdump -i eth0 -nn -w captura.pcap host 10.20.1.15 and port 443

# Leer un archivo y mostrar solo intentos de conexión
tcpdump -nn -r captura.pcap 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'
```

`-i` interfaz, `-nn` sin resolver nombres ni puertos, `-w` guardar, `-r` leer, `-c 100` parar a los 100 paquetes, `-A` mostrar como texto.

:::dato Dónde se captura
En un switch solo ves tu propio tráfico. Para ver el de otros se usa un puerto espejo (**SPAN**) o un **TAP** físico. Y una captura puede contener datos personales: trátala como información confidencial.
:::

:::practica Seis capturas para investigar
[Análisis de paquetes](#/practica/paquetes) funciona como Wireshark: filtros, detalle por capas y seguimiento de flujo.
:::

:::quiz
? ¿Qué filtro muestra solo los paquetes que inician una conexión TCP?
- `tcp.flags.ack == 1`
+ `tcp.flags.syn == 1 && tcp.flags.ack == 0`
- `tcp.port == 0`
- `http.request`
= El segundo paso del saludo lleva SYN y ACK. Con `ack == 0` lo excluyes.

? ¿Cuál es un filtro de captura válido?
- `ip.addr == 10.0.0.5`
+ `host 10.0.0.5 and port 53`
- `dns.qry.name contains "x"`
- `http.request.method == "GET"`
= Los filtros de captura usan sintaxis BPF.

? ¿Qué función reconstruye la conversación completa entre dos equipos?
- Protocol Hierarchy
- Capture File Properties
+ Follow TCP Stream
- Export Objects
= Muestra en orden lo que envió cada lado.

? Quieres guardar tráfico en un servidor sin entorno gráfico. ¿Qué opción de tcpdump usas?
- `-r archivo`
+ `-w archivo`
- `-A`
- `-c`
= `-w` escribe en formato pcap, que luego abres en Wireshark.
:::
