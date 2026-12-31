---
titulo: Ataques a contraseñas
resumen: Fuerza bruta, spraying y stuffing. Se parecen, pero en los registros son muy distintos.
---
Diferenciar estos ataques es una pregunta casi segura en una entrevista de SOC nivel 1. La clave está en **cuántas cuentas y cuántas claves** aparecen.

## En línea: contra el servicio

| Ataque | Cuentas | Claves | Cómo se ve |
|---|---|---|---|
| **Fuerza bruta** | Una o pocas | Muchísimas | Cientos de fallos del mismo usuario |
| **Diccionario** | Una o pocas | Una lista | Igual que el anterior |
| **Password spraying** | **Muchas** | Una o dos | Un fallo por usuario, muchos usuarios, misma IP |
| **Credential stuffing** | Muchas | Pares ya filtrados | Muchos usuarios, muchas IP, algunos aciertos |

El **spraying** evita el bloqueo de cuentas: prueba `Verano2026!` una vez en cada usuario y espera.

:::entrevista ¿Cómo distingues un spraying de una fuerza bruta en el SIEM?
Agrupo los fallos por IP de origen y cuento **usuarios distintos**. Si hay 300 fallos y un solo usuario, es fuerza bruta. Si hay 300 fallos repartidos en 280 usuarios, es spraying. Después busco lo que importa de verdad: **¿hubo un ingreso correcto desde esa misma IP?** Un 4624 después de muchos 4625 cambia la prioridad de media a alta.
:::

```spl
index=windows EventCode=4625
| stats count as fallos, dc(user) as usuarios by src_ip
| where fallos > 20
| sort - usuarios
```

## Fuera de línea: contra el hash

Si el atacante ya robó los hashes, prueba claves en su propio equipo, sin límite ni registros.

- **Diccionario con reglas**: palabras más variaciones (`P@ssw0rd2026`).
- **Tablas arcoíris**: hashes precalculados. La **sal** las inutiliza.
- **Herramientas**: Hashcat y John the Ripper.

Lo que cambia la dificultad es el algoritmo: un hash NTLM cae rápido, uno de Argon2 cuesta muchísimo.

## Sin conocer la clave

- **Pass the Hash** (T1550.002): se autentica con el hash NTLM, sin descifrarlo.
- **Pass the Ticket** (T1550.003): reutiliza un ticket Kerberos robado.
- **Robo de cookie de sesión** (T1539): se salta clave y MFA.

## Defensas

1. **MFA**, de preferencia resistente al phishing.
2. Contraseñas **largas** antes que complicadas, revisadas contra listas filtradas.
3. **Bloqueo o demora** progresiva tras varios fallos.
4. No reutilizar claves: gestor de contraseñas.
5. **LAPS**: una clave de administrador local distinta en cada equipo.
6. Alertas por patrón, no solo por cantidad.

:::ojo Un falso positivo muy común
Una cuenta de servicio que falla cada pocos minutos, siempre desde el mismo servidor interno, casi nunca es un ataque: alguien cambió su clave y no actualizó la tarea. Confírmalo con el responsable y ciérralo documentado.
:::

:::quiz
? Ves 400 fallos de inicio en 10 minutos desde una IP, repartidos en 390 usuarios. ¿Qué es?
- Fuerza bruta
+ Password spraying
- Pass the Hash
- Un error de configuración
= Muchos usuarios con muy pocos intentos cada uno.

? ¿Qué ataque usa pares de usuario y contraseña robados de otro sitio?
- Diccionario
- Tablas arcoíris
+ Credential stuffing
- Spraying
= Funciona porque la gente reutiliza contraseñas.

? Tras una fuerza bruta contra un servidor, ¿qué dato cambia la prioridad?
- El país de la IP
- La cantidad exacta de intentos
+ Un inicio de sesión correcto desde esa misma IP
- El sistema operativo
= Un acceso correcto convierte un intento en un posible compromiso.

? `svc_backup` falla cada 15 minutos desde el servidor de respaldos desde que cambiaron su clave. ¿Qué es lo más probable?
+ Una tarea con la contraseña antigua
- Spraying
- Kerberoasting
- Un infostealer
= Un origen interno conocido, un único usuario y un ritmo regular apuntan a un falso positivo por configuración.
:::
