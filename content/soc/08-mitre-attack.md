---
titulo: MITRE ATT&CK y otros modelos
resumen: El lenguaje común para describir a un atacante, con el cambio de 2026 que muchos aún no conocen.
---
**MITRE ATT&CK** es una base de conocimiento pública sobre cómo actúan los atacantes, construida con casos reales. Aparece en casi todas las ofertas de empleo de un SOC.

## Cómo se organiza

- **Táctica**: el **porqué**. El objetivo del momento, como *obtener credenciales*.
- **Técnica**: el **cómo**. Por ejemplo, T1110 fuerza bruta.
- **Subtécnica**: la variante. T1110.003 password spraying.
- **Procedimiento**: cómo lo hizo **un grupo concreto** en un caso real.

A todo eso junto se le llama **TTP**.

## Las 15 tácticas de Enterprise

@@widget tacticas

:::dato El cambio de 2026
Desde la versión 19, de abril de 2026, la táctica *Defense Evasion* **ya no existe**. Se dividió en **Stealth** (TA0005), que es ocultarse, y **Defense Impairment** (TA0112), que es romper las defensas. Por eso ahora son 15 y no 14. También cambiaron técnicas: `T1562` pasó a **T1685** y borrar el registro de eventos, antes `T1070.001`, es **T1685.005**. Muchos cursos y herramientas todavía muestran lo anterior.
:::

:::entrevista ¿Qué es MITRE ATT&CK y cómo lo usarías?
Es una matriz de tácticas y técnicas de atacantes reales. La uso para tres cosas. Para **clasificar** una alerta y entender en qué etapa está el ataque. Para **anticipar**: si veo volcado de credenciales, busco movimiento lateral. Y para **medir cobertura**: qué técnicas detectamos y cuáles no.

Si puedo, agrego el detalle actual: desde la versión 19, *Defense Evasion* se dividió en *Stealth* y *Defense Impairment*.
:::

## Ejemplos para mapear

| Lo que ves | Técnica |
|---|---|
| Correo con adjunto malicioso | T1566.001 |
| `powershell -enc …` | T1059.001 |
| Tarea programada nueva | T1053.005 |
| Lectura de la memoria de LSASS | T1003.001 |
| Muchos 4769 hacia servicios distintos | T1558.003 |
| Conexión por escritorio remoto entre servidores | T1021.001 |
| Subida a almacenamiento en la nube | T1567.002 |
| Archivos cifrados | T1486 |

## Cyber Kill Chain

El modelo de Lockheed Martin describe un ataque en siete pasos: **reconocimiento, preparación, entrega, explotación, instalación, comando y control, y acciones sobre el objetivo**.

La idea útil: cortar **cualquier** eslabón detiene el ataque, y cuanto antes, mejor. ATT&CK es más detallado y no obliga a un orden.

## Pirámide del dolor

Ordena los indicadores según **cuánto le cuesta al atacante** cambiarlos.

@@widget piramide

:::entrevista ¿Por qué bloquear una IP no es suficiente?
Porque está abajo en la pirámide del dolor: el atacante la cambia en minutos. Bloquearla sirve como medida inmediata, pero la detección duradera apunta al **comportamiento**, a sus herramientas y TTP. Si detecto que Office lanza PowerShell codificado, no importa desde qué IP lo haga.
:::

## Modelo Diamante

Todo incidente tiene cuatro vértices: **adversario, infraestructura, capacidad y víctima**. Sirve para pivotar: con el malware llego al servidor de control, y con ese servidor, a otras víctimas.

:::quiz
? ¿Qué es una táctica en ATT&CK?
- La herramienta usada
+ El objetivo del atacante en ese momento
- El nombre del grupo
- El CVE explotado
= La táctica es el porqué y la técnica es el cómo.

? En la versión actual de ATT&CK, ¿qué pasó con *Defense Evasion*?
- Sigue igual
- Se eliminó sin reemplazo
+ Se dividió en *Stealth* y *Defense Impairment*
- Se unió a *Persistence*
= Ocurrió en la versión 19, en abril de 2026. Enterprise pasó de 14 a 15 tácticas.

? Según la pirámide del dolor, ¿qué le cuesta más cambiar a un atacante?
- El hash de su archivo
- La dirección IP
- El dominio
+ Sus tácticas, técnicas y procedimientos
= Cambiar su forma de trabajar exige aprender y rehacer todo.

? Ves que `soporte_ti` fue agregado a Administradores tras un acceso sospechoso. ¿Qué táctica encaja mejor?
- Reconnaissance
+ Persistence, con T1098 o T1136
- Exfiltration
- Impact
= Crear o modificar cuentas asegura que podrá volver. T1098 también cuenta como escalada de privilegios.

? ¿Cuál es el primer paso de la Cyber Kill Chain?
+ Reconocimiento
- Entrega
- Explotación
- Instalación
= Después siguen preparación, entrega, explotación, instalación, comando y control, y acciones.
:::
