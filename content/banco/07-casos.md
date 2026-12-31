---
titulo: Casos prácticos
---
## 500 inicios de sesión fallidos en cinco minutos. ¿Qué haces?
@ nivel: basico | leccion: entrevista/casos-tecnicos

Pregunto: ¿una cuenta o muchas?, ¿una IP o varias?, ¿interna o externa? Una cuenta apunta a fuerza bruta; muchas, a *spraying*; un equipo interno con la misma cuenta, a una clave vencida. Lo decisivo es buscar un **acceso correcto desde el mismo origen**. Si no lo hay, bloqueo y documento. Si lo hay, lo trato como cuenta comprometida: la deshabilito, aíslo el equipo, reviso qué hizo y escalo.

- [ ] Distingue los patrones
- [ ] Busca el 4624 desde el mismo origen
- [ ] Acción distinta si hubo éxito
- [ ] Considera la causa benigna

## Un usuario reporta un correo sospechoso y dice que hizo clic
@ nivel: basico | leccion: soc/playbooks

Le agradezco y pregunto cuándo fue, **qué escribió o descargó** y si aprobó algún MFA. Si puso su clave: la cambio, **revoco sesiones** y reviso métodos de MFA y reglas del buzón. Analizo cabeceras, enlace y adjunto en sandbox. Busco quién más lo recibió, lo retiro y bloqueo el dominio. Termino avisándole qué pasó, para que vuelva a reportar.

- [ ] Pregunta qué entregó
- [ ] Cambio de clave y revocación de sesiones
- [ ] Alcance: otros destinatarios
- [ ] Bloqueo y documentación

## Un equipo se conecta cada 60 segundos a una IP desconocida
@ nivel: medio | leccion: entrevista/casos-tecnicos

La regularidad sugiere *beaconing*, pero también puede ser un agente legítimo. Averiguo **qué proceso** lo hace, si está firmado, desde qué ruta y qué lo inició. Reviso la reputación y antigüedad del destino, y **cuántos equipos más** hablan con él. Si es un ejecutable en una carpeta temporal en un solo equipo, lo aíslo, conservo evidencia, busco cómo llegó y escalo.

- [ ] Plantea la hipótesis maliciosa y la benigna
- [ ] Identifica el proceso
- [ ] Compara con otros equipos
- [ ] Aísla sin apagar

## Se borró el registro de seguridad de un controlador de dominio
@ nivel: medio | leccion: entrevista/casos-tecnicos

Prioridad **crítica** y escalo en paralelo a mi análisis. El evento **1102** me dice qué cuenta lo hizo. Verifico si hay un cambio programado. Como los registros ya estaban en el SIEM, reviso las **horas previas**: accesos, cuentas nuevas, grupos privilegiados, servicios. Si la cuenta no es de quien dice ser, se deshabilita y se activa el plan de respuesta.

- [ ] Prioridad crítica y escalamiento inmediato
- [ ] Identifica la cuenta en el 1102
- [ ] Usa los registros del SIEM previos al borrado

## Detectas ransomware en una estación de trabajo
@ nivel: medio | leccion: soc/playbooks

**Aíslo** el equipo desde el EDR sin apagarlo y **escalo de inmediato**. Busco el mismo comportamiento en otros equipos: extensiones, nota, borrado de copias sombra. Identifico la cuenta usada para que la deshabiliten y pido proteger las **copias de seguridad**. Anoto cada acción con hora. No restauro hasta saber por dónde entraron.

- [ ] Aislar sin apagar
- [ ] Escalar de inmediato
- [ ] Buscar propagación
- [ ] Proteger copias y no restaurar aún

## Un usuario inicia sesión desde Lima y diez minutos después desde otro continente
@ nivel: basico | leccion: soc/playbooks

Es un **viaje imposible**. Primero descarto lo benigno: ¿una VPN, un proxy o la salida del operador móvil? Miro dispositivo, navegador, si pasó el MFA y si ese origen es nuevo para la persona. La contacto por un canal distinto al correo. Si no lo reconoce: revoco sesiones, cambio la clave, reviso MFA y reglas de buzón, y busco qué hizo esa sesión.

- [ ] Descarta VPN u operador
- [ ] Confirma con la persona por otro canal
- [ ] Revoca sesiones
- [ ] Revisa la actividad posterior

## Un servidor envió 40 GB a internet durante la madrugada
@ nivel: medio | leccion: soc/playbooks

Confirmo **equipo, proceso, usuario, destino y horario**, y lo comparo con otros días. Puede ser una copia de seguridad en la nube. Si el destino es nuevo o el proceso no corresponde, bloqueo el destino, aíslo el servidor y escalo. Después hay que determinar **qué datos salieron**: si son personales, el área legal debe saberlo pronto, porque puede haber plazos de notificación.

- [ ] Compara con la línea base
- [ ] Considera un respaldo legítimo
- [ ] Contiene el destino y el equipo
- [ ] Determina qué datos y avisa a legal

## Word abrió PowerShell en el equipo de contabilidad
@ nivel: medio | leccion: sistemas/sysmon-powershell

Es muy sospechoso: Word no tiene motivos para hacerlo. Reviso la **línea de comandos** y el 4104 para ver el código en claro, qué descargó y a dónde se conectó. **Aíslo** el equipo y escalo. Busco el documento y el correo que lo trajo, extraigo indicadores y reviso si alguien más lo abrió. Para prevenir: bloquear macros de internet y reglas ASR.

- [ ] Reconoce la relación padre e hijo anómala
- [ ] Revisa el código y las conexiones
- [ ] Aísla y busca el correo de origen
- [ ] Una medida preventiva

## El SIEM dejó de recibir registros del firewall
@ nivel: medio | leccion: soc/siem

Lo trato como un incidente operativo **y** posiblemente de seguridad, porque estamos ciegos. Verifico desde cuándo, si afecta a una fuente o a varias, y sigo el camino: ¿el equipo está encendido?, ¿hay red hacia el recolector?, ¿el puerto de syslog responde?, ¿cambió la configuración? Aviso al equipo de redes, lo anoto en la entrega y, al volver, reviso el hueco por si alguien lo aprovechó.

- [ ] Es pérdida de visibilidad, no solo una falla
- [ ] Diagnóstico ordenado
- [ ] Revisa el periodo sin registros

## Encuentras un usuario nuevo en el grupo Administradores
@ nivel: basico | leccion: sistemas/windows-eventos

Busco el **4732** para ver quién lo agregó, y el **4720** si la cuenta es reciente. Reviso si hay un ticket o cambio aprobado y pregunto a quien lo hizo, por un canal seguro. Si nadie lo reconoce, deshabilito la cuenta, conservo la evidencia y reviso **qué hizo la cuenta que la creó**, porque esa también podría estar comprometida.

- [ ] Eventos 4732 y 4720
- [ ] Verifica cambio autorizado
- [ ] Investiga también a la cuenta que lo hizo

## Un antivirus bloqueó un archivo. ¿Cierras el caso?
@ nivel: basico | leccion: soc/playbooks

No de inmediato. Que lo bloquee es bueno, pero quiero saber **cómo llegó** y si hubo algo antes: ¿se ejecutó alguna parte?, ¿hay más archivos?, ¿otros equipos lo tienen? Si el bloqueo fue al descargar y no hay más rastros, cierro con el hash y el origen documentados. Si se bloqueó **en ejecución** o se repite, investigo a fondo.

- [ ] Bloqueado no equivale a resuelto
- [ ] Busca el origen
- [ ] Diferencia descarga de ejecución

## Miles de consultas DNS con subdominios largos y aleatorios
@ nivel: avanzado | leccion: redes/dns-dhcp

Parece un **túnel DNS**: datos escondidos en los nombres. Miro el equipo, el **proceso**, el volumen por dominio, la longitud y los tipos de consulta como TXT o NULL. Descarto usos legítimos: algunos antivirus y redes de contenido también generan nombres largos. Si se confirma, bloqueo el dominio, aíslo el equipo y calculo cuánto pudo salir. Para prevenir, forzar que todos usen el DNS interno.

- [ ] Reconoce el túnel DNS
- [ ] Longitud, volumen y tipo de consulta
- [ ] Descarta casos legítimos
- [ ] Contención y prevención
