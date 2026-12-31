---
titulo: Modelo OSI
resumen: Las siete capas, qué hace cada una, cómo la atacan y cómo se defiende.
---
El modelo OSI (ISO, 1984) divide la comunicación en siete capas. Ninguna red lo implementa tal cual, pero es el **idioma común** para decir dónde está un problema. Cuando alguien comenta «eso es capa 8», se refiere al usuario.

## Las siete capas

Toca cada capa para ver su función, protocolos, ataques y defensas.

@@widget osi

## Cómo memorizarlo

De la 1 a la 7: **F**ísica, **E**nlace, **R**ed, **T**ransporte, **S**esión, **P**resentación, **A**plicación.

> **F**ui **E**n **R**uta **T**ras **S**u **P**erro **A**marillo

En inglés, de la 7 a la 1: *All People Seem To Need Data Processing*.

## El nombre de los datos en cada capa

| Capa | PDU | Dirección que usa |
|---|---|---|
| 7, 6 y 5 | Datos | Nombre, URL, sesión |
| 4 Transporte | **Segmento** (TCP) o **datagrama** (UDP) | Puerto |
| 3 Red | **Paquete** | IP |
| 2 Enlace | **Trama** | MAC |
| 1 Física | **Bits** | Ninguna |

:::entrevista Explícame el modelo OSI
Es un modelo de referencia de siete capas que separa las funciones de una comunicación. Las tres de arriba, aplicación, presentación y sesión, tratan los datos del programa. Transporte entrega entre procesos usando puertos, con TCP o UDP. Red elige el camino con direcciones IP. Enlace entrega dentro del segmento con direcciones MAC. Física convierte todo en señal.

Lo uso para **aislar fallas y ubicar controles**: si hay ping pero no abre la web, descarto las capas 1 a 3 y miro puerto, firewall y servicio. Y un ataque de ARP spoofing lo ubico en capa 2, donde lo frena la inspección dinámica de ARP.
:::

## Dónde encajan los casos dudosos

- **ARP**: resuelve IP a MAC, así que trabaja entre la 2 y la 3. Lo habitual es clasificarlo en **capa 2**.
- **TLS**: cifra por encima de TCP y por debajo de HTTP. Suele ubicarse en **capa 6**, a veces en la 5. En TCP/IP es parte de aplicación.
- **ICMP**: viaja dentro de IP, pero es de **capa 3**, no de transporte: no tiene puertos.
- **MPLS**: se le llama «capa 2.5», entre enlace y red.

:::ojo Qué responder si insisten con una capa exacta
Da la respuesta habitual y aclara el matiz en una frase: «ARP se clasifica en capa 2, aunque sirve a la capa 3». Muestra que entiendes el modelo en lugar de recitarlo.
:::

## Diagnóstico de abajo hacia arriba

1. **Física**: ¿hay enlace? Cable, luces, interfaz activa.
2. **Enlace**: ¿la VLAN es la correcta? ¿Aparece la MAC en el switch?
3. **Red**: ¿tiene IP, máscara y puerta de enlace? ¿Responde el ping?
4. **Transporte**: ¿el puerto está abierto o lo filtra un firewall?
5. **Aplicación**: ¿resuelve el DNS? ¿El servicio contesta? ¿El certificado es válido?

:::practica Pon a prueba las capas
En [Sprint contra el reloj](#/practica/sprint) hay una ronda para ubicar situaciones reales en su capa.
:::

:::quiz
? Un switch usa su tabla de direcciones para decidir por qué puerto envía una trama. ¿En qué capa trabaja?
- Física
+ Enlace de datos
- Red
- Transporte
= La tabla CAM relaciona direcciones MAC con puertos físicos, que es función de la capa 2.

? El ping a `10.1.1.20` responde, pero la web en ese servidor no abre. ¿Dónde buscas primero?
- En la capa física
- En la capa de enlace
+ De transporte hacia arriba: puerto, firewall y servicio
- En la tabla de rutas
= El ping demuestra que las capas 1 a 3 funcionan. Queda revisar si el puerto 80 o 443 está abierto y si el servicio corre.

? ¿Cuál es la PDU de la capa de red?
- Trama
- Segmento
+ Paquete
- Bit
= Segmento en transporte, paquete en red, trama en enlace y bits en física.

? ¿En qué capa del modelo OSI se ubican el cifrado, la compresión y el formato de los datos?
- Sesión
+ Presentación
- Transporte
- Red
= La capa 6 traduce, cifra y comprime. Por eso TLS suele mapearse ahí.

? ¿Por qué ICMP no tiene número de puerto?
- Porque siempre va cifrado
- Porque es un protocolo de capa 2
+ Porque funciona en capa 3 y los puertos son de capa 4
- Porque usa el puerto 0
= ICMP va directamente dentro de IP con número de protocolo 1. Usa tipos y códigos, no puertos.
:::
