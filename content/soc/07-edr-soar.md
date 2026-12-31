---
titulo: EDR, XDR, SOAR y compañía
resumen: Qué significa cada sigla, en qué se diferencian y qué harás con ellas.
---
El mercado inventa siglas más rápido de lo que se aprenden. Con esta tabla no te pierdes.

## El mapa

| Sigla | Qué mira o hace | Productos que puedes encontrar |
|---|---|---|
| **AV** | Archivos conocidos, por firma | Los clásicos |
| **EDR** | Comportamiento en equipos, con respuesta remota | CrowdStrike Falcon, Defender for Endpoint, SentinelOne, FortiEDR |
| **NDR** | Tráfico de red interno | Darktrace, Vectra, FortiNDR |
| **XDR** | Une equipo, correo, identidad, nube y red | Defender XDR, Cortex XDR |
| **SIEM** | Registros de todo, con correlación | Splunk, Sentinel, QRadar, Elastic, Wazuh, FortiSIEM |
| **SOAR** | Automatiza procedimientos | Cortex XSOAR, Splunk SOAR, FortiSOAR, Shuffle |
| **UEBA** | Comportamiento anómalo de usuarios y equipos | Suele venir dentro del SIEM |
| **MDR** | No es un producto: es un **servicio** gestionado | Varios proveedores |

## Antivirus y EDR no son lo mismo

| | Antivirus | EDR |
|---|---|---|
| Detecta por | Firmas y heurística | **Comportamiento** y contexto |
| Malware sin archivos | Difícil | Sí |
| Historia de lo ocurrido | No | Árbol de procesos completo |
| Respuesta | Borrar el archivo | Aislar, matar procesos, consola remota |

:::entrevista ¿Qué diferencia hay entre EDR y SIEM?
El EDR ve **muy a fondo un equipo**: procesos, memoria, archivos, conexiones, y además puede actuar. El SIEM ve **toda la empresa** con menos detalle y relaciona fuentes distintas. Se complementan: el SIEM me avisa de un acceso extraño por VPN y el EDR me dice qué hizo esa persona después en el equipo.
:::

## Acciones de respuesta en un EDR

- **Aislar el equipo**: corta la red, pero mantiene el canal con la consola.
- **Terminar un proceso** y poner el archivo en **cuarentena**.
- **Bloquear un hash** en toda la empresa.
- **Reunir evidencia** o abrir una consola remota.
- **Buscar** un indicador en todos los equipos.

:::ojo Aislar tiene consecuencias
Aislar la laptop de una persona es casi siempre razonable. Aislar el servidor de facturación detiene el negocio. Sigue el procedimiento: suele haber una lista de activos que **requieren autorización**.
:::

## Qué automatiza un SOAR

Un *playbook* de phishing automatizado podría:

1. Leer el correo reportado y extraer enlaces, adjuntos y remitente.
2. Consultar la reputación de cada uno.
3. Buscar quién más lo recibió.
4. Preparar el ticket con todo eso ya reunido.
5. **Pedir aprobación** a una persona para retirarlo de los buzones.

Lo que tomaba veinte minutos de copiar y pegar queda listo para decidir. La automatización se encarga de lo repetitivo, y **la decisión con impacto la toma una persona**.

## IA en el SOC

Muchas plataformas ya resumen alertas o sugieren consultas. Úsalas como a un compañero nuevo: ayudan a ir más rápido, pero **verificas** lo que dicen contra la evidencia. Y no pegues datos de clientes en servicios que tu empresa no haya aprobado.

:::quiz
? ¿Qué herramienta muestra el árbol de procesos de un equipo y permite aislarlo?
- SIEM
+ EDR
- WAF
- DLP
= Es la función central de un EDR.

? ¿Qué es MDR?
- Un tipo de malware
- Un producto de cifrado
+ Un servicio de detección y respuesta gestionado por un proveedor
- Un sinónimo de SIEM
= La sigla describe un servicio con personas, no solo una herramienta.

? ¿Cuál es el objetivo de un SOAR?
- Guardar registros por más tiempo
+ Orquestar y automatizar pasos repetitivos de la respuesta
- Reemplazar a los analistas
- Analizar tráfico cifrado
= Reduce el tiempo de respuesta y deja las decisiones importantes a las personas.

? Un malware sin archivos se ejecuta en memoria con PowerShell. ¿Quién tiene más opciones de detectarlo?
- Un antivirus por firmas
+ Un EDR
- Un filtro de paquetes
- El NTP
= No hay archivo que comparar con una firma, pero sí comportamiento que observar.
:::
