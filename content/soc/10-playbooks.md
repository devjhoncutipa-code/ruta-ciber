---
titulo: Procedimientos por tipo de alerta
resumen: Ocho guías cortas para saber qué hacer, en orden, ante los casos más frecuentes.
---
Un *playbook* evita olvidar pasos cuando hay presión. Estos sirven para practicar y para responder «¿qué harías si…?». En tu trabajo **manda el procedimiento de la empresa**.

Todos siguen el mismo esqueleto: **confirmar → contener → investigar → corregir → documentar**.

## Phishing reportado

1. **Confirmar**: remitente real, SPF/DKIM/DMARC, enlaces y adjuntos en sandbox.
2. **Alcance**: quién lo recibió, quién hizo clic, quién entregó su clave.
3. **Contener**: retirar de todos los buzones, bloquear remitente, dominio y URL.
4. **Si hubo clave**: cambiarla, revocar sesiones, revisar MFA y reglas del buzón.
5. **Cerrar**: responder a quien lo reportó. Si nadie agradece, dejarán de avisar.

## Fuerza bruta o spraying

1. **Confirmar**: cuántos fallos, cuántas cuentas, desde dónde, en qué servicio.
2. **La pregunta clave**: ¿hubo un acceso correcto desde ese origen?
3. **Si no**: bloquear el origen, revisar bloqueo de cuentas y MFA. Cerrar o vigilar.
4. **Si sí**: tratarlo como **cuenta comprometida** y escalar.

## Cuenta comprometida o viaje imposible

1. **Confirmar** con la persona por un canal distinto al correo.
2. **Contener**: deshabilitar o cambiar la clave, **revocar sesiones y tokens**.
3. **Investigar**: accesos, dispositivos, reglas de buzón, aplicaciones OAuth, archivos descargados.
4. **Corregir**: registrar de nuevo el MFA, revisar cómo se filtró.

## Malware en un equipo

1. **Confirmar**: hash, ruta, proceso padre, línea de comandos, usuario.
2. ¿El antivirus lo **bloqueó** o llegó a **ejecutarse**?
3. **Contener**: aislar el equipo desde el EDR.
4. **Investigar**: ¿cómo llegó?, ¿con qué se comunicó?, ¿está en otros equipos?
5. **Corregir**: reinstalar si hubo ejecución y cambiar las claves usadas en ese equipo.

## Ransomware

1. **Aislar** de inmediato los equipos afectados y proteger las copias de seguridad.
2. **Escalar ya**: activa el plan de crisis. No es un caso de nivel 1.
3. **Detener la propagación**: bloquear SMB y RDP entre segmentos, deshabilitar las cuentas usadas.
4. **Preservar**: memoria, nota de rescate, un archivo cifrado de muestra.
5. **Investigar** el punto de entrada **antes** de restaurar.
6. Legal, comunicaciones y dirección deciden la parte externa. Pagar no garantiza recuperar los datos.

## Posible exfiltración

1. **Confirmar**: cuánto, a dónde, desde qué equipo y proceso, con qué usuario.
2. ¿Es un respaldo, una videollamada o una herramienta autorizada?
3. **Contener**: bloquear el destino y aislar el equipo.
4. **Determinar qué datos** salieron. Si son personales, avisar al responsable: puede haber **plazos legales** de notificación.

## Ataque web

1. **Confirmar**: ¿bloqueado o solo detectado?, ¿qué respondió el servidor?
2. **Contener**: bloquear en el WAF y limitar la tasa.
3. **Buscar éxito**: respuestas anormales, archivos nuevos en la carpeta web, consola lanzada por el servidor.
4. **Corregir** con el equipo de desarrollo.

## Denegación de servicio

1. **Confirmar** que es un ataque y no una campaña de marketing con mucho tráfico.
2. **Identificar** el tipo: volumen, protocolo o aplicación.
3. **Contener**: activar la protección del proveedor, límites de tasa, filtros por patrón.
4. **Atento**: a veces es una **distracción** mientras ocurre otra cosa.

:::entrevista Detectas ransomware en una estación de trabajo. ¿Qué haces en los primeros minutos?
**Aíslo el equipo** desde el EDR sin apagarlo y **escalo de inmediato** según el plan. En paralelo busco si hay otros equipos con el mismo comportamiento: extensiones nuevas, la nota de rescate, borrado de copias sombra. Identifico la cuenta usada para que la deshabiliten y aviso para que **desconecten las copias de seguridad**. Voy anotando cada acción con su hora.

No intento «limpiarlo» ni restaurar todavía: primero hay que saber cómo entraron, o volverá a pasar.
:::

:::quiz
? Un usuario entregó su contraseña en un phishing. Ya la cambiaste. ¿Qué paso crítico falta?
- Reiniciar su equipo
+ Revocar sus sesiones y tokens activos
- Cambiar su nombre de usuario
- Bloquear su correo para siempre
= Una sesión abierta por el atacante sigue activa aunque cambie la clave.

? En un ransomware, ¿por qué se investiga el punto de entrada antes de restaurar?
- Para calcular el rescate
+ Porque si sigue abierto, el atacante puede volver a cifrar
- Porque lo exige el antivirus
- Para borrar los registros
= Restaurar sobre un entorno todavía comprometido repite el incidente.

? Una alerta indica 4 GB enviados a un almacenamiento en la nube. ¿Cuál es el primer paso?
- Bloquear internet a toda la empresa
+ Confirmar equipo, usuario, proceso y si es un servicio autorizado
- Borrar los archivos del equipo
- Notificar a la prensa
= Puede ser un respaldo legítimo. El contexto decide la siguiente acción.
:::
