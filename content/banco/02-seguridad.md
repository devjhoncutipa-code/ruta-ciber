---
titulo: Fundamentos de seguridad
---
## ¿Qué es la triada CIA?
@ nivel: basico | leccion: fundamentos/cia-riesgo

**Confidencialidad**: solo accede quien debe. **Integridad**: el dato no se altera sin autorización. **Disponibilidad**: está cuando se necesita. Un ejemplo por cada una: una filtración de clientes rompe la primera, cambiar el monto de una transferencia rompe la segunda y un ransomware o un DDoS rompe la tercera. Me sirve para medir el impacto de un incidente.

- [ ] Los tres principios bien definidos
- [ ] Un ejemplo de cada uno
- [ ] La relaciona con medir impacto

## ¿Qué diferencia hay entre amenaza, vulnerabilidad y riesgo?
@ nivel: basico | leccion: fundamentos/cia-riesgo

La **vulnerabilidad** es la debilidad: un servidor sin parche. La **amenaza** es quien o lo que puede aprovecharla: un grupo de ransomware. El **riesgo** combina la probabilidad de que ocurra con el **impacto**. Un servidor vulnerable apagado y sin red tiene la misma debilidad, pero muy poco riesgo.

- [ ] Vulnerabilidad es la debilidad
- [ ] Amenaza es el actor o evento
- [ ] Riesgo es probabilidad por impacto

## ¿Qué diferencia hay entre cifrar, codificar y calcular un hash?
@ nivel: basico | leccion: fundamentos/criptografia

**Cifrar** protege el contenido y se revierte solo con la clave, como AES. **Codificar** cambia el formato y lo revierte cualquiera, como Base64: **no es seguridad**. Un **hash** es de una sola vía: produce una huella de tamaño fijo para comprobar integridad o guardar contraseñas. Si alguien me dice que las claves están «cifradas en Base64», están en texto claro.

- [ ] Cifrado es reversible con clave
- [ ] Codificación no protege
- [ ] Hash es de una vía

## ¿Qué diferencia hay entre cifrado simétrico y asimétrico?
@ nivel: basico | leccion: fundamentos/criptografia

El **simétrico** usa la misma clave para cifrar y descifrar, es rápido y su problema es **compartir la clave**: AES. El **asimétrico** usa un par, pública y privada; es más lento y resuelve ese intercambio y la firma: RSA o curvas elípticas. TLS combina ambos: el asimétrico para autenticar y acordar la clave, el simétrico para los datos.

- [ ] Una clave frente a un par de claves
- [ ] Velocidad y distribución de claves
- [ ] TLS usa los dos

## ¿Cómo se deben guardar las contraseñas?
@ nivel: medio | leccion: fundamentos/criptografia

Nunca en texto claro ni cifradas de forma reversible. Se guarda un **hash con sal**, distinta para cada usuario, usando una función **lenta** diseñada para eso: Argon2id, bcrypt o PBKDF2. La sal evita las tablas precalculadas y que dos personas con la misma clave tengan el mismo hash. MD5 o SHA-256 solos son demasiado **rápidos**, y eso ayuda al atacante.

- [ ] Hash con sal única
- [ ] Algoritmo lento como Argon2id o bcrypt
- [ ] Explica por qué MD5 o SHA-256 solos no bastan

## ¿Qué diferencia hay entre autenticación y autorización?
@ nivel: basico | leccion: fundamentos/identidad

**Autenticación** es comprobar quién eres. **Autorización** es decidir qué puedes hacer. La tercera pata es la **auditoría**, que registra lo que hiciste: juntas forman AAA. Un ejemplo de fallo: un usuario inicia sesión bien, pero cambia un número en la URL y ve la factura de otro. Se autenticó correctamente y falló la autorización.

- [ ] Quién eres frente a qué puedes hacer
- [ ] Menciona auditoría o AAA
- [ ] Un ejemplo de fallo de autorización

## ¿Qué es MFA y cuál es más seguro?
@ nivel: basico | leccion: fundamentos/identidad

Combina factores **distintos**: algo que sabes, algo que tienes, algo que eres. Dos contraseñas no son MFA. De menor a mayor seguridad: SMS, código temporal en una app, notificación con número y, arriba, **FIDO2 o passkeys**, que resisten el phishing porque la clave está ligada al dominio verdadero. El MFA se puede saltar con cansancio de notificaciones o robando la sesión, así que también vigilo eso.

- [ ] Factores de categorías distintas
- [ ] FIDO2 o passkeys como lo más resistente
- [ ] Una forma de saltarlo, como la fatiga de MFA

## ¿Qué es el principio de mínimo privilegio?
@ nivel: basico | leccion: fundamentos/identidad

Que cada persona, cuenta o servicio tenga **solo los permisos que necesita y por el tiempo que los necesita**. Limita el daño cuando algo se compromete: si la cuenta de un usuario es administradora local, un clic basta para instalar malware con todos los permisos. Se aplica con roles, revisión periódica y cuentas separadas para administrar.

- [ ] Solo lo necesario
- [ ] Reduce el daño de un compromiso
- [ ] Una forma concreta de aplicarlo

## ¿Qué es defensa en profundidad?
@ nivel: basico | leccion: fundamentos/defensa

Poner **varias capas** para que el fallo de una no sea el final. Ante un phishing: el filtro de correo lo bloquea; si pasa, el usuario capacitado lo reporta; si hace clic, el proxy corta el sitio; si roban la clave, el MFA la hace inútil; si entran, el EDR y la segmentación los contienen. Ninguna es perfecta, juntas sí ayudan.

- [ ] Varias capas independientes
- [ ] Ejemplo que las encadene
- [ ] Ningún control es perfecto

## ¿Qué es Zero Trust?
@ nivel: medio | leccion: fundamentos/defensa

Es dejar de confiar en alguien **solo porque está dentro de la red**. Cada acceso se verifica por identidad, estado del equipo y contexto, con el mínimo privilegio y asumiendo que ya puede haber una brecha. No es un producto que se compra, sino una forma de diseñar: identidad fuerte, segmentación y monitoreo continuo.

- [ ] Nunca confiar por la ubicación, siempre verificar
- [ ] Mínimo privilegio y asumir la brecha
- [ ] No es un producto

## ¿Qué diferencia hay entre IDS e IPS?
@ nivel: basico | leccion: herramientas/ids-suricata-zeek

El **IDS** detecta y avisa: recibe una **copia** del tráfico, así que no lo frena. El **IPS** está **en línea** y puede bloquear. El riesgo del IPS es que un falso positivo corta tráfico legítimo, por eso las reglas nuevas se prueban primero en modo detección.

- [ ] Detecta frente a bloquea
- [ ] Copia del tráfico frente a en línea
- [ ] Riesgo de bloquear por un falso positivo

## ¿Qué es un CVE y qué es CVSS?
@ nivel: basico | leccion: fundamentos/vulnerabilidades

**CVE** es el identificador público de una vulnerabilidad, como CVE-2021-44228, que es Log4Shell. **CVSS** es la puntuación de severidad, de 0 a 10. Para priorizar no uso solo CVSS: miro si se está **explotando de verdad** en la lista **KEV** de CISA, su probabilidad en **EPSS** y si el activo está expuesto o es crítico.

- [ ] CVE identifica, CVSS puntúa
- [ ] Escala de 0 a 10
- [ ] Prioriza con KEV, EPSS o contexto

## Tienes 500 vulnerabilidades críticas y poco personal. ¿Cómo priorizas?
@ nivel: medio | leccion: fundamentos/vulnerabilidades

Cruzo tres cosas: ¿se está **explotando** activamente?, ¿el equipo está **expuesto** a internet?, ¿qué tan **importante** es para el negocio? Primero, lo que cumple las tres. Si no se puede parchar ya, aplico un control **compensatorio**: aislar, desactivar la función o una regla en el IPS o WAF. Y acuerdo plazos con los dueños de cada sistema, porque sin un responsable nada se corrige.

- [ ] Explotación activa, exposición y criticidad
- [ ] Controles compensatorios
- [ ] Plazos y responsables

## ¿Qué diferencia hay entre un análisis de vulnerabilidades y un pentest?
@ nivel: medio | leccion: fundamentos/vulnerabilidades

El **análisis** es amplio y automatizado: lista debilidades conocidas. El **pentest** es más profundo y lo hace una persona: **explota** las debilidades de forma controlada para demostrar el impacto. Uno dice «esta puerta podría estar abierta»; el otro entra y muestra hasta dónde llega. Los dos requieren **autorización por escrito** y alcance definido.

- [ ] Automatizado y amplio frente a manual y profundo
- [ ] El pentest explota para demostrar impacto
- [ ] Autorización por escrito

## ¿Qué es el modelo de responsabilidad compartida en la nube?
@ nivel: medio | leccion: fundamentos/nube

El proveedor asegura **la nube** (centros de datos, equipos, virtualización) y el cliente asegura **lo que pone en ella**: datos, identidades y configuración. El límite cambia según el servicio: en IaaS también parcho el sistema operativo, en SaaS casi solo gestiono usuarios y datos. La mayoría de las brechas vienen del lado del cliente: almacenamiento público, claves expuestas, permisos excesivos.

- [ ] El proveedor protege la infraestructura
- [ ] El cliente siempre protege datos e identidades
- [ ] Cambia entre IaaS, PaaS y SaaS

## ¿Conoces ISO 27001 y NIST CSF?
@ nivel: medio | leccion: fundamentos/normas

**ISO 27001** define los requisitos de un sistema de gestión de seguridad y es **certificable** mediante auditoría. **NIST CSF 2.0** es un marco voluntario con seis funciones: **Gobernar, Identificar, Proteger, Detectar, Responder y Recuperar**. Un SOC trabaja sobre todo en Detectar y Responder. Se complementan: uno ordena la gestión, el otro las capacidades.

- [ ] ISO 27001 es certificable
- [ ] Las seis funciones de CSF 2.0
- [ ] Ubica al SOC en Detectar y Responder

## Alguien te pide su nueva contraseña por chat y dice que es el gerente. ¿Qué haces?
@ nivel: basico | leccion: fundamentos/ingenieria-social

No la entrego. Tiene las señales de la **ingeniería social**: autoridad, urgencia y un canal poco habitual. Verifico la identidad por un medio que **yo** elijo, como llamar al número registrado en el directorio, y sigo el procedimiento de restablecimiento. Si no era él, lo registro como intento y aviso. El cargo de la persona no cambia el procedimiento.

- [ ] Reconoce autoridad y urgencia
- [ ] Verifica por un canal distinto y conocido
- [ ] Sigue el procedimiento y lo reporta

## ¿Qué es una copia de seguridad 3-2-1?
@ nivel: basico | leccion: fundamentos/defensa

**Tres** copias de los datos, en **dos** medios distintos, con **una** fuera del sitio. Hoy se agrega que una sea **inmutable o desconectada**, porque el ransomware busca y cifra las copias en línea. Y la parte que más se olvida: **probar la restauración** cada cierto tiempo. Una copia que nunca se restauró es una suposición.

- [ ] Significado de 3-2-1
- [ ] Copia inmutable o desconectada
- [ ] Probar la restauración
