---
titulo: Inteligencia de amenazas y OSINT
resumen: Investigar una IP, un dominio o un hash con fuentes abiertas, sin delatarte ni sacar conclusiones apuradas.
---
**OSINT** es inteligencia a partir de fuentes públicas. En un SOC se usa a diario para dar contexto a un indicador: ¿esta IP es peligrosa o es la nube de siempre?

## IOC e IOA

- **IOC**, indicador de compromiso: una **huella** de algo que ya pasó. Hash, IP, dominio, clave de registro.
- **IOA**, indicador de ataque: un **comportamiento** en curso. Word abre PowerShell, que descarga un archivo y crea una tarea.

Los IOC caducan rápido. Los IOA duran, porque describen la forma de actuar.

## Cómo investigar un indicador

| Indicador | Qué te preguntas | Dónde miras |
|---|---|---|
| **IP** | ¿De quién es? ¿La han reportado? ¿Escanea todo internet? | WHOIS, AbuseIPDB, GreyNoise, Shodan, VirusTotal |
| **Dominio** | ¿Cuándo se registró? ¿Qué más hay en su IP? ¿Qué certificados tiene? | WHOIS, crt.sh, urlscan.io, VirusTotal |
| **URL** | ¿A dónde redirige? ¿Qué muestra? | urlscan.io, una sandbox |
| **Hash** | ¿Es conocido? ¿Qué familia? ¿Cuándo se vio por primera vez? | VirusTotal, MalwareBazaar, Hybrid Analysis |
| **Correo** | ¿El dominio existe? ¿Tiene MX, SPF y DMARC? | MXToolbox, `nslookup` |
| **CVE** | ¿Se está explotando? | NVD, KEV de CISA, EPSS |

:::entrevista Una IP tiene 2 de 90 detecciones en VirusTotal. ¿Es maliciosa?
No puedo afirmarlo solo con eso. Dos detecciones pueden ser un falso positivo o algo **muy reciente** que los demás aún no marcan. Reviso a quién pertenece, porque una IP de una nube o CDN la comparten miles de sitios. Miro cuándo se reportó, qué dominio usó mi equipo, qué proceso hizo la conexión y si se repite.

La reputación **suma contexto, no decide**. Y al revés igual: cero detecciones no significa que sea segura.
:::

## No te delates

- **Pasivo**: consultas a terceros. El objetivo no se entera.
- **Activo**: tocas su infraestructura, por ejemplo con un ping, un escaneo o visitando la página. **Se entera.**

:::ojo Errores que cuestan caro
Abrir el enlace desde la red de la empresa le avisa al atacante que alguien lo investiga, y si la URL lleva un identificador, sabrá **quién**. Subir un documento interno a un servicio público puede exponer datos. Y escanear un sistema ajeno sin permiso puede ser **delito**.
:::

## Niveles de inteligencia

| Nivel | Para quién | Ejemplo |
|---|---|---|
| **Estratégica** | Dirección | Tendencias de ransomware en el sector financiero |
| **Operativa** | Respuesta y cacería | Campaña activa contra empresas de la región |
| **Táctica** | Ingeniería de detección | TTP de un grupo |
| **Técnica** | Analistas y herramientas | Lista de IP y hashes |

## Compartir con reglas: TLP

| Etiqueta | Puedes compartir con |
|---|---|
| **TLP:RED** | Solo las personas presentes |
| **TLP:AMBER+STRICT** | Tu organización |
| **TLP:AMBER** | Tu organización y sus clientes que lo necesiten |
| **TLP:GREEN** | Tu comunidad, no en público |
| **TLP:CLEAR** | Cualquiera |

**STIX** es el formato para describir amenazas y **TAXII** el protocolo para intercambiarlas. **MISP** es la plataforma libre más usada para compartir indicadores.

:::quiz
? ¿Cuál es la diferencia entre IOC e IOA?
+ El IOC es evidencia de algo que ya ocurrió y el IOA describe un comportamiento en curso
- El IOC es para redes y el IOA para equipos
- Son lo mismo
- El IOA siempre es un hash
= Por eso las detecciones por comportamiento duran más que las listas de indicadores.

? ¿Cuál de estas acciones avisa al atacante que lo investigas?
- Consultar WHOIS
- Buscar un hash en VirusTotal
+ Visitar el enlace desde la red de la empresa
- Revisar crt.sh
= Tu IP y tu navegador quedan en su registro. Usa una sandbox o un servicio externo.

? Recibes un informe marcado TLP:RED. ¿Con quién puedes compartirlo?
- Con toda tu empresa
- Con tus clientes
+ Solo con quienes participaron en ese intercambio
- Con la comunidad del sector
= Es la restricción más alta.

? Una IP tiene cero detecciones en VirusTotal. ¿Qué concluyes?
- Que es segura
- Que es maliciosa
+ Que no hay reportes y debo seguir con el contexto propio
- Que VirusTotal falló
= Una infraestructura nueva todavía no aparece en ninguna lista.
:::
