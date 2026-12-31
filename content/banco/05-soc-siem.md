---
titulo: SOC y SIEM
---
## ¿Qué es un SOC y cómo se organiza?
@ nivel: basico | leccion: soc/que-es-un-soc

Es el equipo que **vigila, detecta y responde** a incidentes, normalmente 24/7. El **nivel 1** hace triaje: valida, clasifica y escala. El **nivel 2** investiga a fondo y contiene. El **nivel 3** caza amenazas y resuelve lo complejo. Alrededor hay ingeniería de detección, inteligencia y gestión. Lo que lo sostiene no son solo herramientas, sino **personas y procedimientos**.

- [ ] Vigilar, detectar y responder
- [ ] Funciones de los niveles 1, 2 y 3
- [ ] Personas, procesos y tecnología

## ¿Qué hace un analista de nivel 1 en su día?
@ nivel: basico | leccion: soc/que-es-un-soc

Recibe el turno y lee los pendientes. Atiende la cola por **prioridad**, valida cada alerta con contexto del SIEM y el EDR, decide si es real, documenta y cierra o **escala**. También vigila que las fuentes sigan enviando registros y propone ajustes a las reglas ruidosas. Al final entrega el turno por escrito.

- [ ] Entrega de turno
- [ ] Triaje por prioridad
- [ ] Documentar y escalar
- [ ] Proponer mejoras a reglas

## ¿Qué es un SIEM y cómo funciona?
@ nivel: basico | leccion: soc/siem

Centraliza registros de firewalls, servidores, equipos y nube, los **normaliza** a un formato común, los **correlaciona** con reglas y genera alertas. Sirve para detectar, investigar y cumplir normas. Su valor está en la correlación: un inicio fallido no dice nada; trescientos fallos, un acceso correcto y una cuenta nueva de administrador cuentan un ataque.

- [ ] Recolecta, normaliza, correlaciona, alerta
- [ ] Detectar, investigar y cumplir
- [ ] Un ejemplo de correlación

## Te llega una alerta. ¿Cómo la analizas?
@ nivel: basico | leccion: soc/triaje

Sigo cinco preguntas. **Qué la disparó**: leo la regla. **Quién y qué**: usuario, equipo y criticidad. **¿Es normal?**: comparo con su historial. **Qué pasó antes y después**: amplío la ventana de tiempo. **¿Tuvo éxito?** Con eso decido: cierro con justificación, contengo si estoy autorizado, o escalo con la evidencia. Todo queda en el ticket.

- [ ] Lee la regla y el contexto
- [ ] Compara con lo normal
- [ ] Determina si tuvo éxito
- [ ] Decide y documenta

## ¿Qué es un falso positivo y cómo lo tratas?
@ nivel: basico | leccion: soc/triaje

Es una alerta que saltó **sin que hubiera actividad maliciosa**. Antes de cerrarla busco al menos una evidencia que me contradiga. Después documento por qué lo es y, si se repite, propongo un ajuste **acotado**: excluir esa cuenta **y** ese equipo **y** ese proceso, no toda la regla. Una excepción amplia es un hueco para un atacante.

- [ ] Definición correcta
- [ ] Verifica antes de cerrar
- [ ] Ajuste acotado, no apagar la regla

## ¿Qué es peor, un falso positivo o un falso negativo?
@ nivel: basico | leccion: soc/triaje

El **falso negativo**: hay un ataque y nadie lo sabe. Pero están conectados: demasiados falsos positivos **cansan al equipo** y terminan escondiendo un caso real. Por eso afinar reglas es también seguridad, no solo comodidad.

- [ ] El falso negativo es peor
- [ ] El ruido provoca que se pase por alto lo real

## ¿Qué diferencia hay entre evento, alerta e incidente?
@ nivel: basico | leccion: soc/respuesta-incidentes

Un **evento** es algo que ocurrió, como un inicio de sesión. Una **alerta** es un evento que coincide con una regla, como un inicio desde otro país. Un **incidente** es cuando se confirma que la seguridad está comprometida o amenazada, por ejemplo que robaron esa cuenta. Millones de eventos, cientos de alertas, pocos incidentes.

- [ ] Las tres definiciones
- [ ] Un ejemplo que las conecte

## ¿Cuáles son las fases de respuesta a incidentes?
@ nivel: basico | leccion: soc/respuesta-incidentes

Con el modelo de SANS: **preparación, identificación, contención, erradicación, recuperación y lecciones aprendidas**. Ante un malware: confirmo, aíslo el equipo, elimino la causa y la persistencia, restauro y vigilo, y reviso qué mejorar. NIST publicó en 2025 la **revisión 3** de la SP 800-61, que alinea la respuesta con el CSF 2.0 en lugar del ciclo de cuatro fases.

- [ ] Las seis fases en orden
- [ ] Un ejemplo aplicado
- [ ] Conoce la actualización de NIST

## ¿Qué es MITRE ATT&CK y cómo lo usas?
@ nivel: basico | leccion: soc/mitre-attack

Es una base de conocimiento de **tácticas** (el objetivo, como persistencia), **técnicas** (cómo se logra) y procedimientos observados en ataques reales. La uso para tres cosas: **clasificar** una alerta con un lenguaje común, **anticipar** el siguiente paso del atacante y **medir cobertura**: qué técnicas detectamos y cuáles no.

- [ ] Tácticas son el porqué, técnicas el cómo
- [ ] Basado en observaciones reales
- [ ] Un uso concreto en el SOC

## ¿Qué son los IoC y los IoA?
@ nivel: medio | leccion: soc/inteligencia-osint

Un **IoC** es un rastro de algo que ya ocurrió: hash, IP, dominio. Un **IoA** describe un **comportamiento** en curso, como Word lanzando PowerShell. Los IoC son fáciles de buscar pero duran poco: el atacante cambia de IP en minutos. La **pirámide del dolor** lo resume: cuanto más cerca del comportamiento detectas, más le cuesta evadirte.

- [ ] IoC es evidencia, IoA es comportamiento
- [ ] Ejemplos de cada uno
- [ ] Pirámide del dolor

## Escribe una consulta para detectar fuerza bruta con éxito
@ nivel: medio | leccion: soc/spl

En SPL, cuento fallos y aciertos por IP y me quedo con quien tuvo muchos fallos **y** al menos un acierto:

```spl
index=windows EventCode IN (4624, 4625)
| stats count(eval(EventCode=4625)) as fallos, count(eval(EventCode=4624)) as exitos by src_ip
| where fallos > 20 AND exitos > 0
```

El umbral lo ajusto según lo normal en ese entorno, y excluyo orígenes conocidos como el escáner.

- [ ] Agrupa por origen
- [ ] Exige fallos y éxito a la vez
- [ ] Comenta el umbral o los falsos positivos

## ¿Cómo mejorarías una regla que genera demasiado ruido?
@ nivel: medio | leccion: soc/reglas

Primero **mido**: cuántas veces saltó, cuántas fueron reales y qué tienen en común las falsas. Después ajusto con precisión: subo el umbral, agrego una condición, correlaciono con otro evento o excluyo una combinación específica de cuenta, equipo y proceso. **Pruebo** con datos pasados que todavía detecte los casos reales, y dejo escrito el motivo y la fecha de revisión.

- [ ] Analiza los datos antes de cambiar
- [ ] Exclusión específica
- [ ] Prueba que siga detectando
- [ ] Documenta el cambio

## ¿Qué diferencia hay entre EDR, XDR, SIEM y SOAR?
@ nivel: medio | leccion: soc/edr-soar

**EDR** ve a fondo el equipo final y puede aislarlo. **XDR** amplía eso a correo, identidad, red y nube, casi siempre de un mismo fabricante. **SIEM** reúne registros de **cualquier** fuente para correlacionar y conservar. **SOAR** automatiza la respuesta con flujos. Se complementan: el SIEM avisa, el EDR da el detalle y el SOAR ejecuta lo repetitivo.

- [ ] Alcance de cada uno
- [ ] El SIEM acepta cualquier fuente
- [ ] El SOAR automatiza

## ¿Cuándo escalas un caso?
@ nivel: basico | leccion: soc/triaje

Cuando hay indicios de que el ataque **tuvo éxito**, cuando afecta a un activo crítico o a una cuenta privilegiada, cuando se necesita una acción que no estoy autorizado a ejecutar, o cuando se acaba mi tiempo y sigo con dudas. Entrego qué pasó, a quién, desde cuándo, evidencia, qué descarté, qué hice y qué recomiendo. Prefiero escalar de más con buen contexto que tarde.

- [ ] Éxito, criticidad, falta de permiso o tiempo
- [ ] Qué información entrega
- [ ] No esperar a tenerlo todo

## Tienes tres alertas a la vez. ¿Cuál atiendes primero?
@ nivel: medio | leccion: soc/triaje

Priorizo por **impacto y avance del ataque**, no por orden de llegada. Miro la criticidad del activo, si hay indicios de éxito y si se está extendiendo. Un borrado de registros en el controlador de dominio va antes que un malware bloqueado en un equipo de pruebas. Si dos son críticas, contengo rápido una, pido apoyo y lo aviso. No las trabajo en silencio.

- [ ] Criticidad del activo
- [ ] Éxito o propagación
- [ ] Pide apoyo si hace falta

## ¿Qué métricas usa un SOC?
@ nivel: medio | leccion: soc/documentar

**MTTD**, tiempo medio en detectar; **MTTA**, en atender; **MTTR**, en responder o resolver; tasa de **falsos positivos** y cumplimiento de **SLA**. Las leo con cuidado: si solo se mide velocidad, la gente cierra sin investigar. Por eso agrego calidad, como casos reabiertos y cobertura de técnicas.

- [ ] MTTD y MTTR correctos
- [ ] Falsos positivos o SLA
- [ ] El riesgo de medir solo velocidad

## ¿Qué registros conectarías primero a un SIEM nuevo?
@ nivel: medio | leccion: soc/siem

Primero **identidad**: controladores de dominio, Entra ID y VPN, porque casi todo ataque pasa por una cuenta. Luego **EDR o Sysmon**, **firewall y proxy**, **correo** y **DNS**. Antes de conectar defino qué quiero detectar, porque enviar todo cuesta y genera ruido. Y configuro una alerta para cuando una fuente **deje de enviar**.

- [ ] Identidad primero
- [ ] Equipo, red, correo y DNS
- [ ] Definir casos de uso
- [ ] Alerta de fuente silenciosa

## ¿Cómo haces una buena entrega de turno?
@ nivel: basico | leccion: soc/documentar

Por escrito y con lo que el siguiente necesita para seguir **sin llamarme**: incidentes abiertos y qué falta en cada uno, qué vigilar, fuentes o herramientas con problemas, mantenimientos programados y compromisos con hora. Si hay algo delicado, también lo converso de viva voz y confirmo que quedó claro.

- [ ] Por escrito
- [ ] Pendientes y siguiente paso
- [ ] Problemas de fuentes y mantenimientos
