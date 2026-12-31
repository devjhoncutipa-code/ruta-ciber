---
titulo: Triaje de alertas
resumen: Un método para decidir con evidencia si una alerta es real, qué tan urgente es y qué hacer.
---
El triaje es **la habilidad** que evalúan para un nivel 1. No se trata de acertar por intuición, sino de seguir un orden y poder explicarlo.

## Las cinco preguntas

1. **¿Qué disparó la alerta?** Lee la regla. ¿Qué condición se cumplió?
2. **¿Quién y qué está involucrado?** Usuario, equipo, su función y qué tan crítico es.
3. **¿Es normal para ellos?** Compara con su historial y con otros equipos parecidos.
4. **¿Qué pasó antes y después?** Amplía la ventana de tiempo.
5. **¿Tuvo éxito?** Un intento bloqueado y uno logrado son casos distintos.

## Cuatro resultados posibles

| | Había ataque | No había ataque |
|---|---|---|
| **Saltó la alerta** | Verdadero positivo | **Falso positivo**: ruido |
| **No saltó** | **Falso negativo**: el más peligroso | Verdadero negativo |

Hay un quinto caso muy común, el **verdadero positivo benigno**: la actividad ocurrió tal como dice la regla, pero estaba autorizada. Por ejemplo, el escáner de vulnerabilidades de la empresa o un pentest contratado.

:::entrevista ¿Qué es peor, un falso positivo o un falso negativo?
El **falso negativo**, porque hay un ataque en curso y nadie lo sabe. Pero el exceso de falsos positivos **provoca** falsos negativos: el equipo se cansa y deja de mirar bien. Por eso afinar reglas también es seguridad.
:::

## Severidad y prioridad

La **severidad** es qué tan grave es el tipo de evento. La **prioridad** es qué atiendes primero, y depende del contexto:

| | Activo poco crítico | Activo crítico |
|---|---|---|
| **Severidad baja** | P4 | P3 |
| **Severidad media** | P3 | P2 |
| **Severidad alta** | P2 | **P1** |

Un malware en un equipo de pruebas puede esperar. El mismo en el controlador de dominio, no.

## Dónde buscar contexto

- **SIEM**: otras alertas del mismo usuario, equipo o IP.
- **EDR**: árbol de procesos, conexiones, archivos.
- **Directorio**: cargo, área, grupos, si sigue en la empresa.
- **Inventario**: dueño y función del equipo.
- **Inteligencia**: reputación de IP, dominio y hash.
- **Cambios programados**: ¿había mantenimiento anoche?
- **La persona**: a veces una llamada resuelve en un minuto lo que los registros no.

:::ojo Dos sesgos que te harán fallar
**Confirmación**: decides que es falso y solo buscas lo que lo confirma. **Costumbre**: «esta regla siempre es ruido» hasta el día en que no lo es. Busca al menos **una evidencia que te contradiga** antes de cerrar.
:::

## Cuándo escalar

- Hay indicios de que el ataque **tuvo éxito**.
- Afecta a un activo crítico, a una cuenta privilegiada o a varios equipos.
- Hace falta una acción que **no estás autorizado** a ejecutar.
- Se agota tu tiempo de análisis según el SLA y sigues con dudas.

Al escalar entrega: **qué pasó, a quién, desde cuándo, evidencia, qué descartaste, qué hiciste y qué recomiendas**.

:::practica Tu primer turno
En la [Consola SOC](#/practica/soc) atiendes una cola de alertas con evidencia real, decides y recibes una evaluación.
:::

:::quiz
? El escáner de vulnerabilidades autorizado dispara una alerta de escaneo de puertos. ¿Cómo la clasificas?
- Falso negativo
- Falso positivo
+ Verdadero positivo benigno
- Verdadero negativo
= La regla detectó bien un escaneo real, pero era actividad autorizada. Conviene crear una excepción acotada.

? Tienes tres alertas: fuerza bruta bloqueada en la VPN, malware en un equipo de laboratorio y un `1102` en el controlador de dominio. ¿Cuál va primero?
- La fuerza bruta
- El malware
+ El 1102 en el controlador de dominio
- La que llegó primero
= Es el activo más crítico y borrar el registro de seguridad sugiere que alguien con privilegios se oculta.

? ¿Cuál es el resultado más peligroso para un SOC?
- Falso positivo
+ Falso negativo
- Verdadero positivo
- Verdadero negativo
= Es un ataque que nadie detectó.

? ¿Qué debe incluir un buen escalamiento?
- Solo el número de alerta
- La captura de pantalla
+ Qué pasó, a quién, evidencia, qué se descartó, qué se hizo y qué se recomienda
- La opinión del analista sin evidencia
= El siguiente nivel no debería repetir tu trabajo.
:::
