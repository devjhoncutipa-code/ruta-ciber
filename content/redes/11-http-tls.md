---
titulo: HTTP, HTTPS y TLS
resumen: Leer una petición web, entender los códigos y saber qué ves cuando va cifrada.
---
La mayor parte del tráfico corporativo es web, incluido el de los atacantes. Saber leer una petición te deja distinguir un usuario de un ataque.

## Anatomía de una petición

```http
POST /login HTTP/1.1
Host: portal.quilla.example
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)
Referer: https://portal.quilla.example/
Cookie: sesion=8f3a…
Content-Type: application/x-www-form-urlencoded

usuario=mrojas&clave=…
```

- **Método**: `GET` pide, `POST` envía, `PUT` reemplaza, `DELETE` borra, `HEAD` pide solo cabeceras, `OPTIONS` pregunta qué se permite.
- **User-Agent**: el programa que dice ser. `sqlmap`, `Nikto`, `curl` o `python-requests` llaman la atención. Se falsifica fácil.
- **Referer**: desde qué página vino.
- **X-Forwarded-For**: IP real del cliente cuando hay proxy o balanceador.

## Códigos de respuesta

| Código | Significado | Lectura en el SOC |
|---|---|---|
| **200** | Correcto | Si acompaña a un ataque, puede haber funcionado |
| **301 / 302** | Redirección | Cadenas largas aparecen en phishing |
| **400** | Petición mal formada | Fuzzing |
| **401** | Falta autenticarse | Muchos seguidos: fuerza bruta |
| **403** | Prohibido | El WAF o los permisos lo frenaron |
| **404** | No existe | Muchos seguidos: enumeración de rutas |
| **429** | Demasiadas peticiones | Actuó el límite de tasa |
| **500** | Error del servidor | Tras un payload raro, puede indicar inyección |
| **502 / 503 / 504** | Falla del servidor de atrás o saturación | Caída o posible DoS |

:::entrevista Ves 500 respuestas 404 y luego un 200 en `/backup.zip`, desde la misma IP. ¿Qué pasó?
Alguien **enumeró rutas** con una herramienta tipo gobuster y encontró un respaldo expuesto. El 200 es lo grave: probablemente lo descargó. Reviso el tamaño de la respuesta para confirmarlo, qué contenía el archivo, si hay más accesos de esa IP y si aparecen credenciales que haya que cambiar. Pido retirar el archivo y bloquear la IP, y escalo como **posible fuga de datos**, no como simple escaneo.
:::

## Qué hace TLS

TLS da tres garantías: **confidencialidad** (cifra), **integridad** (detecta cambios) y **autenticidad** (el certificado prueba quién es el servidor).

1. **Client Hello**: versiones y cifrados que acepta, más el nombre del sitio (SNI).
2. **Server Hello**: cifrado elegido y certificado.
3. **Acuerdo de claves** con Diffie-Hellman de curva elíptica.
4. **Datos cifrados** con una clave simétrica, como AES-GCM.

**TLS 1.3** hace el saludo en una ida y vuelta, en lugar de dos, y eliminó los algoritmos débiles. **SSL, TLS 1.0 y 1.1** están obsoletos.

:::entrevista ¿Por qué TLS usa cifrado asimétrico y simétrico a la vez?
El asimétrico resuelve el problema de **ponerse de acuerdo** con alguien que no conoces, pero es lento. El simétrico es muy rápido, pero ambos necesitan la misma clave. TLS usa el asimétrico para autenticar y acordar la clave de sesión, y el simétrico para cifrar los datos.
:::

## Qué ves cuando el tráfico va cifrado

Aunque no puedas leer el contenido, queda visible:

- IP, puerto, volumen, duración y **ritmo** de las conexiones.
- El **SNI**, salvo que el sitio use ECH.
- El certificado en TLS 1.2. En 1.3 viaja cifrado.
- La **huella JA3 o JA4** del cliente: un resumen de cómo saluda. El mismo malware suele saludar igual aunque cambie de IP. JA3S es la del servidor.

Para ver el contenido, el firewall o proxy hace **inspección TLS**: descifra, revisa y vuelve a cifrar con un certificado de la empresa. Se excluyen banca y salud por privacidad.

:::ojo El candado no significa «sitio seguro»
Significa que la conexión va cifrada hasta ese sitio. Un phishing también tiene candado, porque el certificado es gratuito.
:::

:::practica Recorre una visita completa
[El viaje de un paquete](#/practica/viaje) muestra todo lo que ocurre al escribir una dirección: DNS, ARP, TCP, TLS y HTTP.
:::

:::quiz
? ¿Qué código HTTP indica que falta autenticarse?
+ 401
- 403
- 404
- 500
= 401 es «no te has autenticado». 403 es «sé quién eres, o no me importa, pero no puedes entrar».

? ¿Qué parte de una conexión TLS 1.3 sigue visible para el firewall sin descifrar?
- La URL completa
- El certificado del servidor
+ El SNI, si no usa ECH
- El cuerpo de la petición
= En TLS 1.3 el certificado viaja cifrado. El SNI va en el Client Hello, en claro salvo que haya ECH.

? ¿Para qué usa TLS el cifrado asimétrico?
- Para cifrar todos los datos
+ Para autenticar y acordar la clave de sesión
- Para comprimir
- Para numerar los paquetes
= Los datos se cifran con una clave simétrica, que es mucho más rápida.

? ¿Qué identifica una huella JA3 o JA4?
- Al usuario
- Al dominio
+ La forma en que un cliente inicia TLS
- Al certificado
= Permite reconocer una herramienta o malware por su saludo TLS, aunque cambie de IP o dominio.

? En el registro web ves `User-Agent: sqlmap/1.8`. ¿Qué haces primero?
- Ignorarlo, porque se puede falsificar
- Apagar el servidor
+ Revisar qué respondió el servidor a esas peticiones
- Cambiar el certificado
= El intento ya es claro. Lo urgente es saber si funcionó: códigos 200, tamaños anormales o errores 500.
:::
