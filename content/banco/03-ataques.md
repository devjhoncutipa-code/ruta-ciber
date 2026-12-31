---
titulo: Ataques y amenazas
---
## ¿Qué tipos de malware conoces?
@ nivel: basico | leccion: fundamentos/malware

Los distingo por lo que hacen: el **virus** se adjunta a un archivo, el **gusano** se propaga solo, el **troyano** se disfraza de algo útil, el **ransomware** cifra y extorsiona, el **spyware** o *infostealer* roba información, el **rootkit** se esconde en el sistema y una **botnet** controla muchos equipos. En la práctica se combinan: un correo trae un cargador, que instala un *infostealer*, y con esas claves entra el ransomware.

- [ ] Al menos cinco tipos bien diferenciados
- [ ] Gusano se propaga solo, virus necesita un archivo
- [ ] Explica que suelen encadenarse

## ¿Qué diferencia hay entre fuerza bruta, password spraying y credential stuffing?
@ nivel: basico | leccion: fundamentos/ataques-contrasenas

**Fuerza bruta**: muchas claves contra una cuenta. **Spraying**: una o pocas claves comunes contra **muchas** cuentas, para no bloquear ninguna. **Credential stuffing**: pares de usuario y clave filtrados de otro sitio. En los registros se ven distintos: muchos fallos en un usuario, un fallo en cada uno de muchos, o intentos con usuarios válidos y una tasa de acierto más alta.

- [ ] Las tres definiciones
- [ ] El spraying evita el bloqueo de cuentas
- [ ] Cómo se ve cada una en los registros

## ¿Qué es el phishing y qué variantes conoces?
@ nivel: basico | leccion: fundamentos/ingenieria-social

Es un engaño para que alguien entregue datos o ejecute algo. El **spear phishing** se dirige a una persona concreta, el **whaling** a directivos, el **smishing** llega por SMS, el **vishing** por llamada y el **quishing** usa códigos QR. El **BEC** suplanta a un proveedor o jefe para desviar pagos y muchas veces no trae enlaces ni adjuntos, por eso pasa los filtros.

- [ ] Definición y al menos tres variantes
- [ ] Spear phishing es dirigido
- [ ] BEC puede no tener enlaces ni adjuntos

## Explica la inyección SQL y cómo se previene
@ nivel: medio | leccion: fundamentos/ataques-web

Ocurre cuando una aplicación mezcla lo que escribe el usuario con la consulta a la base de datos, y ese texto cambia la consulta. Permite saltar un inicio de sesión, leer tablas o modificarlas. Se previene con **consultas parametrizadas**; la validación, el mínimo privilegio en la base y el WAF son capas adicionales. En los registros busco comillas, `UNION`, `OR 1=1` y respuestas de tamaño anormal.

- [ ] La entrada del usuario altera la consulta
- [ ] Consultas parametrizadas como solución principal
- [ ] Una señal en los registros

## ¿Qué es XSS y qué tipos hay?
@ nivel: medio | leccion: fundamentos/ataques-web

Es lograr que el navegador de **otra persona** ejecute código del atacante dentro de un sitio legítimo. **Reflejado**: viaja en el enlace. **Almacenado**: queda guardado, por ejemplo en un comentario, y afecta a todos los que lo ven. **Basado en DOM**: ocurre solo en el navegador. Puede robar la sesión. Se previene **codificando la salida**, con una política CSP y cookies `HttpOnly`.

- [ ] Se ejecuta en el navegador de la víctima
- [ ] Reflejado, almacenado y DOM
- [ ] Codificar la salida y CSP

## ¿Qué es un ataque DDoS y cómo respondes?
@ nivel: medio | leccion: fundamentos/ataques-red

Es saturar un servicio desde muchos orígenes. Puede ser de **volumen** (amplificación DNS o NTP), de **protocolo** (SYN flood) o de **aplicación** (miles de peticiones HTTP costosas). Primero confirmo que no sea tráfico legítimo por una campaña. Después activo la protección del proveedor o CDN, aplico límites de tasa y filtro por patrón. Y me mantengo atento, porque puede ser una **distracción**.

- [ ] Tres categorías
- [ ] La mitigación grande se hace en el proveedor
- [ ] Descarta tráfico legítimo o una distracción

## ¿Cómo actúa un ransomware moderno?
@ nivel: medio | leccion: fundamentos/malware

No llega y cifra de inmediato. Suele entrar por **VPN o RDP con credenciales robadas**, phishing o una vulnerabilidad expuesta. Luego el atacante explora, sube privilegios, se mueve lateralmente, **roba datos** y **destruye las copias de seguridad**. El cifrado es el final. Por eso hay horas o días para detectarlo antes, y la extorsión es doble: por los archivos y por publicar los datos.

- [ ] Vías de entrada habituales
- [ ] Movimiento lateral y exfiltración antes de cifrar
- [ ] Ataca copias de seguridad
- [ ] Doble extorsión

## ¿Qué es el movimiento lateral?
@ nivel: medio | leccion: soc/mitre-attack

Es pasar de un equipo comprometido a otros para llegar a algo más valioso. Se hace con herramientas normales: RDP, SMB, PsExec, WMI, WinRM. Lo detecto con inicios de sesión **tipo 3 o 10 entre estaciones de trabajo**, que casi nunca deberían hablarse entre sí, servicios nuevos (7045) y una cuenta que entra a muchos equipos en poco tiempo. Se frena con segmentación y claves de administrador local distintas en cada equipo.

- [ ] Pasar de un equipo a otro
- [ ] Usa RDP, SMB, WMI o PsExec
- [ ] Cómo detectarlo en registros
- [ ] Cómo limitarlo

## ¿Qué es Kerberoasting?
@ nivel: avanzado | leccion: sistemas/active-directory

Cualquier usuario del dominio puede pedir un ticket de servicio para una cuenta con SPN. Ese ticket va cifrado con una clave derivada de la contraseña de la cuenta, así que el atacante se lo lleva y la **adivina sin conexión**. Se detecta con muchos **4769** de un mismo usuario en poco tiempo, sobre todo con cifrado **RC4 (0x17)**. Se previene con cuentas de servicio administradas (gMSA), claves largas y AES.

- [ ] Pide tickets de cuentas con SPN
- [ ] Descifra la clave sin conexión
- [ ] Evento 4769 y cifrado RC4
- [ ] gMSA o claves largas

## ¿Qué es un ataque de intermediario?
@ nivel: basico | leccion: fundamentos/ataques-red

El atacante se coloca **entre dos partes** para leer o modificar lo que se envían. En una red local se hace con ARP spoofing o un punto de acceso wifi falso; en internet, con páginas que retransmiten el inicio de sesión para robar la cookie, incluso con MFA. Se previene con TLS bien validado, HSTS, 802.1X, inspección ARP y MFA resistente al phishing.

- [ ] Se ubica entre dos partes
- [ ] Un ejemplo de cómo se logra
- [ ] Dos defensas

## ¿Qué significa «vivir de la tierra» (living off the land)?
@ nivel: medio | leccion: sistemas/sysmon-powershell

Que el atacante use **herramientas legítimas que ya están en el equipo**, como PowerShell, WMI, `certutil` o tareas programadas, en lugar de traer malware. El antivirus no las bloquea porque son de Microsoft. Por eso no basta con mirar el nombre del programa: hay que ver **línea de comandos, proceso padre, usuario y horario**. PowerShell no es sospechoso; PowerShell lanzado por Word, sí.

- [ ] Uso de herramientas legítimas del sistema
- [ ] Evade el antivirus por firma
- [ ] Detectar por contexto: padre, línea de comandos, usuario

## ¿Qué es una vulnerabilidad de día cero?
@ nivel: basico | leccion: fundamentos/vulnerabilidades

Es una falla que se aprovecha **antes de que exista un parche**. No la puedo corregir, pero sí **reducir el daño**: segmentar, limitar la exposición, aplicar mitigaciones del fabricante y detectar por **comportamiento**. En la práctica, la mayoría de los ataques usa fallas que ya tenían parche, así que mantener las actualizaciones al día sigue siendo lo más rentable.

- [ ] No existe parche todavía
- [ ] Mitigaciones y detección por comportamiento
- [ ] La mayoría de ataques usa fallas ya conocidas

## ¿Qué es un ataque a la cadena de suministro?
@ nivel: medio | leccion: fundamentos/malware

Comprometer a un **proveedor** para llegar a sus clientes. El caso clásico es SolarWinds: una actualización legítima y firmada llevaba código malicioso. También ocurre con paquetes de programación o con el acceso remoto de un tercero. Es difícil porque llega por un canal de confianza. Ayuda inventariar proveedores, limitar sus accesos y vigilar conexiones salientes nuevas desde servidores.

- [ ] Llega a través de un proveedor de confianza
- [ ] Un ejemplo conocido
- [ ] Una medida de control

## ¿Qué es el comando y control?
@ nivel: medio | leccion: soc/mitre-attack

Es el canal por el que un equipo infectado recibe órdenes. Suele ir por **HTTPS o DNS** para confundirse con el tráfico normal. Lo delata el **patrón**: conexiones pequeñas y regulares (*beaconing*), dominios recién creados, un proceso que no debería salir a internet. En ATT&CK es la táctica TA0011. Si lo corto a tiempo, el atacante pierde el control del equipo.

- [ ] Canal de órdenes con el atacante
- [ ] HTTPS o DNS para camuflarse
- [ ] Regularidad como indicador
