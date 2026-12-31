---
titulo: Respuesta a incidentes
resumen: Las fases, cómo contener sin destruir evidencia y qué cambió en la guía de NIST.
---
Cuando una alerta se confirma, deja de ser un análisis y pasa a ser un **incidente**. Aquí lo que más daño hace es improvisar.

## Evento, alerta, incidente

- **Evento**: algo ocurrió. *Un inicio de sesión.*
- **Alerta**: algo coincide con una regla. *Un inicio de sesión desde otro país.*
- **Incidente**: compromete o amenaza la seguridad. *La cuenta fue robada.*

## Las fases

| SANS (PICERL) | NIST 800-61 rev. 2 | Qué se hace |
|---|---|---|
| **P**reparación | Preparación | Planes, contactos, herramientas, simulacros |
| **I**dentificación | Detección y análisis | Confirmar, medir alcance, clasificar |
| **C**ontención | Contención, erradicación y recuperación | Evitar que se extienda |
| **E**rradicación | ↑ | Sacar al atacante y cerrar la puerta |
| **R**ecuperación | ↑ | Volver a operar y vigilar de cerca |
| **L**ecciones | Actividad posterior | Qué falló y qué se mejora |

:::dato NIST actualizó su guía
En abril de 2025 salió la **revisión 3** de la SP 800-61, que reemplaza a la 2. Deja el ciclo de cuatro fases y organiza la respuesta según el **CSF 2.0**: Detectar, Responder y Recuperar, con Gobernar, Identificar y Proteger como preparación. En las entrevistas todavía preguntan por el modelo clásico. Responde con ese y menciona el cambio.
:::

:::entrevista ¿Cuáles son las fases de respuesta a incidentes?
Uso el modelo de SANS: **preparación, identificación, contención, erradicación, recuperación y lecciones aprendidas**. Con un ejemplo de malware: identifico y confirmo el equipo afectado, lo **contengo** aislándolo de la red, **erradico** eliminando el malware y su persistencia, **recupero** reinstalando y vigilando, y cierro con una revisión para que no se repita.

Agregaría que NIST publicó en 2025 la revisión 3 de su guía, alineada con el CSF 2.0.
:::

## Contener bien

**A corto plazo** se detiene el daño: aislar el equipo, deshabilitar la cuenta, bloquear el dominio. **A largo plazo** se permite operar de forma segura mientras se arregla: segmentar, parchar, rotar claves.

:::ojo No apagues el equipo por reflejo
Al apagarlo pierdes la **memoria**: procesos, conexiones, claves de cifrado. Lo habitual es **aislarlo de la red** y dejarlo encendido. La excepción es cuando está destruyendo datos en ese momento, por ejemplo cifrando, y no hay otra forma de pararlo.
:::

Antes de contener, piensa: ¿conozco **todo** el alcance? Si aíslas uno de cinco equipos comprometidos, el atacante se entera y se adelanta.

## Erradicar de verdad

- Eliminar malware, tareas, servicios y cuentas creadas.
- **Corregir la causa**: si entró por una VPN sin parche, volverá.
- Cambiar credenciales expuestas y revocar sesiones.
- Ante la duda, **reinstalar** desde una imagen limpia. Es más seguro que «limpiar».

## Recuperar

Restaura desde copias **verificadas** y anteriores al compromiso, por orden de importancia para el negocio, y con monitoreo reforzado. El atacante suele volver a intentarlo.

## Lecciones aprendidas

Una reunión sin culpables, pocos días después: ¿qué pasó?, ¿cómo lo detectamos?, ¿qué nos demoró?, ¿qué cambia desde hoy? Cada acción con **responsable y fecha**.

:::practica Toma las decisiones
En [Respuesta a incidentes](#/practica/incidente) diriges tres casos. Cada decisión cambia lo que ocurre después.
:::

:::quiz
? Un servidor muestra malware activo y no hay cifrado en curso. ¿Cuál es la primera contención recomendada?
- Apagarlo de inmediato
- Formatearlo
+ Aislarlo de la red y mantenerlo encendido
- Reiniciarlo en modo seguro
= Conserva la evidencia en memoria y detiene la comunicación con el atacante.

? ¿Qué fase incluye cerrar la vulnerabilidad por la que entró el atacante?
- Identificación
- Contención
+ Erradicación
- Preparación
= Si no se corrige la causa, la recuperación será temporal.

? ¿Qué hizo la revisión 3 de NIST SP 800-61?
- Agregó dos fases más
+ Reemplazó el ciclo de cuatro fases y alineó la respuesta con el CSF 2.0
- Eliminó la preparación
- Solo cambió el formato
= Se publicó en abril de 2025 y reemplaza a la revisión 2.

? ¿Qué copia de seguridad usas para recuperar tras un ransomware?
- La más reciente, siempre
- Cualquiera que esté en línea
+ Una anterior al compromiso, verificada y sin conexión al dominio afectado
- La que tenga el atacante
= La más reciente puede contener al atacante o estar cifrada.
:::
