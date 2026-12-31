---
titulo: Linux para analistas
resumen: Directorios, permisos, usuarios y procesos, enfocados en lo que revisas en un incidente.
---
Casi todos los servidores web, los SIEM y las herramientas de seguridad corren en Linux. No necesitas ser administrador, pero sí moverte con soltura por la terminal.

## Dónde está cada cosa

| Ruta | Contenido | Por qué te importa |
|---|---|---|
| `/etc` | Configuración | Usuarios, SSH, tareas |
| `/var/log` | Registros | Tu punto de partida |
| `/home`, `/root` | Carpetas de usuarios | `.bash_history`, `.ssh/authorized_keys` |
| `/tmp`, `/dev/shm`, `/var/tmp` | Temporales | Cualquiera puede escribir: escondite habitual de malware |
| `/bin`, `/usr/bin` | Programas | Un binario modificado aquí es grave |
| `/proc` | Procesos en vivo | `/proc/1234/exe` muestra el ejecutable real |

## Usuarios

`/etc/passwd` lo lee cualquiera. Los hashes están en `/etc/shadow`, solo para root.

```text
analista:x:1001:1001:Ana Ríos:/home/analista:/bin/bash
usuario :x:UID :GID :nombre  :carpeta       :intérprete
```

- **UID 0** es root. Si otra cuenta tiene UID 0, es una **puerta trasera**.
- Las cuentas de servicio deberían tener `/usr/sbin/nologin`.

## Permisos

```text
-rwxr-x---  1 root soc  2048 dic 14 09:12 respaldo.sh
 └┬┘└┬┘└┬┘
dueño grupo otros
```

**r = 4, w = 2, x = 1.** Se suman por cada grupo: `rwxr-x---` es **750**.

| Permiso | Uso habitual |
|---|---|
| 600 | Clave privada SSH |
| 644 | Archivo normal |
| 755 | Programa o carpeta pública |
| 777 | Todos pueden modificar. Casi siempre un error |

:::ojo El bit SUID
Un archivo con SUID se ejecuta con los permisos de **su dueño**. En `passwd` es necesario. En una copia de `bash` o `find` es una forma de escalar a root. Búscalos así: `find / -perm -4000 -type f 2>/dev/null`
:::

## Procesos y servicios

```bash
ps aux --sort=-%cpu | head        # qué consume más
ss -tulpn                         # quién escucha y en qué puerto
systemctl status sshd             # estado de un servicio
crontab -l ; ls /etc/cron.*       # tareas programadas
```

## Revisar un equipo sospechoso

1. **¿Quién está o estuvo?** `w`, `last`, `lastb`
2. **¿Qué corre?** `ps auxf`: mira nombres raros, rutas en `/tmp`, procesos que imitan a otros
3. **¿Con quién habla?** `ss -tunap`
4. **¿Cómo persiste?** cron, servicios de systemd, `~/.bashrc`, `authorized_keys`
5. **¿Qué cambió?** `find /etc /usr/bin -mtime -2 -type f`
6. **¿Qué hicieron?** `.bash_history`, aunque puede estar borrado

:::entrevista ¿Cómo revisarías si un servidor Linux fue comprometido?
Antes de tocar nada, pienso en la **evidencia**: no reinicio, porque perdería la memoria. Reviso sesiones y accesos, procesos, conexiones, persistencia y archivos modificados recientemente. Comparo contra lo normal de ese servidor y cruzo con el SIEM, porque **el atacante pudo alterar los registros locales**. Si confirmo indicios, pido aislarlo de la red y escalo.
:::

:::practica Terminal con registros reales
En la [Terminal Linux](#/practica/terminal) tienes un servidor atacado, con registros para investigar usando `grep`, `cut`, `sort` y `uniq`.
:::

:::quiz
? ¿Qué permiso numérico equivale a `rwxr-xr--`?
- 755
+ 754
- 744
- 764
= rwx = 7, r-x = 5, r-- = 4.

? En `/etc/passwd` aparece `soporte:x:0:0::/home/soporte:/bin/bash`. ¿Por qué preocupa?
- No tiene nombre completo
- Usa bash
+ Tiene UID 0, así que es root con otro nombre
- Está en `/home`
= Cualquier cuenta con UID 0 tiene control total. Es una técnica clásica de persistencia.

? ¿Qué directorio es un escondite habitual de malware porque cualquiera puede escribir en él?
- `/etc`
- `/usr/bin`
+ `/dev/shm`
- `/root`
= `/dev/shm` además vive en memoria y se borra al reiniciar. `/tmp` y `/var/tmp` también son comunes.

? ¿Qué comando muestra qué proceso escucha en cada puerto?
- `ps aux`
+ `ss -tulpn`
- `ip a`
- `last`
= `-t` TCP, `-u` UDP, `-l` a la escucha, `-p` proceso, `-n` sin resolver nombres.
:::
