---
titulo: Puertos y servicios
resumen: Los que debes saber de memoria, por qué importan y cuáles nunca deben verse desde internet.
---
Un puerto es un número de 16 bits que identifica a un servicio dentro de un equipo. En una entrevista de SOC te preguntarán varios de golpe: conviene que salgan sin pensar.

## Rangos

| Rango | Nombre | Uso |
|---|---|---|
| 0 – 1023 | Bien conocidos | Servicios estándar. En Linux requieren privilegios para escuchar |
| 1024 – 49151 | Registrados | Aplicaciones: 3389, 3306, 8080 |
| 49152 – 65535 | Dinámicos o efímeros | Puerto de origen de las conexiones salientes |

Windows usa el rango 49152 – 65535 para salir. Linux suele usar 32768 – 60999.

:::dato Quién es el cliente
El puerto alto suele ser el **cliente** y el bajo el **servicio**. En `10.1.1.5:51544 → 203.0.113.9:443`, el equipo 10.1.1.5 inició una conexión web.
:::

## Los imprescindibles

Filtra por nombre, número o grupo. La misma tabla está siempre a mano en [Consulta](#/consulta/puertos).

@@widget puertos

## Pares que se confunden

- **FTP 21** no cifra. **SFTP 22** va dentro de SSH. **FTPS 990** es FTP con TLS. SFTP y FTPS no son lo mismo.
- **LDAP 389** en claro o con StartTLS, **LDAPS 636** cifrado.
- **SMTP 25** entre servidores, **587** para que un cliente envíe autenticado, **465** con TLS desde el inicio.
- **SNMP 161** para consultar, **162** para recibir avisos (*traps*).
- **Kerberos 88** autentica, **LDAP 389** consulta el directorio, **SMB 445** comparte archivos.

## Los que no deben mirar a internet

**RDP 3389**, **SMB 445**, **Telnet 23**, **bases de datos** (1433, 1521, 3306, 5432, 27017), **Redis 6379**, **Elasticsearch 9200**, **Docker 2375** y **WinRM 5985/5986**. Se publican detrás de una VPN con MFA o de un acceso de confianza cero.

:::entrevista ¿Qué harías si ves el 3389 abierto a internet?
Es de las primeras puertas que prueban los grupos de ransomware. Confirmo desde fuera que realmente responde y a quién pertenece el servidor. Reviso los registros: **4625** masivos, **4624 tipo 10** desde IP extrañas y usuarios creados hace poco, por si ya entraron.

Después recomiendo cerrarlo y dejar el acceso por **VPN con MFA**, con NLA activo y bloqueo por intentos fallidos. Lo registro como hallazgo de riesgo alto aunque no encuentre abuso.
:::

:::ojo Puerto no es lo mismo que protocolo
Que algo salga por el 443 no prueba que sea HTTPS. El malware lo usa porque casi siempre está permitido. Los firewalls de nueva generación identifican la aplicación por su contenido, no por el número.
:::

:::quiz
? ¿Qué servicio usa el puerto 445?
- RDP
+ SMB
- LDAPS
- Kerberos
= SMB sobre TCP. Es clave para el movimiento lateral en Windows.

? ¿Qué puerto usa Kerberos?
- 53
+ 88
- 389
- 636
= 389 y 636 son LDAP y LDAPS.

? ¿Cuál es la forma correcta de describir SFTP?
- FTP con un certificado TLS
+ Transferencia de archivos dentro de SSH, por el puerto 22
- FTP por el puerto 990
- Lo mismo que FTPS
= FTPS es FTP con TLS. SFTP es otro protocolo que viaja dentro de SSH.

? Un cliente de correo envía mensajes con autenticación. ¿Qué puerto es el recomendado?
- 25
- 110
- 143
+ 587
= 25 es para entrega entre servidores. 110 y 143 son para recibir.

? ¿Qué puerto usa Syslog tradicional?
- UDP 161
+ UDP 514
- TCP 9997
- UDP 123
= 6514 es la versión sobre TLS. 9997 lo usan los *forwarders* de Splunk.

? En `10.1.1.5:51544 → 198.51.100.9:22`, ¿qué ocurre?
- 198.51.100.9 entra por SSH a 10.1.1.5
+ 10.1.1.5 inicia una sesión SSH hacia 198.51.100.9
- 10.1.1.5 ofrece un servicio en el 51544
- Es una respuesta DNS
= El puerto alto es el origen del cliente y el 22 es el servicio de destino.
:::
