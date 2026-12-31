---
titulo: Tríada CIA y riesgo
resumen: El vocabulario base que evalúan en los primeros cinco minutos.
---
Toda decisión de seguridad protege alguna de tres propiedades. En inglés forman la sigla **CIA**.

## La tríada

| Propiedad | Significa | La rompe | La protege |
|---|---|---|---|
| **Confidencialidad** | Solo accede quien debe | Fuga de datos, espionaje | Cifrado, permisos, MFA |
| **Integridad** | El dato no se alteró | Manipulación, malware | Hash, firmas, control de cambios |
| **Disponibilidad** | Está cuando se necesita | DDoS, ransomware, fallas | Copias, redundancia, anti-DDoS |

Se suman **autenticidad** (es quien dice ser) y **no repudio** (no puede negar que lo hizo; lo da la firma digital).

:::entrevista ¿Qué parte de la tríada afecta un ransomware?
La primera respuesta es **disponibilidad**, porque los archivos quedan cifrados. También afecta la **integridad**, porque los modifica. Y hoy casi siempre la **confidencialidad**, porque antes de cifrar roban los datos para extorsionar con publicarlos. Se le llama **doble extorsión**.
:::

## Cuatro palabras que se confunden

- **Vulnerabilidad**: una debilidad. *El servidor tiene un parche pendiente.*
- **Amenaza**: lo que podría aprovecharla. *Un grupo de ransomware.*
- **Exploit**: la forma concreta de aprovecharla. *El código que ataca esa falla.*
- **Riesgo**: la probabilidad de que ocurra por el impacto que tendría.

> **Riesgo = probabilidad × impacto**

Una vulnerabilidad crítica en un equipo apagado y aislado es poco riesgo. Una media en el servidor de pagos expuesto a internet puede ser mucho.

## Qué se hace con un riesgo

- **Mitigar**: reducirlo con controles. Lo más común.
- **Transferir**: pasarlo a otro, por ejemplo con un ciberseguro.
- **Evitar**: dejar de hacer la actividad que lo causa.
- **Aceptar**: asumirlo, por escrito y con un responsable que firme.

El **riesgo residual** es el que queda después de aplicar controles.

## Tipos de control

| Por función | Ejemplo |
|---|---|
| **Preventivo** | Firewall, MFA |
| **Detectivo** | SIEM, cámaras |
| **Correctivo** | Restaurar una copia, aislar un equipo |
| **Disuasivo** | Avisos, sanciones |
| **Compensatorio** | Aislar un sistema que no se puede parchar |

Por naturaleza son **técnicos**, **administrativos** (políticas, capacitación) o **físicos**.

## Principios que debes citar

- **Mínimo privilegio**: solo los permisos necesarios y solo el tiempo necesario.
- **Defensa en profundidad**: varias capas. Si falla una, queda la siguiente.
- **Separación de funciones**: quien pide no es quien aprueba.
- **Confianza cero**: nunca confiar por la ubicación, siempre verificar.
- **Denegar por defecto**: lo que no está permitido, está prohibido.

:::quiz
? Un empleado cambia montos en una base de datos sin autorización. ¿Qué propiedad se afectó?
- Confidencialidad
+ Integridad
- Disponibilidad
- No repudio
= El dato dejó de ser confiable porque fue alterado.

? No puedes parchar un servidor antiguo y lo aíslas en su propia VLAN con acceso restringido. ¿Qué tipo de control es?
- Disuasivo
- Correctivo
+ Compensatorio
- Detectivo
= Es una medida alternativa cuando el control ideal, el parche, no es posible.

? Contratar un ciberseguro es una forma de…
- Evitar el riesgo
- Mitigarlo
+ Transferirlo
- Aceptarlo
= El impacto económico pasa en parte a un tercero. La responsabilidad sigue siendo de la empresa.

? ¿Cuál es la diferencia entre amenaza y vulnerabilidad?
+ La vulnerabilidad es la debilidad y la amenaza es quien o lo que puede aprovecharla
- Son sinónimos
- La amenaza es interna y la vulnerabilidad externa
- La vulnerabilidad siempre tiene un CVE
= El riesgo aparece cuando una amenaza puede aprovechar una vulnerabilidad con impacto.
:::
