---
titulo: El proceso de selección
resumen: Qué evalúa cada etapa, cómo se califica una respuesta y qué preparar para no llevarte sorpresas.
---
Casi todos los procesos siguen el mismo camino. Si sabes qué busca cada persona, dejas de responder a ciegas.

## Las etapas

| Etapa | Con quién | Qué evalúan | Qué llevas listo |
|---|---|---|---|
| **1. Filtro** | Reclutamiento, unos 15 minutos | Disponibilidad, pretensión, cómo te expresas | Presentación de un minuto y un rango salarial |
| **2. Técnica** | Líder del SOC o analista sénior | Fundamentos, triaje, forma de razonar | [Banco de preguntas](#/entrevista) |
| **3. Práctica** | Prueba en línea o caso en vivo | Leer registros, consultar, redactar | [Simuladores](#/practica) |
| **4. Final** | Jefatura o cliente | Encaje, turnos, motivación | Preguntas para ellos |

En una empresa pequeña todo puede ocurrir en una sola reunión. En una multinacional suele sumarse una prueba de inglés.

## Cómo suele avanzar la parte técnica

1. «Cuéntame de ti».
2. **Fundamentos**: OSI, TCP y UDP, puertos, DNS, TLS.
3. **Seguridad**: triada CIA, tipos de ataque, hash frente a cifrado.
4. **Registros**: eventos de Windows, `auth.log`.
5. **SIEM**: qué es, con cuál practicaste, una consulta.
6. **Un caso**: «te llega esta alerta, ¿qué haces?».
7. Tus preguntas.

Van de lo fácil a lo difícil **a propósito**: quieren saber hasta dónde llegas. Es normal que en algún momento no sepas.

## Cómo se califica una respuesta

La misma pregunta tiene tres niveles. Ejemplo: *¿qué es el puerto 445?*

| Nivel | Respuesta |
|---|---|
| Memoriza | «Es SMB». |
| Entiende | «Es SMB, para carpetas compartidas en Windows. No debería estar expuesto a internet: WannaCry se propagó por ahí». |
| Aplica | «…y en una investigación lo miro para movimiento lateral: 4624 tipo 3, 5140 y 7045 en el equipo de destino». |

Apunta siempre al tercero, con esta fórmula: **definición → ejemplo → cómo se ve en un SOC**. Entre 30 y 60 segundos.

:::entrevista Si te piden una definición, ¿cómo evitas sonar a memoria?
Di la idea en una frase, da **un ejemplo tuyo** y cierra con el trabajo real. «Un falso positivo es una alerta que saltó sin que hubiera ataque. En mi laboratorio me pasó con una regla de fuerza bruta que se disparaba por una contraseña vencida en una tarea programada. Lo resolví excluyendo esa cuenta **y** ese equipo, no toda la regla».
:::

## Por videollamada

- Prueba cámara, audio y conexión media hora antes. Ten el celular con datos como respaldo.
- Luz de frente, audífonos, cámara a la altura de los ojos.
- Cierra notificaciones y pestañas personales: quizá te pidan compartir pantalla.
- Papel y lápiz a mano para dibujar un caso o una subred.

:::ojo No leas respuestas ni uses un asistente en vivo
Se nota en la mirada, en la pausa y en el tono. Te descartan por confianza, no por conocimiento, y en este rubro la confianza es el trabajo.
:::

:::ojo Las ofertas falsas existen
Hay grupos que publican empleos o «pruebas técnicas» para infectar a quien postula. No pagues por un proceso, no ejecutes programas de prueba en tu equipo principal y verifica que el correo venga del dominio de la empresa. Detectarlo también es una buena anécdota para la entrevista.
:::

:::quiz
? Te preguntan qué es DNS. ¿Qué respuesta demuestra más nivel?
- «El sistema de nombres de dominio»
- «Funciona en el puerto 53»
+ «Traduce nombres a IP y en un SOC sirve para ver a dónde quiso ir un equipo o detectar un túnel»
- «Es de capa 7»
= Las otras son correctas pero cortas. Conectar el concepto con la investigación muestra que sabrías usarlo.

? En la entrevista técnica las preguntas se vuelven cada vez más difíciles y fallas dos. ¿Qué significa probablemente?
- Que ya perdiste la oportunidad
+ Que buscan tu límite, algo normal en estas entrevistas
- Que el puesto no existe
- Que debes cambiar de tema
= Lo que importa es cómo manejas lo que no sabes.

? Te envían un ejecutable como «prueba técnica» desde un correo gratuito. ¿Qué haces?
- Lo ejecutas rápido para no perder la oferta
- Lo ejecutas sin antivirus para que funcione
+ Verificas la oferta por el canal oficial y no lo abres en tu equipo
- Lo reenvías a un amigo
= Las falsas ofertas de empleo son una vía de infección conocida.
:::
