---
titulo: Sysmon y PowerShell
resumen: La visibilidad que Windows no da de fábrica y los comandos para investigar un equipo.
---
Los eventos de seguridad dicen quién entró. **Sysmon** dice qué hizo: procesos con su hash, conexiones con su programa, consultas DNS, archivos creados.

## Sysmon

Es una herramienta gratuita de Microsoft Sysinternals que escribe en `Microsoft-Windows-Sysmon/Operational`. Desde 2026, Windows 11 y Windows Server 2025 la incluyen además como **característica opcional**, desactivada de fábrica.

@@widget sysmon

Su valor depende de la **configuración**: una buena filtra el ruido. Muchas empresas parten de plantillas públicas, como la de SwiftOnSecurity o la de Olaf Hartong.

:::entrevista ¿Qué te da Sysmon que no te da el evento 4688?
El 4688 muestra proceso, usuario y, si se activa, la línea de comandos. Sysmon agrega el **hash** del ejecutable, el proceso padre con su línea de comandos y un identificador único para enlazar eventos. Además registra **conexiones de red por proceso** (evento 3), **consultas DNS** (22), acceso a memoria de otro proceso (10) y creación de archivos (11). Con eso puedo reconstruir una cadena completa.
:::

## Registro de PowerShell

| Evento | Qué guarda |
|---|---|
| **4104** | El **bloque de código** ejecutado, ya decodificado |
| 4103 | Los comandos y sus parámetros |
| 400 / 403 | Inicio y fin del motor, en el registro clásico |

El 4104 es oro: aunque el atacante use `-EncodedCommand`, ahí aparece el código en claro.

## Señales en una línea de comandos

```powershell
powershell.exe -nop -w hidden -ep bypass -enc SQBFAFgA…
```

| Fragmento | Significa |
|---|---|
| `-nop` | No cargar el perfil |
| `-w hidden` | Ventana oculta |
| `-ep bypass` | Ignorar la política de ejecución |
| `-enc` | Comando en Base64, con texto en **UTF-16LE** |
| `IEX`, `DownloadString` | Descargar y ejecutar en memoria |

:::dato Por qué el Base64 de PowerShell se ve distinto
Codifica cada letra en dos bytes, así que aparecen muchas `A`: `SQBFAFgA` es `IEX`. Si lo decodificas como texto normal verás un punto o espacio entre letras. Hay que elegir UTF-16LE.
:::

## Comandos para investigar

```powershell
# Fallos de inicio de sesión de las últimas 24 horas
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1)}

# Procesos con padre y línea de comandos
Get-CimInstance Win32_Process |
  Select-Object ProcessId, ParentProcessId, Name, CommandLine

# Conexiones activas y su proceso
Get-NetTCPConnection -State Established |
  Select-Object RemoteAddress, RemotePort, OwningProcess

# Hash de un archivo
Get-FileHash C:\Users\Public\update.exe -Algorithm SHA256

# Tareas programadas que no son de Microsoft
Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*'

# Decodificar un comando
[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String('SQBFAFgA'))
```

:::ojo En un equipo comprometido
Cada comando que ejecutas cambia algo. Si hay EDR, usa su consola remota. Si se va a hacer análisis forense, primero se captura la memoria.
:::

:::quiz
? ¿Qué evento de Sysmon registra una consulta DNS con el proceso que la hizo?
- 1
- 3
- 11
+ 22
= 1 es creación de proceso, 3 conexión de red y 11 creación de archivo.

? ¿Qué evento de PowerShell muestra el código ejecutado, aunque se haya lanzado codificado?
- 4103
+ 4104
- 400
- 4688
= Es el registro de bloques de script (*Script Block Logging*).

? Decodificas un `-enc` y ves `I.E.X.` con un carácter extraño entre letras. ¿Por qué?
- Está cifrado
+ El texto está en UTF-16LE y lo leíste como texto de un byte
- El archivo está dañado
- Usa ROT13
= PowerShell espera Unicode de dos bytes por carácter.

? ¿Qué evento de Sysmon ayuda a detectar un volcado de LSASS?
- 5, proceso terminado
+ 10, acceso a otro proceso
- 22, consulta DNS
- 2, cambio de fecha de archivo
= El evento 10 muestra qué proceso abrió a `lsass.exe` y con qué permisos.
:::
