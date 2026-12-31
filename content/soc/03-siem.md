---
titulo: Qué es un SIEM
resumen: El camino de un registro, desde que nace en un equipo hasta que se convierte en alerta.
---
Un **SIEM** reúne registros de toda la empresa, los pone en un formato común, los relaciona y avisa cuando algo coincide con un patrón sospechoso. Es la herramienta que verás el primer día.

## El camino de un registro

1. **Recolección**: agente instalado, syslog, API o reenvío de eventos de Windows.
2. **Análisis** (*parsing*): se separan los campos. De una línea de texto salen usuario, IP y acción.
3. **Normalización**: `src`, `srcip` y `SourceIP` pasan a llamarse igual, sin importar el fabricante.
4. **Enriquecimiento**: se agrega contexto como país, área, criticidad o reputación.
5. **Correlación**: las reglas relacionan eventos de fuentes distintas.
6. **Alerta**: se crea un caso para el analista.
7. **Almacenamiento**: se conserva para investigar y cumplir normas.

Cada plataforma tiene su modelo de normalización: **CIM** en Splunk, **ASIM** en Sentinel y **ECS** en Elastic.

:::entrevista ¿Qué es un SIEM y para qué sirve?
Es una plataforma que **centraliza registros** de firewalls, servidores, equipos, nube y aplicaciones, los normaliza y **correlaciona** para detectar amenazas. Sirve para tres cosas: **detectar** en tiempo casi real, **investigar** con historial y **cumplir** normas que exigen conservar registros.

El valor está en la correlación. Un inicio de sesión fallido no dice nada. Trescientos fallos en la VPN, un acceso correcto desde la misma IP y luego una cuenta nueva de administrador cuentan un ataque.
:::

## Qué fuentes conectar primero

| Prioridad | Fuente | Responde a |
|---|---|---|
| 1 | Identidad: controladores de dominio, Entra ID, VPN | ¿Quién entró? |
| 2 | EDR y Sysmon | ¿Qué ejecutó? |
| 3 | Firewall y proxy | ¿Con quién habló? |
| 4 | Correo | ¿Cómo llegó? |
| 5 | DNS | ¿A dónde quiso ir? |
| 6 | Servidores críticos, nube, aplicaciones | ¿Qué tocó? |

## Palabras que vas a oír

- **EPS**: eventos por segundo. Muchos SIEM se dimensionan o cobran así, otros por **GB al día**.
- **Retención**: cuánto se guarda. *Caliente* es rápido y caro, *frío* es lento y barato.
- **Caso de uso**: una situación que quieres detectar, con su regla y su procedimiento.
- **Fuente silenciosa**: dejó de enviar registros. Debe tener su propia alerta.
- **Lista de referencia** (*lookup* o *watchlist*): IP autorizadas, cuentas privilegiadas, indicadores.

## La hora importa más de lo que crees

Si cada equipo tiene una hora distinta, la correlación falla y la línea de tiempo miente. Todos deben sincronizarse por **NTP** y conviene guardar en **UTC**. Perú es **UTC−5** todo el año.

:::ojo Más registros no es más seguridad
Enviar todo encarece la plataforma y esconde lo importante. Primero define **qué quieres detectar** y luego conecta las fuentes que lo permiten.
:::

## SIEM frente a otras herramientas

- **Gestor de registros**: guarda y busca, pero no correlaciona amenazas.
- **EDR**: mucho detalle, solo de los equipos finales.
- **XDR**: une equipo, correo, identidad y red, casi siempre del mismo fabricante.
- **SOAR**: automatiza la respuesta. Hoy muchos SIEM lo incluyen.

:::quiz
? ¿Qué paso convierte `srcip`, `src` y `SourceIP` en un mismo campo?
- Recolección
+ Normalización
- Correlación
- Retención
= Permite que una misma regla funcione con equipos de distintos fabricantes.

? ¿Qué hace que un SIEM sea más que un repositorio de registros?
- El almacenamiento en frío
- El cifrado
+ La correlación de eventos de varias fuentes para generar alertas
- El número de usuarios
= Un gestor de registros guarda y busca. El SIEM relaciona y avisa.

? Un evento aparece a las 03:00 en UTC. ¿Qué hora era en Lima?
- 08:00 del mismo día
+ 22:00 del día anterior
- 03:00
- 23:00 del día anterior
= Perú está en UTC−5 todo el año, así que se restan cinco horas.

? ¿Qué significa EPS?
- Endpoint Protection System
+ Eventos por segundo
- Evidencia por sesión
- Escaneo de puertos seguro
= Mide el volumen que recibe el SIEM y sirve para dimensionarlo.
:::
