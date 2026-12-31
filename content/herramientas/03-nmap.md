---
titulo: Nmap
resumen: Qué hace cada opción, cómo leer el resultado y cómo se ve un escaneo desde la defensa.
---
Nmap descubre equipos, puertos y servicios. Para un analista tiene dos caras: usarlo para **inventariar** y reconocerlo cuando lo usan **contra ti**.

:::ojo Primero el permiso
Escanea solo tu red o sistemas con autorización por escrito. En Perú, el acceso no autorizado está penado por la Ley N.º 30096. Para practicar existe `scanme.nmap.org`, que el proyecto ofrece para pruebas moderadas.
:::

## Opciones que debes conocer

| Opción | Hace |
|---|---|
| `-sn` | Solo descubre qué equipos están activos |
| `-sS` | SYN: no completa el saludo. Necesita privilegios |
| `-sT` | Conexión completa. Es la que usa sin privilegios |
| `-sU` | UDP. Lento |
| `-sV` | Versión de cada servicio |
| `-O` | Intenta adivinar el sistema operativo |
| `-sC` | Scripts por defecto |
| `-A` | Agrupa `-sV`, `-O`, `-sC` y traceroute |
| `-p 22,80` / `-p-` | Puertos elegidos / los 65535 |
| `-Pn` | No hace ping antes: asume que está activo |
| `-T0` a `-T5` | De muy lento a muy agresivo. Normal es `-T3` |
| `-oA nombre` | Guarda en los tres formatos |

Sin indicar puertos, revisa los **1000 más comunes**, no todos.

## Leer un resultado

```text
$ nmap -sS -sV 10.20.5.30

PORT     STATE    SERVICE       VERSION
22/tcp   open     ssh           OpenSSH 8.2p1 Ubuntu
80/tcp   open     http          nginx 1.18.0
443/tcp  closed   https
3306/tcp open     mysql         MySQL 5.7.33
8080/tcp filtered http-proxy
```

- **open**: hay un servicio.
- **closed**: el equipo responde, pero nadie escucha.
- **filtered**: un firewall descarta. Nmap no sabe si está abierto.

**Lo que un analista comenta**: MySQL no debería estar expuesto a la red de usuarios, y tanto MySQL 5.7 como esa versión de nginx son antiguas. Dos recomendaciones concretas.

:::entrevista ¿Qué diferencia hay entre `-sS` y `-sT`?
`-sS` envía SYN y, al recibir SYN-ACK, corta con RST: **no completa** la conexión. Es más rápido y la aplicación normalmente no lo registra, pero requiere privilegios. `-sT` usa la conexión completa del sistema operativo, no necesita privilegios y queda en los registros del servicio. Ambos son visibles para un firewall o un IDS.
:::

## Detectar un escaneo

- Una IP que toca **muchos puertos** de un equipo, o un puerto en **muchos equipos**, en poco tiempo.
- Muchos SYN con pocas conexiones completadas.
- Muchos RST o denegados en el firewall.

```spl
index=firewall action=deny
| stats dc(dstport) as puertos, dc(dstip) as equipos by srcip
| where puertos > 50 OR equipos > 50
```

Antes de alarmarte, revisa si la IP es la del **escáner autorizado** y si la hora coincide con su programación.

:::quiz
? ¿Cuántos puertos TCP revisa Nmap si no indicas nada?
- 100
+ 1000
- 1024
- 65535
= Son los 1000 más frecuentes. Para todos se usa `-p-`.

? ¿Qué significa el estado `filtered`?
- El puerto está abierto
- El puerto está cerrado
+ Un filtro impide saber si está abierto
- El equipo no existe
= No hubo respuesta o llegó un ICMP de prohibido.

? Un servidor no responde ping, pero sabes que está encendido. ¿Qué opción usas?
- `-sn`
+ `-Pn`
- `-O`
- `-T0`
= Evita la fase de descubrimiento y escanea directamente.

? ¿Qué opción identifica la versión de los servicios?
- `-sS`
- `-O`
+ `-sV`
- `-p-`
= `-O` intenta identificar el sistema operativo.
:::
