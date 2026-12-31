---
titulo: Suricata, Snort y Zeek
resumen: Leer una regla de IDS parte por parte y saber qué registro abre cada pregunta.
---
Suricata y Snort buscan **firmas** en el tráfico. Zeek no alerta por firma: **describe** todo lo que ve en registros ordenados. Juntos se complementan.

## Anatomía de una regla

```suricata
alert http $EXTERNAL_NET any -> $HTTP_SERVERS any (
  msg:"WEB Herramienta sqlmap detectada en User-Agent";
  flow:established,to_server;
  http.user_agent; content:"sqlmap"; nocase;
  classtype:web-application-attack;
  sid:1000001; rev:1;
)
```

| Parte | Significa |
|---|---|
| `alert` | Acción: `alert`, `drop`, `reject`, `pass` |
| `http` | Protocolo |
| `$EXTERNAL_NET any` | IP y puerto de origen |
| `->` | Sentido del tráfico |
| `$HTTP_SERVERS any` | IP y puerto de destino |
| `msg` | Lo que verá el analista |
| `flow` | Solo conexiones establecidas, hacia el servidor |
| `content` | El texto que busca |
| `sid` y `rev` | Identificador y versión de la regla |

Las reglas propias usan `sid` desde 1 000 000 para no chocar con las públicas.

:::entrevista Te llega una alerta de Suricata. ¿Cómo la validas?
Leo la **regla** para saber qué busca exactamente. Miro la **dirección**: ¿de fuera hacia dentro o de dentro hacia fuera? Luego el **contenido** que coincidió, si está disponible, y el contexto: ¿el servidor usa esa tecnología? Un ataque a Apache contra un IIS no puede funcionar.

Después busco **éxito**: qué respondió el servidor y si ese equipo hizo algo raro a continuación. Ahí Zeek y el EDR completan la historia.
:::

## Zeek: qué registro abrir

| Pregunta | Registro |
|---|---|
| ¿Quién habló con quién y cuánto? | `conn.log` |
| ¿Qué nombres se consultaron? | `dns.log` |
| ¿Qué páginas se pidieron? | `http.log` |
| ¿Qué certificados y versiones TLS? | `ssl.log`, `x509.log` |
| ¿Qué archivos pasaron y su hash? | `files.log` |
| ¿Algo que Zeek considera notable? | `notice.log` |

El campo **`uid`** enlaza la misma conexión en todos los registros.

## Estados de conexión en `conn.log`

| Estado | Qué pasó |
|---|---|
| `SF` | Normal: se abrió y se cerró bien |
| `S0` | Se intentó y **nadie respondió**. Muchos: escaneo |
| `REJ` | Rechazada |
| `S1` | Establecida y sin cierre visto |
| `RSTO` / `RSTR` | Cortada por quien inició / por quien respondió |

:::dato Security Onion
Distribución libre que reúne Suricata, Zeek, almacenamiento y panel de análisis. Es una forma directa de tener un NSM completo en laboratorio.
:::

:::ojo Dónde pones el sensor
Fuera del firewall verás todo el ruido de internet. Dentro, solo lo que logró pasar, con las IP reales. Para empezar, dentro es más útil.
:::

:::quiz
? En una regla de Suricata, ¿qué indica `flow:established,to_server`?
- Que se bloquea la conexión
+ Que solo evalúa conexiones ya establecidas, del cliente al servidor
- Que revisa solo UDP
- Que registra la respuesta
= Reduce falsos positivos y mejora el rendimiento.

? ¿Qué estado de Zeek abunda durante un escaneo de puertos filtrados?
- SF
+ S0
- S1
- RSTR
= Se vio el SYN y nunca una respuesta.

? ¿Qué campo relaciona la misma conexión entre los registros de Zeek?
- `sid`
- `msg`
+ `uid`
- `rev`
= Con él pasas de `conn.log` a `http.log` o `files.log`.

? ¿Cuál es la diferencia central entre Suricata y Zeek?
- Zeek solo funciona en Windows
+ Suricata alerta por firmas y Zeek registra en detalle la actividad de red
- Suricata no lee paquetes
- Zeek bloquea tráfico
= Uno avisa y el otro da contexto para investigar.
:::
