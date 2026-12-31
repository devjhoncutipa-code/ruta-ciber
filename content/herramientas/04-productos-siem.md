---
titulo: Los SIEM que piden
resumen: Splunk, Sentinel, QRadar, Elastic, Wazuh y FortiSIEM, con su vocabulario y su lenguaje.
---
La lógica es la misma en todos. Cambian los **nombres** y el **lenguaje**. Aprende uno a fondo y el vocabulario de los demás.

## Comparación rápida

| SIEM | Lenguaje | Cómo llama a una alerta o caso | Dónde lo verás |
|---|---|---|---|
| **Splunk** | SPL | *Notable* o *finding* (Enterprise Security) | Bancos, telecomunicaciones, MSSP |
| **Microsoft Sentinel** | KQL | *Alert* e *incident* | Empresas con Microsoft 365 y Azure |
| **IBM QRadar** | AQL | ***Offense*** | Bancos, gobierno, MSSP |
| **Elastic Security** | ES\|QL, EQL, KQL* | *Alert* y *case* | Empresas de tecnología |
| **Wazuh** | Reglas en XML, búsqueda en el panel | *Alert* con nivel numérico | Pymes, laboratorios, MSSP pequeños |
| **FortiSIEM** | Búsqueda analítica propia | *Incident* | Entornos con mucho Fortinet |

:::ojo Hay dos KQL
En Microsoft es *Kusto Query Language*. En Elastic, *Kibana Query Language*, mucho más simple y solo para filtrar. Si te preguntan por KQL, aclara de cuál hablas.
:::

## Splunk

- **Forwarder** envía los datos, **indexer** los guarda, **search head** es donde buscas.
- Los datos se organizan en **índices** y cada formato tiene su **sourcetype**.
- **Enterprise Security** agrega correlación, riesgo y gestión de casos.
- Es de Cisco desde 2024.

## Microsoft Sentinel

- Vive en la nube, sobre un espacio de **Log Analytics**.
- **Conectores** traen los datos, **reglas analíticas** generan alertas, **libros** muestran paneles.
- Automatiza con *playbooks* de Logic Apps.
- Se está uniendo al **portal de Defender**.

## IBM QRadar

- Las reglas agrupan eventos (*events*) y tráfico (*flows*) en **offenses**, con una **magnitud** que resume relevancia, severidad y credibilidad.
- Las **reference sets** son listas para usar en reglas.
- La versión **local** sigue con soporte de IBM. La versión SaaS pasó a Palo Alto Networks y ya terminó su ciclo.

```sql
SELECT sourceip, COUNT(*) AS fallos
FROM events
WHERE CATEGORYNAME(category) ILIKE '%login failed%'
GROUP BY sourceip
ORDER BY fallos DESC
LAST 24 HOURS
```

## Wazuh

- **Agentes** en cada equipo, un **servidor** que analiza, un **indexador** y un **panel**.
- Incluye integridad de archivos (FIM), detección de vulnerabilidades y respuesta activa.
- Es libre: la mejor opción para **demostrar práctica** sin licencia.

:::entrevista ¿Con qué SIEM has trabajado?
Da una respuesta **concreta y verificable**: «Monté Wazuh en una máquina virtual con dos agentes, un Windows con Sysmon y un Ubuntu. Simulé fuerza bruta por SSH, confirmé que la regla se activaba y escribí una propia para detectar usuarios agregados a Administradores. También practico SPL y KQL con ejercicios de investigación».

Si puedes, ofrece mostrar capturas o tu repositorio.
:::

:::practica Aprende la lógica una vez
El [Laboratorio SIEM](#/practica/siem) acepta SPL y KQL sobre los mismos datos. Resuelve una misión en uno y repítela en el otro.
:::

:::quiz
? ¿Cómo llama QRadar al caso que agrupa eventos relacionados?
- Notable
+ Offense
- Incident
- Case
= Cada ofensa tiene una magnitud para priorizar.

? En Splunk, ¿qué componente envía los datos desde un servidor?
- Search head
- Indexer
+ Forwarder
- Lookup
= El *Universal Forwarder* es liviano y suele enviar al puerto 9997.

? ¿Qué SIEM libre permite practicar con agentes, integridad de archivos y vulnerabilidades?
- QRadar
- Sentinel
+ Wazuh
- FortiSIEM
= Se instala en una máquina virtual y sirve como evidencia de práctica.

? ¿Qué lenguaje usa Microsoft Sentinel?
- SPL
- AQL
+ KQL
- EQL
= *Kusto Query Language*, el mismo de la búsqueda avanzada de Defender.
:::
