---
titulo: Active Directory y Kerberos
resumen: Cómo autentica un dominio de Windows y qué rastro dejan los ataques más comunes.
---
La mayoría de las empresas medianas y grandes administra sus equipos y usuarios con Active Directory. Quien controla el dominio controla la empresa, y por eso es el objetivo de casi todo ransomware.

## Las piezas

- **Dominio**: conjunto de usuarios y equipos con una administración común.
- **Controlador de dominio (DC)**: el servidor que autentica. Guarda la base `NTDS.dit` con todos los hashes.
- **OU**: carpeta para organizar objetos y aplicar políticas.
- **GPO**: configuración que se aplica en masa.
- **LDAP**: protocolo para consultar el directorio.
- **Domain Admins**: control total. Debería tener muy pocos miembros.

## Kerberos en tres pasos

1. **Me identifico** (AS): el cliente demuestra quién es y el DC le entrega un **TGT**, su pase del día. *Evento 4768.*
2. **Pido una entrada** (TGS): con el TGT pide un ticket para un servicio concreto. *Evento 4769.*
3. **Entro al servicio** (AP): presenta el ticket al servidor. *Evento 4624 en ese servidor.*

La contraseña nunca viaja por la red. Los relojes deben coincidir: por defecto se tolera una diferencia de **5 minutos**.

**NTLM** es el método antiguo, por desafío y respuesta. Se usa cuando Kerberos no puede, por ejemplo al conectarse por IP. *Evento 4776.* Microsoft lo está retirando.

:::entrevista Explícame Kerberos de forma sencilla
Es como un festival. En la entrada muestro mi documento y recibo una **pulsera**, que es el TGT. Con ella, en cada escenario pido una **entrada específica**, el ticket de servicio, sin volver a mostrar el documento. Quien reparte pulseras y entradas es el controlador de dominio.

Si alguien roba mi pulsera, entra como si fuera yo: es un *Pass the Ticket*. Y si roba el molde para fabricarlas, que es la clave de la cuenta **krbtgt**, puede crear las que quiera: es un *Golden Ticket*.
:::

## Ataques y su rastro

| Ataque | Qué hace | Qué buscar | Técnica |
|---|---|---|---|
| **Kerberoasting** | Pide tickets de cuentas de servicio y los descifra fuera de línea | Muchos 4769 de un usuario para servicios distintos en poco tiempo, sobre todo con cifrado `0x17` | T1558.003 |
| **AS-REP Roasting** | Lo mismo con cuentas sin preautenticación | 4768 con tipo de preautenticación 0 | T1558.004 |
| **Pass the Hash** | Usa el hash NTLM sin conocer la clave | 4624 tipo 3 con NTLM desde un equipo inusual | T1550.002 |
| **DCSync** | Se hace pasar por un DC y pide los hashes | 4662 con permisos de replicación, desde una cuenta que no es un DC | T1003.006 |
| **Golden Ticket** | Fabrica TGT con la clave de `krbtgt` | 4769 sin un 4768 previo | T1558.001 |

:::ojo RC4 ya no es lo normal
Durante años se enseñó a detectar Kerberoasting buscando el cifrado `0x17` (RC4). En **2026** Microsoft cambió el valor predeterminado de los controladores de dominio a **AES** para las cuentas sin configuración explícita. En un dominio actualizado, un `0x17` llama mucho más la atención. Pero no dependas solo de él: un atacante también puede pedir tickets AES, así que cuenta **cuántos servicios distintos** pide cada usuario.
:::

## Reconocimiento dentro del dominio

- `net group "Domain Admins" /domain`, `nltest /dclist:`, `whoami /all`.
- Muchas consultas LDAP desde una estación de trabajo: así trabaja **BloodHound**, que dibuja el camino más corto hacia administrador.

## Defensas

1. Separar niveles: un administrador de dominio **nunca** inicia sesión en una estación de trabajo.
2. **LAPS**: clave de administrador local distinta por equipo.
3. **gMSA**: cuentas de servicio con clave larga que rota sola. Anula el Kerberoasting.
4. Exigir firma SMB y LDAP, y reducir NTLM.
5. Cambiar la clave de `krbtgt` **dos veces** si hubo compromiso.

:::quiz
? ¿Qué evento registra la entrega de un ticket de servicio (TGS)?
- 4768
+ 4769
- 4771
- 4776
= 4768 es el TGT, 4771 el fallo de preautenticación y 4776 la validación NTLM.

? Un usuario pide en dos minutos tickets para 25 cuentas de servicio distintas. ¿Qué sospechas?
- Un error de DNS
+ Kerberoasting
- Un cambio de contraseña
- Golden Ticket
= Luego intentará descifrar esos tickets sin conexión para obtener las claves de las cuentas de servicio.

? ¿Qué cuenta se compromete para fabricar un Golden Ticket?
- Administrator
- Guest
+ krbtgt
- SYSTEM
= Su clave firma todos los TGT del dominio. Por eso se cambia dos veces tras un incidente.

? ¿Qué medida reduce mejor el riesgo de Kerberoasting?
- Desactivar DNS
- Usar SMBv1
+ Cuentas de servicio gestionadas (gMSA) con claves largas que rotan
- Aumentar el tiempo de vida del TGT
= Con claves largas y aleatorias, descifrar el ticket deja de ser viable.

? ¿Por qué se usa NTLM cuando accedes a `\\10.1.1.20\datos` por IP?
- Porque la IP es más rápida
+ Porque Kerberos necesita un nombre de servicio y con IP no lo tiene
- Porque SMB no admite Kerberos
- Porque el DC está apagado
= Kerberos pide el ticket para un nombre (SPN). Al usar IP, Windows recurre a NTLM.
:::
