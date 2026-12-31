---
titulo: DNS y DHCP
resumen: Dos servicios que todos usan, que nadie mira y que cuentan media investigación.
---
Si solo pudieras quedarte con dos registros en una investigación de red, estos serían buenos candidatos: **DNS** dice a dónde quiso ir un equipo y **DHCP** dice qué equipo era.

## Cómo resuelve un nombre

1. El equipo mira su **caché** y el archivo `hosts`.
2. Pregunta a su **DNS recursivo**, normalmente el controlador de dominio o el del proveedor.
3. El recursivo pregunta a la **raíz**, que responde quién atiende `.com`.
4. Pregunta al servidor del **TLD**, que responde quién atiende `ejemplo.com`.
5. Pregunta al **autoritativo**, que da la respuesta final.
6. El recursivo guarda el resultado durante el **TTL** y contesta.

DNS usa **UDP 53**. Pasa a **TCP 53** en transferencias de zona y respuestas grandes.

## Registros

| Tipo | Contiene |
|---|---|
| **A** / **AAAA** | IPv4 / IPv6 de un nombre |
| **CNAME** | Alias hacia otro nombre |
| **MX** | Servidores de correo |
| **TXT** | Texto: SPF, DKIM, DMARC, verificaciones |
| **NS** | Servidores autoritativos |
| **SOA** | Datos de administración de la zona |
| **PTR** | De IP a nombre |
| **SRV** | Ubicación de servicios. Active Directory depende de ellos |

## DNS cifrado

- **DNS sobre TLS (DoT)**: puerto 853.
- **DNS sobre HTTPS (DoH)**: puerto 443, mezclado con la web. Puede saltarse el filtro corporativo.
- **DNSSEC** firma las respuestas: garantiza que son **auténticas**, pero no las cifra.

## Señales de abuso

| Técnica | Cómo se ve |
|---|---|
| **Túnel DNS** | Subdominios largos y aleatorios, miles de consultas a un dominio, muchos TXT o NULL |
| **DGA** | Un equipo pide muchos nombres sin sentido y casi todos responden NXDOMAIN |
| **Dominio recién creado** | Registrado hace pocos días y consultado por un solo equipo |
| **Fast flux** | Un nombre que cambia de IP a cada rato |
| **Envenenamiento** | Un nombre conocido apunta a una IP extraña |

:::entrevista ¿Cómo detectarías exfiltración por DNS?
Busco **cantidad, longitud y variedad**. Un equipo que hace miles de consultas a un solo dominio, con subdominios de más de 40 o 50 caracteres que parecen aleatorios y tipos poco comunes como TXT, es muy sospechoso.

En el SIEM agrupo por equipo y dominio raíz, y cuento subdominios distintos. Descarto casos legítimos, porque antivirus y CDN también generan nombres largos. Si se confirma, aíslo el equipo, bloqueo el dominio y reviso qué proceso hacía las consultas. Es **T1071.004** para comando y control, y **T1048** si saca datos.
:::

## DHCP: el proceso DORA

| Paso | Mensaje | Quién lo envía |
|---|---|---|
| **D** | Discover: «¿hay algún servidor?» | Cliente, en broadcast |
| **O** | Offer: «te ofrezco 10.1.1.50» | Servidor |
| **R** | Request: «la acepto» | Cliente, en broadcast |
| **A** | Acknowledge: «es tuya por 8 horas» | Servidor |

El servidor escucha en **UDP 67** y el cliente en **UDP 68**. Además de la IP entrega máscara, puerta de enlace (opción 3) y DNS (opción 6).

:::ojo La IP no es el equipo
Con DHCP, la `10.1.1.50` de hoy puede haber sido de otra laptop ayer. Antes de acusar a alguien, revisa a quién estaba asignada **a esa hora**.
:::

:::quiz
? ¿Cuál es el orden del proceso DHCP?
- Request, Offer, Discover, Acknowledge
+ Discover, Offer, Request, Acknowledge
- Discover, Request, Offer, Acknowledge
- Offer, Discover, Acknowledge, Request
= Se recuerda como DORA.

? ¿Qué registro DNS indica qué servidores reciben el correo de un dominio?
- A
- TXT
+ MX
- PTR
= MX apunta a los servidores de correo. SPF y DMARC se publican en TXT.

? Un equipo consulta cientos de nombres aleatorios y casi todos dan NXDOMAIN. ¿Qué sugiere?
- Un servidor DNS lento
+ Malware con algoritmo de generación de dominios (DGA)
- Una transferencia de zona
- DNSSEC mal configurado
= El malware prueba muchos dominios hasta dar con el que su operador registró.

? ¿Qué garantiza DNSSEC?
- Que nadie vea las consultas
+ Que la respuesta es auténtica y no fue alterada
- Que el dominio no es malicioso
- Que la resolución es más rápida
= DNSSEC firma, no cifra. La privacidad la dan DoT y DoH.

? ¿Cuándo usa DNS el puerto TCP 53?
- Nunca
- Solo con IPv6
+ En transferencias de zona y respuestas grandes
- En toda consulta a internet
= Una transferencia de zona solicitada desde un equipo cualquiera es un intento de reconocimiento.
:::
