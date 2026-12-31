---
titulo: Resolver casos en vivo
resumen: Un método de siete pasos para pensar en voz alta, con cinco casos resueltos.
---
«Te llega esta alerta, ¿qué haces?» es la pregunta que decide la entrevista. No hay una única respuesta correcta: evalúan **el orden**.

## Los siete pasos

1. **Aclarar**: ¿qué activo es?, ¿está en producción?, ¿la acción fue bloqueada?
2. **Confirmar**: buscar la evidencia que demuestre si es real.
3. **Alcance**: ¿quién más?, ¿desde cuándo?
4. **Contener**: lo mínimo que detiene el daño.
5. **Escalar**: a quién y con qué información.
6. **Documentar**: hora, evidencia, decisión.
7. **Prevenir**: qué cambiarías para que no se repita.

Dilos **en voz alta** mientras avanzas. Si te equivocas de dato pero el orden es bueno, sigues en carrera.

:::dato Pregunta antes de responder
«¿Los intentos fueron bloqueados?», «¿es un servidor o una estación?». Dos buenas preguntas muestran más criterio que una respuesta rápida. Si no te dan el dato, **supón en voz alta**: «Voy a asumir que es un servidor de producción».
:::

## Caso 1 · Cientos de inicios fallidos

*«500 eventos 4625 en cinco minutos. ¿Qué haces?»*

- **Aclaro**: ¿una cuenta o muchas?, ¿una IP o varias?, ¿interna o externa?
- **Interpreto**: muchas claves para una cuenta es **fuerza bruta**; una clave para muchas cuentas es ***spraying***; un equipo interno con la misma cuenta suele ser una **contraseña vencida** en un servicio.
- **Confirmo lo decisivo**: ¿hay un **4624 desde el mismo origen**?
- **Si no hubo éxito**: bloqueo el origen, reviso bloqueos de cuentas y documento.
- **Si lo hubo**: deshabilito la cuenta, aíslo el equipo, reviso qué ejecutó después y escalo.
- **Prevengo**: MFA, no publicar RDP, regla que correlacione fallos con acierto.

## Caso 2 · Conexiones exactas cada minuto

*«Un equipo se conecta cada 60 segundos a la misma IP por el 443».*

- **Hipótesis**: *beaconing* de un malware. **Alternativa**: agente de monitoreo, actualización, sincronización.
- **Confirmo**: ¿qué **proceso** lo hace?, ¿está firmado?, ¿cuántos equipos más hablan con esa IP?, ¿desde cuándo?, ¿qué dominio y certificado usa?
- Si es un proceso en una carpeta temporal y **solo un equipo** lo hace, **aíslo** y escalo.
- Busco cómo llegó: correo, descarga, proceso padre.

## Caso 3 · Phishing con clic

*«Una persona reporta que hizo clic y escribió su clave».*

- **Agradezco** el aviso. Pregunto cuándo, qué escribió y si aprobó algún MFA.
- **Contengo ya**: cambio de clave, revocar sesiones, revisar métodos de MFA registrados.
- **Investigo**: accesos posteriores, reglas de reenvío en el buzón, aplicaciones autorizadas.
- **Alcance**: quién más recibió el correo y quién hizo clic. Lo retiro de los buzones.
- **Bloqueo** dominio y URL. Documento y aviso.

## Caso 4 · «La red está lenta»

*«Un usuario dice que no puede entrar a la intranet».*

- ¿Solo esa persona o todos?, ¿solo ese sitio?, ¿desde cuándo?
- **Por capas**: ¿tiene enlace e IP válida?, ¿llega a la puerta de enlace?, ¿**resuelve** el nombre?, ¿el **puerto** responde?, ¿el certificado está vigente?
- Si la IP es `169.254.x.x`, no recibió DHCP. Si responde por IP pero no por nombre, es DNS.
- Este caso mide **orden**, no seguridad. Pero menciono que un cambio de DNS o de puerta de enlace inesperado sería sospechoso.

## Caso 5 · Se borró el registro de seguridad

*«Un 1102 en el controlador de dominio a las tres de la mañana».*

- **Prioridad crítica**: es el activo más sensible y casi no hay motivos legítimos.
- **Confirmo**: el propio 1102 dice **qué cuenta** lo hizo. ¿Hay un cambio programado?
- **Busco en el SIEM** lo que se quiso ocultar: los registros ya enviados siguen ahí.
- Reviso las horas previas: accesos, cuentas nuevas, grupos, servicios.
- **Escalo de inmediato** en paralelo. No espero a terminar el análisis.

:::entrevista ¿Y si no sabes la respuesta?
Dilo, y muestra cómo lo resolverías: «No he trabajado con esa herramienta. Por lo que describe parece un EDR, así que buscaría el árbol de procesos y las conexiones del equipo. Para el detalle consultaría la documentación o a un compañero con más experiencia».

**Honestidad + razonamiento + cómo lo averiguarías.** Inventar es lo único que no tiene arreglo.
:::

## Errores que se repiten

- Saltar a **formatear** o **apagar** antes de confirmar.
- Dar por hecho que es un ataque, o que no lo es.
- Olvidar la pregunta clave: **¿tuvo éxito?**
- No mencionar el escalamiento ni el ticket.
- Callarse cinco minutos. Si necesitas pensar, dilo.

:::practica Con reloj y sin red de seguridad
En la [Entrevista simulada](#/practica/entrevista) respondes en voz alta con tiempo, te comparas con una respuesta modelo y ves qué puntos olvidaste.
:::

:::quiz
? En un caso de intentos de acceso fallidos, ¿cuál es la pregunta que más cambia la respuesta?
- ¿Qué marca es el servidor?
+ ¿Hubo un acceso correcto desde ese mismo origen?
- ¿Cuántos analistas hay de turno?
- ¿Qué antivirus usan?
= Separa un intento de un compromiso, que son dos incidentes muy distintos.

? No te dan un dato que necesitas para resolver el caso. ¿Qué conviene hacer?
- Quedarte en silencio
- Decir que el caso está mal planteado
+ Asumir un valor en voz alta y continuar
- Cambiar de tema
= Muestra que sabes avanzar con información incompleta, como en un turno real.

? ¿Cuál es el error más grave al resolver un caso?
- Pedir un momento para pensar
- Preguntar por el contexto
+ Inventar una respuesta para no admitir que no sabes
- Mencionar dos hipótesis
= La confianza es la base del puesto. Admitir y razonar suma; inventar descarta.
:::
