---
titulo: Windows por dentro
resumen: Los procesos normales, dónde persiste el malware y qué partes del registro mirar.
---
Para detectar lo raro tienes que conocer **lo normal**. En Windows eso empieza por el árbol de procesos.

## Procesos legítimos

| Proceso | Padre esperado | Detalle |
|---|---|---|
| `smss.exe` | System (PID 4) | Primer proceso de usuario |
| `wininit.exe` | smss.exe | Arranca los servicios |
| `services.exe` | wininit.exe | Uno solo |
| `svchost.exe` | **services.exe** | Muchos, siempre con `-k` |
| `lsass.exe` | wininit.exe | **Uno solo**. Guarda credenciales |
| `winlogon.exe` | smss.exe | Uno por sesión |
| `explorer.exe` | userinit.exe | El escritorio del usuario |

Todos menos `explorer.exe` viven en `C:\Windows\System32`. `explorer.exe` está en `C:\Windows`.

:::entrevista ¿Cómo reconoces un svchost.exe falso?
Reviso cuatro cosas: la **ruta** debe ser `C:\Windows\System32`, el **padre** debe ser `services.exe`, la **línea de comandos** debe incluir `-k` y un grupo de servicios, y la **firma** debe ser de Microsoft. También me fijo en el nombre exacto, porque `svch0st.exe` o `scvhost.exe` son imitaciones. Hacerse pasar por un proceso legítimo es **T1036** en ATT&CK.
:::

## Dónde se guarda la persistencia

| Lugar | Cómo revisarlo | Técnica |
|---|---|---|
| Claves `Run` del registro | `reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run` | T1547.001 |
| Carpeta de inicio | `shell:startup` | T1547.001 |
| Tareas programadas | `schtasks /query /fo LIST /v` | T1053.005 |
| Servicios | `Get-Service`, evento 7045 | T1543.003 |
| Cuentas nuevas | `net user`, evento 4720 | T1136.001 |

La herramienta **Autoruns** de Sysinternals los muestra todos en una sola lista y marca los que no están firmados.

## El registro

Es la base de datos de configuración. Las raíces que más usarás son **HKLM** (equipo) y **HKCU** (usuario actual). En un análisis forense se extraen los archivos: `SAM`, `SECURITY`, `SOFTWARE`, `SYSTEM` y `NTUSER.DAT` de cada usuario.

## LSASS: el objetivo

`lsass.exe` mantiene credenciales en memoria. Herramientas como Mimikatz la leen para robarlas (T1003.001). Señales que vigilas:

- Un proceso extraño que **abre** a `lsass.exe`: Sysmon, evento 10.
- `rundll32.exe` cargando `comsvcs.dll`, una DLL legítima que puede generar volcados de memoria.
- Un archivo `.dmp` nuevo en una carpeta temporal.
- ProcDump, herramienta legítima de Microsoft, apuntando a ese proceso.

Defensas: **Credential Guard**, LSASS como proceso protegido y no usar cuentas de administrador de dominio en estaciones de trabajo.

## Permisos

- **Usuario estándar**: el que todos deberían usar.
- **Administrador local**: controla ese equipo.
- **SYSTEM**: más poder que el administrador. Los servicios suelen correr así.
- **UAC**: pide confirmación para elevar. Es una barrera, no una frontera de seguridad.

:::quiz
? ¿Cuál es el proceso padre normal de `svchost.exe`?
- explorer.exe
- winlogon.exe
+ services.exe
- cmd.exe
= Si su padre es otro, hay que investigar.

? Ves dos procesos `lsass.exe`, uno en `C:\Users\Public`. ¿Qué concluyes?
- Es normal en servidores
+ El de `C:\Users\Public` es una suplantación
- Windows se está actualizando
- Falta memoria
= Debe existir un solo `lsass.exe` y su ruta es `C:\Windows\System32`.

? ¿Qué evento del registro System indica un servicio nuevo?
- 4624
+ 7045
- 1102
- 4720
= PsExec, por ejemplo, instala un servicio y deja este rastro.

? ¿Qué busca un atacante al volcar la memoria de `lsass.exe`?
- Archivos eliminados
+ Hashes, tickets y credenciales
- La clave de BitLocker
- El historial del navegador
= Con ellos puede moverse a otros equipos sin conocer la contraseña.
:::
