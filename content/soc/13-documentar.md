---
titulo: Tickets, turnos y métricas
resumen: Escribir un ticket que otro entienda a las tres de la mañana, y los números que mide un SOC.
---
Una investigación excelente que nadie entiende vale poco. En muchas entrevistas te pedirán **redactar un ticket**, porque muestra cómo piensas.

## Estructura de un buen ticket

1. **Título** con lo esencial: *Acceso por VPN con credenciales robadas – mrojas – SRV-RDP01*
2. **Resumen** en dos o tres líneas, sin jerga.
3. **Detalle**: qué, quién, cuándo (con zona horaria), dónde.
4. **Evidencia**: registros, consultas usadas, capturas.
5. **Análisis**: por qué concluyes eso y qué descartaste.
6. **Clasificación**: severidad, prioridad, técnica de ATT&CK.
7. **Acciones realizadas**, con hora.
8. **Recomendaciones** y siguiente responsable.

## Comparación

**Así no:**

> Alerta de fuerza bruta. Parece sospechoso. Se escala.

**Así sí:**

> **Resumen:** la cuenta `mrojas` inició sesión por RDP en SRV-RDP01 a las 02:37 (UTC−5) desde 203.0.113.45, tras 312 intentos fallidos contra 24 cuentas desde esa misma IP.
>
> **Análisis:** patrón de *password spraying* con éxito (T1110.003, T1078). Es el primer acceso de esa IP y la persona no trabaja en ese horario. A las 02:41 se ejecutó PowerShell codificado. Descarté mantenimiento: no hay cambios programados.
>
> **Acciones:** 02:58 equipo aislado desde el EDR. 03:01 cuenta deshabilitada.
>
> **Recomendación:** revisar movimiento lateral desde SRV-RDP01, cerrar el 3389 publicado y rotar las claves usadas en ese servidor. Escalado a nivel 2.

:::entrevista ¿Cómo le explicarías un incidente a un gerente?
Con **impacto, estado y decisión**, sin tecnicismos: «Alguien usó la contraseña robada de un colaborador para entrar a un servidor. Lo detectamos y lo desconectamos en 20 minutos. No hay indicios de que haya accedido a datos de clientes, lo confirmaremos hoy. Necesitamos su aprobación para cerrar el acceso remoto directo». El detalle técnico va en el ticket.
:::

## Entrega de turno

- Incidentes abiertos y **qué falta** en cada uno.
- Lo que hay que vigilar especialmente.
- Fuentes caídas o herramientas con problemas.
- Mantenimientos programados.
- Compromisos con clientes y su hora.

Por escrito siempre, y de viva voz cuando sea delicado.

## Métricas

| Sigla | Mide |
|---|---|
| **MTTD** | Tiempo medio en **detectar** |
| **MTTA** | Tiempo medio en **atender** la alerta |
| **MTTR** | Tiempo medio en **responder** o resolver. Aclara cuál usan |
| **Dwell time** | Cuánto estuvo el atacante sin ser visto |
| **Tasa de falsos positivos** | Calidad de las reglas |
| **Cumplimiento de SLA** | Casos atendidos en el plazo acordado |

:::ojo Una métrica puede engañar
Si solo se mide la velocidad, la gente cierra sin investigar. Cuando te pregunten por métricas, menciona también la **calidad**: casos reabiertos, escalamientos correctos, cobertura de detección.
:::

**SLA** es el compromiso con el cliente. **SLO** es la meta interna. Por ejemplo: atender una alerta crítica en 15 minutos.

:::quiz
? ¿Qué debe llevar siempre una hora en un ticket?
- La marca del equipo
+ La zona horaria
- El nombre del analista
- Los segundos
= Con sistemas en UTC y personas en UTC−5, una hora sin zona crea confusión en la línea de tiempo.

? ¿Qué mide el MTTD?
+ El tiempo medio en detectar un incidente
- El tiempo medio en restaurar copias
- El número de tickets
- El tiempo de descanso
= Detectar antes reduce el daño. Se complementa con MTTA y MTTR.

? Le explicas un incidente a la gerencia. ¿Qué priorizas?
- La lista de Event ID
- La consulta SPL utilizada
+ El impacto, el estado actual y la decisión que necesitas
- El nombre del malware
= El detalle técnico va en el ticket, no en la conversación con la dirección.

? ¿Qué riesgo tiene medir solo el tiempo de cierre?
- Ninguno
- Que suba el costo del SIEM
+ Que se cierren alertas sin investigarlas bien
- Que haya menos alertas
= Las métricas de velocidad deben ir acompañadas de métricas de calidad.
:::
