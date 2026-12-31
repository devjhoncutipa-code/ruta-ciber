---
titulo: Registros en Linux
resumen: Qué archivo mirar, cómo se lee cada línea y los filtros que resuelven casi todo.
---
Con cinco comandos encadenados respondes la mayoría de las preguntas de una investigación en Linux.

## Qué archivo mirar

| Archivo | Contiene | Se lee con |
|---|---|---|
| `/var/log/auth.log` (Debian, Ubuntu)<br>`/var/log/secure` (RHEL, Rocky) | SSH, sudo, inicios de sesión | `grep`, `less` |
| `/var/log/syslog` o `/var/log/messages` | Actividad general | `grep`, `less` |
| `/var/log/nginx/access.log` | Peticiones web | `grep`, `awk` |
| `/var/log/audit/audit.log` | Auditoría detallada (auditd) | `ausearch` |
| `/var/log/wtmp` | Sesiones correctas | `last` |
| `/var/log/btmp` | Intentos fallidos | `lastb` |
| Diario de systemd | Todo lo anterior y más | `journalctl` |

:::dato Si no encuentras auth.log
Debian 12 y posteriores ya no instalan `rsyslog` de forma predeterminada. Usa el diario: `journalctl -u ssh --since "2 hours ago"`
:::

## Leer una línea de SSH

```log
Dec 14 02:11:09 web01 sshd[2217]: Failed password for invalid user admin from 192.0.2.66 port 51122 ssh2
Dec 14 02:19:40 web01 sshd[2391]: Accepted password for deploy from 192.0.2.66 port 51877 ssh2
Dec 14 02:21:03 web01 sudo: deploy : TTY=pts/0 ; PWD=/tmp ; USER=root ; COMMAND=/bin/bash
```

La historia: una IP prueba usuarios que no existen, **acierta** con `deploy` y dos minutos después esa cuenta abre una consola como root. Eso ya no es un intento, es un compromiso.

## Los comandos que resuelven casi todo

| Comando | Para qué | Ejemplo |
|---|---|---|
| `grep` | Filtrar líneas | `grep -i "failed" auth.log` |
| `grep -v` | Excluir | `grep -v "10.20."` |
| `awk` | Tomar una columna | `awk '{print $1}'` |
| `cut` | Tomar un campo por separador | `cut -d: -f1 /etc/passwd` |
| `sort` y `uniq -c` | Contar repetidos | `sort \| uniq -c \| sort -rn` |
| `head`, `tail -f` | Primeras líneas, seguir en vivo | `tail -f access.log` |
| `wc -l` | Contar líneas | `grep 404 access.log \| wc -l` |

## La cadena que debes saber de memoria

```bash
# ¿Qué IP falla más por SSH?
grep "Failed password" /var/log/auth.log \
  | grep -oE "from [0-9.]+" \
  | sort | uniq -c | sort -rn | head
```

1. Filtra los fallos.
2. Extrae solo la parte de la IP.
3. Ordena, porque `uniq` solo junta líneas **contiguas**.
4. Cuenta y ordena de mayor a menor.

:::entrevista ¿Cómo sabes si una fuerza bruta por SSH tuvo éxito?
Identifico la IP con más fallos y busco `Accepted` **desde esa misma IP**. Si aparece, anoto usuario y hora, y reviso qué hizo después: `sudo`, usuarios nuevos, claves agregadas en `authorized_keys`, cron y conexiones salientes. Si no aparece, bloqueo la IP y recomiendo clave pública en lugar de contraseña.
:::

:::ojo Los registros locales se pueden borrar
Quien tiene root puede editarlos. Por eso se envían **en tiempo real** a un servidor externo o al SIEM. Un salto de horas sin ninguna línea también es evidencia.
:::

## Endurecer SSH

```text
# /etc/ssh/sshd_config
PermitRootLogin no
PasswordAuthentication no
AllowUsers deploy analista
MaxAuthTries 3
```

:::quiz
? ¿Por qué se usa `sort` antes de `uniq -c`?
- Para que se vea mejor
+ Porque `uniq` solo agrupa líneas repetidas que están juntas
- Porque `uniq` no lee archivos
- Para eliminar espacios
= Sin ordenar, los repetidos separados se contarían por partes.

? ¿Qué línea indica que un atacante logró entrar por SSH?
- `Failed password for root`
- `Connection closed by 192.0.2.66`
+ `Accepted password for deploy from 192.0.2.66`
- `Invalid user admin`
= *Accepted* confirma una autenticación correcta.

? ¿Qué comando muestra los inicios de sesión fallidos guardados en `btmp`?
- `last`
+ `lastb`
- `who`
- `w`
= `last` lee `wtmp`, con las sesiones correctas.

? En un servidor RHEL, ¿dónde están los eventos de SSH?
- `/var/log/auth.log`
+ `/var/log/secure`
- `/var/log/ssh.log`
- `/etc/ssh/log`
= `auth.log` es propio de Debian y Ubuntu.
:::
