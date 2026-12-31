---
titulo: Qué es un SOC
resumen: Personas, procesos y tecnología. Qué hace cada nivel y cómo es un turno de verdad.
---
Un **centro de operaciones de seguridad** es el equipo que vigila, investiga y responde a incidentes, normalmente las 24 horas. Se apoya en tres cosas: **personas, procesos y tecnología**. Si falta una, las otras dos no alcanzan.

## Niveles

| Nivel | Se dedica a | Ejemplo de tarea |
|---|---|---|
| **L1 · Triaje** | Revisar alertas, descartar falsos positivos, documentar y escalar | «Este inicio de sesión no cuadra. Lo escalo con evidencia» |
| **L2 · Investigación** | Analizar a fondo, definir alcance, contener | «Afecta a 3 equipos. Los aíslo» |
| **L3 · Experto** | Cacería de amenazas, forense, malware, crear detecciones | «Busco si esta técnica ocurrió antes sin que lo viéramos» |
| **Líder o gerente** | Turnos, métricas, comunicación con el negocio | «Cumplimos el SLA en 96 % de los casos» |

Alrededor suelen estar **ingeniería de detección**, que escribe reglas, **inteligencia de amenazas** y **respuesta a incidentes** (CSIRT). En equipos pequeños una persona cumple varios papeles.

## Interno, MSSP o híbrido

- **Interno**: conoce bien el negocio. Es caro mantenerlo 24/7.
- **MSSP o CyberSOC**: una empresa que vigila a **muchos clientes**. Es donde más se contrata nivel 1. Aprendes rápido porque ves entornos distintos.
- **Híbrido**: el proveedor cubre el nivel 1 o la noche, y la empresa investiga.

## Un turno de nivel 1

1. **Recibir el turno**: incidentes abiertos, clientes delicados, trabajos programados.
2. **Revisar la salud de las fuentes**: si un firewall dejó de enviar registros, estás ciego y no lo sabes.
3. **Atender la cola** por prioridad, no por orden de llegada.
4. **Investigar, decidir y documentar** cada alerta.
5. **Escalar** lo que supera tu nivel o tu tiempo.
6. **Entregar el turno** por escrito.

:::entrevista ¿Qué hace un analista SOC de nivel 1?
Es la **primera línea**. Monitorea las alertas del SIEM y del EDR, las prioriza, reúne contexto y decide si es un falso positivo o algo real. Si es real, lo documenta y lo escala al nivel 2 con la evidencia y las acciones ya tomadas, dentro del SLA.

También vigila que las fuentes sigan enviando registros y propone ajustes cuando una regla genera mucho ruido. Lo más importante no es saberlo todo: es ser **ordenado, constante y saber cuándo pedir ayuda**.
:::

## Turnos y desgaste

Muchos SOC trabajan en turnos rotativos o **12x36**: 12 horas de trabajo por 36 de descanso. Pregúntalo en la entrevista. El riesgo del puesto es la **fatiga de alertas**: después de cientos de falsos positivos, uno real se te puede pasar. Se combate afinando reglas y automatizando lo repetitivo.

:::ojo Lo que no se espera de ti
Nadie espera que un nivel 1 desarme malware ni que apague servidores por su cuenta. Sí esperan que **no cierres algo que no entendiste**. Ante la duda razonable, escala.
:::

:::quiz
? ¿Cuál es la responsabilidad principal de un analista L1?
- Desarrollar exploits
+ Clasificar alertas, documentar y escalar
- Definir el presupuesto del SOC
- Hacer ingeniería inversa de malware
= La ingeniería inversa y la cacería corresponden a perfiles más avanzados.

? Notas que el firewall de un cliente no envía registros hace tres horas. ¿Qué haces?
- Nada, porque no hay alertas
- Esperar al siguiente turno
+ Reportarlo de inmediato como pérdida de visibilidad
- Cerrar las alertas de ese cliente
= Sin registros no hay detección. La ausencia de alertas puede ser el síntoma.

? ¿Qué es la fatiga de alertas?
- Una falla del SIEM
+ La pérdida de atención por exceso de alertas, sobre todo falsas
- Un ataque de denegación de servicio
- El cambio de turno
= Se reduce afinando reglas, agrupando alertas y automatizando.

? ¿Qué es un MSSP?
- Un tipo de SIEM
+ Un proveedor que gestiona la seguridad de varios clientes
- Un protocolo de cifrado
- Una certificación
= *Managed Security Service Provider*. Es una de las puertas de entrada más comunes al rubro.
:::
