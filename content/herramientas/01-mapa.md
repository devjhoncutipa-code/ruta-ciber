---
titulo: Mapa de herramientas
resumen: Qué herramienta resuelve qué problema, y cómo hablar de las que todavía no usaste.
---
Nadie domina todas. En la entrevista importa que sepas **para qué sirve cada tipo**, que hayas usado al menos una y que puedas pasar de una marca a otra.

## Por tarea

| Necesitas | Gratis o libres | Comerciales comunes |
|---|---|---|
| **Correlacionar registros** | Wazuh, Elastic, Splunk Free | Splunk, Sentinel, QRadar, FortiSIEM |
| **Vigilar equipos** | Wazuh, Sysmon, Velociraptor | CrowdStrike, Defender, SentinelOne, Cortex XDR |
| **Capturar tráfico** | Wireshark, tcpdump | |
| **Detectar intrusiones en red** | Suricata, Snort, Zeek, Security Onion | FortiGate IPS, Palo Alto, Cisco |
| **Descubrir equipos y puertos** | Nmap, Masscan | |
| **Buscar vulnerabilidades** | OpenVAS (Greenbone), Nuclei | Nessus, Qualys, Rapid7 |
| **Probar aplicaciones web** | OWASP ZAP, Burp Community | Burp Professional |
| **Analizar archivos** | CyberChef, YARA, CAPE | ANY.RUN, Joe Sandbox |
| **Gestionar casos** | DFIR-IRIS, Request Tracker | ServiceNow, Jira |
| **Automatizar** | Shuffle, n8n | Cortex XSOAR, FortiSOAR |
| **Forense** | Autopsy, Volatility, KAPE | Magnet AXIOM, EnCase |
| **Proteger el perímetro** | pfSense, OPNsense | FortiGate, Palo Alto, Cisco, Check Point |

## Las cinco para empezar

Si solo puedes practicar cinco, que sean estas:

1. **Wireshark**: entender lo que pasa en la red de verdad.
2. **Un SIEM**: Splunk por demanda laboral, Wazuh por ser libre y completo.
3. **Nmap**: descubrir e interpretar.
4. **Sysmon** con el Visor de eventos.
5. **CyberChef** y VirusTotal: analizar indicadores.

:::entrevista ¿Has usado QRadar? (y no lo has usado)
No mientas: la siguiente pregunta te delata. Responde con lo que **sí** sabes y lo transferible:

«No lo he usado en producción. He trabajado con Splunk en laboratorio: buscar por campos, agrupar, crear alertas y afinarlas. Sé que QRadar agrupa los eventos en **ofensas** y usa **AQL**, parecido a SQL. La lógica de investigación es la misma y la sintaxis la aprendo rápido. De hecho, ya revisé su documentación para esta entrevista».

Honesto, concreto y con iniciativa.
:::

:::ojo Herramientas ofensivas
Metasploit, Hashcat, Responder, BloodHound o Mimikatz se estudian para **reconocer su rastro**. Úsalas solo en tu laboratorio o con autorización por escrito. En la entrevista habla de ellas desde la detección.
:::

:::quiz
? ¿Qué herramienta libre cumple funciones de SIEM y monitoreo de equipos?
- Nmap
+ Wazuh
- Burp Suite
- Volatility
= Usa agentes en los equipos y centraliza alertas, integridad de archivos y vulnerabilidades.

? Te preguntan por una herramienta que no conoces. ¿Qué conviene responder?
- Que la dominas
- Que no sirve
+ Que no la has usado, qué equivalente conoces y cómo la aprenderías
- Cambiar de tema
= La honestidad con un plan genera más confianza que una respuesta inventada.

? ¿Cuál se usa para analizar un volcado de memoria?
- Wireshark
- Nessus
+ Volatility
- Zeek
= Extrae procesos, conexiones y otros rastros de la RAM.
:::
