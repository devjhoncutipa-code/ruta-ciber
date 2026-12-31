---
titulo: Defensa en capas
resumen: Firewall, IDS, IPS, proxy, NAC, DLP y confianza cero, y en qué se diferencian.
---
Ningún control es suficiente por sí solo. La defensa en profundidad asume que **cada capa puede fallar** y pone otra detrás.

## Tipos de firewall

| Tipo | Decide con | Limitación |
|---|---|---|
| **Filtro de paquetes** | IP y puerto, paquete por paquete | No recuerda la conexión |
| **Con estado** (*stateful*) | Recuerda la sesión: permite la respuesta | No entiende la aplicación |
| **Nueva generación** (NGFW) | Aplicación, usuario, IPS, antivirus, inspección TLS | Exige más recursos y ajuste |
| **WAF** | Contenido HTTP | Solo protege aplicaciones web |

**Cómo evalúa las reglas**: de arriba hacia abajo y **gana la primera que coincide**. Al final siempre hay una denegación implícita. Por eso una regla amplia arriba vuelve inútiles las específicas de abajo: se llama *shadowing*.

:::entrevista ¿Qué diferencia hay entre un firewall con estado y uno sin estado?
El que tiene estado guarda una **tabla de sesiones**. Si mi equipo inició una conexión, la respuesta entra sola. El que no la tiene evalúa cada paquete por separado, así que necesito reglas de ida y de vuelta. Las ACL clásicas de un router son sin estado. FortiGate, Palo Alto o Cisco Secure Firewall son con estado y además identifican aplicaciones.
:::

## IDS e IPS

| | IDS | IPS |
|---|---|---|
| Ubicación | Fuera del camino, recibe una copia (SPAN o TAP) | **En línea**, el tráfico lo atraviesa |
| Acción | Alerta | Alerta y **bloquea** |
| Riesgo de un falso positivo | Una alerta de más | Cortar un servicio legítimo |

**Detección por firma**: precisa con lo conocido, ciega ante lo nuevo. **Por anomalía**: encuentra lo nuevo, con más falsos positivos. Hay versiones de red (NIDS) y de equipo (HIDS).

## Otras piezas

- **Proxy o SWG**: filtra la navegación por categoría y reputación, y registra URL por usuario.
- **Pasarela de correo**: antispam, análisis de enlaces y adjuntos en sandbox.
- **NAC**: decide si un equipo puede conectarse según quién es y si cumple la política.
- **DLP**: detecta y frena la salida de datos sensibles.
- **CASB**: control de las aplicaciones en la nube que usa la empresa, incluidas las no autorizadas.
- **SASE**: SD-WAN más seguridad entregada desde la nube.
- **EDR**: visibilidad y respuesta en el equipo final.
- **Honeypot**: un señuelo. Nadie legítimo debería tocarlo, así que **cualquier** acceso es una alerta buena.

## Confianza cero

El modelo clásico confía en quien está dentro. Confianza cero (NIST SP 800-207) parte de tres ideas:

1. **Verificar siempre**: identidad, equipo y contexto en cada acceso.
2. **Mínimo privilegio**: acceso a un recurso, no a la red.
3. **Asumir que ya hay una brecha**: segmentar, cifrar y registrar todo.

No es un producto que se compra, es una forma de diseñar.

## Segmentación

Separa la red para que un equipo comprometido no llegue a todo. Usuarios, servidores, bases de datos, cámaras, invitados y gestión en zonas distintas, y **solo lo necesario** entre ellas. La **microsegmentación** lo lleva hasta cada servidor.

:::practica Arma tu propia política
En el [Laboratorio de firewall](#/practica/firewall) ordenas y corriges reglas al estilo FortiGate hasta que el tráfico pasa como debe.
:::

:::quiz
? Un firewall tiene arriba «LAN a internet: permitir todo» y debajo «LAN a internet: bloquear redes sociales». ¿Qué ocurre?
- Se bloquean las redes sociales
+ Nunca se aplica el bloqueo, porque gana la primera regla
- El firewall marca un error
- Se aplican ambas
= La regla amplia hace sombra a la específica. Hay que ponerla debajo.

? ¿Qué diferencia principal hay entre IDS e IPS?
- El IDS usa firmas y el IPS no
+ El IPS está en línea y puede bloquear
- El IDS solo funciona en equipos
- No hay diferencia
= El IDS recibe una copia del tráfico y solo alerta.

? ¿Por qué un honeypot genera alertas de alta calidad?
- Porque usa inteligencia artificial
- Porque bloquea al atacante
+ Porque ningún usuario legítimo tiene motivo para usarlo
- Porque está en internet
= Casi no tiene falsos positivos: cualquier interacción es sospechosa.

? ¿Qué control decide si una laptop puede conectarse a la red según su estado?
- DLP
+ NAC
- WAF
- CASB
= NAC valida identidad y cumplimiento, normalmente con 802.1X.
:::
