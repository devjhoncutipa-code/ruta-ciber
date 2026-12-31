---
titulo: Ataques de red
resumen: Reconocer escaneos, intermediarios, inundaciones y comunicaciones de control por su patrón.
---
Cada ataque de red deja un **patrón**. Aprende el patrón y sabrás qué buscar, sin importar la herramienta.

## Reconocimiento

| Actividad | Patrón |
|---|---|
| **Escaneo vertical** | Una IP prueba muchos puertos de **un** equipo |
| **Escaneo horizontal** | Una IP prueba **un** puerto en muchos equipos |
| **Barrido de ping** | ICMP a toda una subred |
| **Escaneo lento** | Un intento cada varios minutos para no disparar alertas |

Un escaneo desde internet es ruido de fondo. Un escaneo **desde dentro** merece atención inmediata, salvo que sea el escáner de vulnerabilidades autorizado.

## En medio de la conversación

- **ARP spoofing**: se hace pasar por la puerta de enlace en la LAN.
- **Envenenamiento LLMNR y NBT-NS** (T1557.001): cuando el DNS no resuelve un nombre, Windows pregunta a la red. Un atacante con **Responder** contesta «soy yo» y recibe el hash NTLMv2. Se frena desactivando LLMNR y NBT-NS y exigiendo **firma SMB**.
- **Evil twin**: punto de acceso Wi-Fi falso.
- **Sniffing**: captura pasiva. Inofensivo si todo va cifrado, letal con FTP, Telnet o HTTP.

## Denegación de servicio

| Tipo | Satura | Ejemplo | Mitigación |
|---|---|---|---|
| **Volumétrico** | El ancho de banda | Amplificación DNS o NTP | Proveedor o servicio anti-DDoS |
| **De protocolo** | Tablas de estado | SYN flood | SYN cookies, límites |
| **De aplicación** | CPU, base de datos | Muchas búsquedas pesadas por HTTP | WAF, límite de tasa, caché |

En la **amplificación**, el atacante falsifica la IP de la víctima y pide algo pequeño a un servidor que responde algo enorme.

## Comando y control

Un equipo comprometido necesita recibir órdenes. Eso deja huella:

- ***Beaconing***: conexiones a intervalos regulares, por ejemplo cada 60 segundos con pequeñas variaciones (*jitter*).
- Mucho tiempo conectado y **pocos bytes**.
- Destino nuevo, sin categoría o contactado por **un solo equipo**.
- Un proceso que no es navegador hablando por el 443.

:::entrevista ¿Cómo identificas beaconing en los registros del firewall?
Busco **regularidad**. Agrupo por origen y destino, calculo el tiempo entre conexiones y me fijo en los pares con intervalos muy parecidos y tamaños casi iguales durante horas, también de madrugada. Luego contrasto: ¿cuántos equipos hablan con ese destino?, ¿qué reputación y antigüedad tiene el dominio?, ¿qué proceso lo genera según el EDR?

Tengo en cuenta que hay beaconing legítimo, como telemetría, antivirus o actualizaciones. Lo sospechoso es la combinación de regularidad, destino raro y proceso inesperado.
:::

## Exfiltración

- Un equipo que **sube** mucho más de lo que baja.
- Horario inusual, destino de almacenamiento en la nube que la empresa no usa.
- DNS con consultas largas, ICMP con datos dentro.
- Archivos comprimidos con clave justo antes de la subida.

:::practica Búscalo en paquetes
En [Análisis de paquetes](#/practica/paquetes) hay una captura con beaconing y otra con túnel DNS.
:::

:::quiz
? Un equipo interno se conecta al puerto 445 de 200 equipos en dos minutos. ¿Qué describe mejor esto?
- Escaneo vertical
+ Escaneo horizontal
- Amplificación
- Beaconing
= Un puerto en muchos equipos. En el 445 además puede ser la propagación de un gusano.

? ¿Qué rasgo es más típico del beaconing?
- Mucho volumen en poco tiempo
+ Conexiones regulares y pequeñas hacia el mismo destino
- Errores 404 seguidos
- Respuestas ARP duplicadas
= El implante consulta cada cierto tiempo si hay órdenes.

? ¿Cómo se frena el ataque de Responder?
- Con un WAF
+ Desactivando LLMNR y NBT-NS y exigiendo firma SMB
- Con DNSSEC
- Cambiando el puerto de SMB
= Sin LLMNR ni NBT-NS no hay pregunta que envenenar, y la firma SMB impide retransmitir la autenticación.

? ¿Por qué la amplificación usa UDP?
- Porque cifra
+ Porque permite falsificar la IP de origen sin completar un saludo
- Porque es más lento
- Porque TCP no tiene puertos
= Con TCP, la respuesta SYN-ACK iría a la víctima y la conexión nunca se completaría.
:::
