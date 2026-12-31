---
titulo: Linux y Windows
---
## ¿Qué eventos de Windows conoces?
@ nivel: basico | leccion: sistemas/windows-eventos

Los agrupo por lo que cuentan. **Accesos**: 4624 correcto, 4625 fallido, 4672 privilegios especiales. **Cuentas**: 4720 creada, 4740 bloqueada, 4732 agregada a un grupo local. **Ejecución**: 4688 proceso, 4698 tarea programada, 7045 servicio nuevo. **Ocultamiento**: 1102 registro de seguridad borrado. **Kerberos**: 4768, 4769, 4771.

- [ ] Al menos seis eventos correctos
- [ ] Agrupados o explicados por su uso
- [ ] Menciona 1102 como señal grave

## ¿Qué significa el tipo de inicio de sesión en un 4624?
@ nivel: medio | leccion: sistemas/windows-eventos

Indica **cómo** entró. Los que más uso: **2** en el teclado, **3** por red, como una carpeta compartida, **5** servicio, **7** desbloqueo y **10** escritorio remoto. Un tipo 10 desde una IP pública es para revisar ya. Y ojo: con NLA, los fallos de RDP suelen aparecer como tipo 3, así que no descarto RDP solo porque no veo el 10.

- [ ] Tipos 2, 3 y 10 correctos
- [ ] Ejemplo de cuándo es sospechoso
- [ ] Detalle de NLA o de los fallos con tipo 3

## ¿Dónde están los registros de autenticación en Linux?
@ nivel: basico | leccion: sistemas/linux-registros

En Debian y Ubuntu, `/var/log/auth.log`; en RHEL y derivados, `/var/log/secure`. En sistemas recientes puede que solo estén en el diario, y uso `journalctl -u ssh`. Los accesos correctos también salen con `last` y los fallidos con `lastb`. Ahí veo SSH, `sudo` y creación de usuarios.

- [ ] auth.log y secure según la distribución
- [ ] journalctl como alternativa
- [ ] last y lastb

## ¿Cómo encuentras la IP con más intentos fallidos por SSH?
@ nivel: medio | leccion: sistemas/linux-registros

Filtro las líneas con «Failed password», extraigo la IP con una expresión regular, ordeno, cuento y vuelvo a ordenar:

```bash
grep "Failed password" /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -rn | head
```

Después viene lo importante: busco **«Accepted» desde esa misma IP** para saber si entró.

- [ ] grep, sort, uniq -c, sort -rn
- [ ] Explica por qué sort va antes de uniq
- [ ] Verifica si hubo un acceso correcto

## Explica los permisos 755 y 600
@ nivel: basico | leccion: sistemas/linux-base

Son tres dígitos: dueño, grupo y otros. Leer vale 4, escribir 2 y ejecutar 1. **755** es todo para el dueño, y lectura y ejecución para los demás: típico de un programa. **600** es lectura y escritura solo para el dueño: así debe estar una **clave privada de SSH**. Un **777** en un servidor web es un hallazgo.

- [ ] 4, 2 y 1
- [ ] 755 y 600 bien explicados
- [ ] Un ejemplo de uso o riesgo

## ¿Qué es el bit SUID y por qué importa?
@ nivel: avanzado | leccion: sistemas/linux-base

Hace que un programa se ejecute con los permisos de **su dueño** y no de quien lo lanza. `passwd` lo necesita. El riesgo es que un binario con SUID de root que permita abrir una consola sirve para **escalar privilegios**. Los listo con `find / -perm -4000 -type f 2>/dev/null` y comparo con lo que debería haber en ese sistema.

- [ ] Se ejecuta con los permisos del dueño
- [ ] Riesgo de escalamiento
- [ ] Comando para listarlos

## ¿Cómo buscas persistencia en un equipo Windows?
@ nivel: medio | leccion: sistemas/windows-base

Reviso los lugares habituales: **claves Run** del registro, carpeta de inicio, **tareas programadas** (4698), **servicios** (7045), suscripciones WMI y cuentas nuevas (4720). La herramienta más cómoda es **Autoruns** de Sysinternals, ocultando lo firmado por Microsoft. Y miro dónde está el archivo: algo que arranca desde `AppData` o `Users\Public` merece atención.

- [ ] Claves Run, tareas y servicios
- [ ] Autoruns o comandos equivalentes
- [ ] La ruta del archivo como señal

## ¿Y en un servidor Linux?
@ nivel: medio | leccion: sistemas/linux-base

Reviso **cron** (`crontab -l`, `/etc/cron.*`), **servicios y temporizadores** de systemd, `authorized_keys` de cada usuario, usuarios nuevos o con UID 0 en `/etc/passwd`, archivos de inicio como `.bashrc` y binarios con SUID. También comparo las fechas de modificación con la hora del incidente.

- [ ] cron y systemd
- [ ] authorized_keys y usuarios con UID 0
- [ ] Un método para detectar cambios recientes

## ¿Qué es Active Directory?
@ nivel: basico | leccion: sistemas/active-directory

Es el servicio de directorio de Microsoft: centraliza **usuarios, equipos, grupos y políticas** de un dominio. Los controladores de dominio autentican con **Kerberos** y, por compatibilidad, NTLM. Es el objetivo principal de un atacante, porque quien controla el dominio controla todo. Por eso vigilo cambios en grupos privilegiados como Domain Admins y accesos raros a los controladores.

- [ ] Directorio centralizado de identidades
- [ ] Kerberos y controladores de dominio
- [ ] Por qué es un objetivo crítico

## Explica Kerberos de forma sencilla
@ nivel: avanzado | leccion: sistemas/active-directory

Funciona como una entrada de cine. El usuario se identifica con el controlador de dominio y recibe un **TGT** (evento 4768). Con ese ticket pide otro para el servicio que quiere usar, el **TGS** (4769), y lo presenta al servidor. La contraseña **nunca viaja** por la red. Usa el puerto 88 y depende de la hora: con más de cinco minutos de diferencia falla.

- [ ] TGT primero y ticket de servicio después
- [ ] Eventos 4768 y 4769
- [ ] La contraseña no viaja
- [ ] Depende de la sincronización de hora

## ¿Qué es Sysmon y qué te aporta?
@ nivel: medio | leccion: sistemas/sysmon-powershell

Es una herramienta de Microsoft que registra con detalle lo que ocurre en un equipo: **procesos con su hash y su proceso padre** (evento 1), **conexiones por proceso** (3), **consultas DNS** (22), archivos creados (11) y acceso a la memoria de otros procesos (10). Los registros de Windows me dicen quién entró; Sysmon me dice qué hizo. Su valor depende de una buena configuración.

- [ ] Procesos con hash y padre
- [ ] Al menos dos eventos correctos
- [ ] Depende de la configuración

## Ves PowerShell con un comando codificado. ¿Qué haces?
@ nivel: medio | leccion: sistemas/sysmon-powershell

Miro primero el contexto: **quién** lo lanzó, desde qué **proceso padre** y a qué hora. Decodifico el Base64 eligiendo **UTF-16LE**, o busco directamente el evento **4104**, que guarda el código ya en claro. Si descarga algo de internet o lo lanzó Office, lo trato como malicioso: aíslo y escalo. Si es una herramienta de administración conocida, lo confirmo con el equipo y documento la excepción.

- [ ] Proceso padre y usuario
- [ ] Decodificar en UTF-16LE o usar el 4104
- [ ] Contempla que pueda ser legítimo

## ¿Cómo ves los procesos y conexiones de un equipo?
@ nivel: basico | leccion: sistemas/windows-base

En **Windows**: `tasklist`, `Get-Process` y, para conexiones, `netstat -ano` o `Get-NetTCPConnection`, que da el identificador del proceso. En **Linux**: `ps aux`, `top` y `ss -tulpn`. Lo que busco es la relación: qué proceso tiene abierta esa conexión, quién lo inició y desde qué carpeta se ejecuta.

- [ ] Comandos de Windows
- [ ] Comandos de Linux
- [ ] Relaciona conexión con proceso

## ¿Cómo endurecerías un servidor Linux recién instalado?
@ nivel: medio | leccion: sistemas/linux-base

Actualizo, creo un usuario propio con `sudo` y desactivo el acceso de root por SSH. En SSH, solo **clave pública**. Cierro lo que no se usa, activo el **firewall** con denegar por defecto, envío los registros al SIEM y configuro la hora por NTP. Agrego actualizaciones automáticas de seguridad y, si es crítico, `auditd` o un agente EDR. Como guía sigo los **CIS Benchmarks**.

- [ ] Actualizar y cerrar servicios
- [ ] SSH con clave y sin root
- [ ] Firewall y envío de registros
- [ ] Una referencia, como CIS

## ¿Qué diferencia hay entre un proceso y un servicio?
@ nivel: basico | leccion: sistemas/windows-base

Un **proceso** es cualquier programa en ejecución. Un **servicio** es un programa administrado por el sistema que corre en segundo plano, **sin que nadie inicie sesión**, y suele tener privilegios altos. Por eso a un atacante le gusta crear servicios: arrancan solos y como SYSTEM. En Windows lo veo en el evento 7045.

- [ ] Programa en ejecución frente a segundo plano administrado
- [ ] Arranca sin sesión y con privilegios
- [ ] 7045 o su uso como persistencia
