---
titulo: TCP y UDP
resumen: El saludo de tres vías, las banderas, los estados y cómo leer un escaneo.
---
La capa de transporte entrega datos entre **procesos** usando puertos. Tiene dos protocolos principales con filosofías opuestas.

## Comparación

| | TCP | UDP |
|---|---|---|
| Conexión | Sí, con saludo de tres vías | No: envía directamente |
| Entrega | Confirmada y retransmitida | Sin garantía |
| Orden | Números de secuencia | Llega como llega |
| Cabecera | 20 a 60 bytes | 8 bytes |
| Control de flujo y congestión | Sí | No |
| Se usa en | Web, correo, SSH, bases de datos, SMB | DNS, DHCP, NTP, voz, video, SNMP |

:::entrevista ¿Cuándo usarías UDP en lugar de TCP?
Cuando **la rapidez importa más que recibirlo todo**. En una llamada, retransmitir un paquete perdido no sirve porque el momento ya pasó. En DNS, la consulta cabe en un paquete y repetirla cuesta menos que abrir una conexión. TCP lo uso cuando perder un byte daña el resultado, como en un archivo o una página web.

Un buen matiz: HTTP/3 funciona sobre QUIC, que usa **UDP 443** y resuelve la fiabilidad por su cuenta.
:::

## El saludo de tres vías

En inglés, *three-way handshake*; así lo verás en exámenes y entrevistas.

@@widget handshake

Para cerrar con orden, cada lado envía **FIN** y recibe **ACK**. Un **RST** corta de golpe, sin despedida.

## Las banderas

| Bandera | Significado | Qué te dice en una captura |
|---|---|---|
| **SYN** | Abrir conexión | Muchos SYN sin respuesta: escaneo o SYN flood |
| **ACK** | Confirmar | Presente en casi todo después del saludo |
| **FIN** | Cerrar en orden | Fin normal |
| **RST** | Cortar ya | Puerto cerrado o conexión rechazada |
| **PSH** | Entregar sin esperar | Hay datos de aplicación |
| **URG** | Datos urgentes | Casi en desuso. Raro es sospechoso |

## Leer un escaneo de puertos

| Respuesta al SYN | Estado del puerto |
|---|---|
| **SYN-ACK** | Abierto: hay un servicio escuchando |
| **RST** | Cerrado: el equipo existe, pero nadie escucha |
| **Nada**, o ICMP «prohibido» | Filtrado: un firewall lo descarta |

En un **SYN scan** (`nmap -sS`) el atacante recibe el SYN-ACK y responde RST. Nunca completa el saludo, así que muchas aplicaciones no lo registran. El firewall y el IDS sí.

Con UDP es distinto: un puerto cerrado responde ICMP *port unreachable* y uno abierto muchas veces no responde. Por eso Nmap informa `open|filtered`.

## Estados que verás en `netstat` o `ss`

- **LISTEN**: espera conexiones.
- **SYN_SENT**: envió SYN y aguarda. Si se acumulan, el destino está filtrado o caído.
- **SYN_RECEIVED**: recibió SYN y respondió. Miles a la vez apuntan a un **SYN flood**.
- **ESTABLISHED**: conexión activa.
- **TIME_WAIT**: ya cerró y espera por si llegan paquetes rezagados. Es normal.
- **CLOSE_WAIT**: el otro lado cerró, pero el programa local no. Si crece, hay un error en la aplicación.

:::ojo SYN flood
El atacante envía miles de SYN con IP falsas y nunca responde. El servidor reserva recursos para cada conexión a medias hasta agotarse. Se mitiga con **SYN cookies**, límites por origen y protección anti-DDoS del proveedor.
:::

:::practica Míralo en una captura
En [Análisis de paquetes](#/practica/paquetes) abre «Alguien toca todas las puertas» y encuentra qué puertos quedaron abiertos.
:::

:::quiz
? ¿Cuál es el orden correcto del saludo de tres vías?
+ SYN, SYN-ACK, ACK
- SYN, ACK, SYN-ACK
- ACK, SYN, SYN-ACK
- SYN, ACK, FIN
= El cliente envía SYN, el servidor responde SYN-ACK y el cliente confirma con ACK.

? Envías un SYN al puerto 445 y recibes RST. ¿Qué concluyes?
- El puerto está abierto
+ El equipo está activo y el puerto está cerrado
- Un firewall lo filtra en silencio
- El equipo está apagado
= RST significa que el equipo respondió, pero no hay servicio en ese puerto. Un filtro suele descartar sin contestar.

? En un servidor hay miles de conexiones en SYN_RECEIVED. ¿Qué sospechas?
- Fuga de memoria en la aplicación
- Un respaldo en curso
+ Un ataque SYN flood
- Un problema de DNS
= Son conexiones a medio abrir: el servidor respondió SYN-ACK y nunca llegó el ACK final.

? ¿Por qué DNS usa normalmente UDP?
- Porque UDP cifra la consulta
+ Porque la consulta y la respuesta suelen caber en un paquete y evita abrir conexión
- Porque TCP no permite el puerto 53
- Porque UDP garantiza el orden
= DNS también usa TCP 53 para transferencias de zona y respuestas grandes.

? Nmap muestra `open|filtered` en un puerto UDP. ¿Por qué no es más preciso?
- Porque UDP siempre responde igual
+ Porque un puerto UDP abierto puede no contestar, igual que uno filtrado
- Porque el puerto está cerrado
- Porque falta el saludo de tres vías
= Sin respuesta no se distingue entre abierto y filtrado. Uno cerrado sí contesta con ICMP *port unreachable*.
:::
