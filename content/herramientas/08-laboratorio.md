---
titulo: Tu laboratorio en casa
resumen: Cinco proyectos con herramientas gratuitas que puedes mostrar en la entrevista.
---
«No tengo experiencia» se responde con **evidencia**. Un laboratorio documentado vale más que una lista de cursos, porque demuestra que lo hiciste.

## Lo que necesitas

- Una PC con **16 GB de RAM** va cómoda. Con 8 GB puedes, encendiendo una o dos máquinas a la vez.
- **VirtualBox** o **VMware Workstation**, que es gratuito.
- Una red **interna** o solo anfitrión, para que nada salga a tu red real.
- **Instantáneas** antes de cada prueba.

¿Solo tienes el celular? Los simuladores de esta app cubren la lógica, y plataformas como **TryHackMe**, **LetsDefend** o **CyberDefenders** funcionan desde el navegador.

## Proyecto 1 · SIEM con dos agentes

1. Servidor **Wazuh** en una máquina virtual.
2. Un **Windows** con Sysmon y un **Ubuntu**, ambos con agente.
3. Genera fallos de SSH y RDP contra ellos.
4. Confirma la alerta y **escribe una regla propia**.
5. Documenta un caso como si fuera un ticket.

**Demuestra**: SIEM, registros de Windows y Linux, detección, documentación.

## Proyecto 2 · Splunk con datos de ataque

Instala Splunk con la licencia de prueba y carga **Boss of the SOC**, un conjunto de datos público de Splunk con incidentes simulados. Responde diez preguntas y guarda tus consultas.

**Demuestra**: SPL e investigación.

## Proyecto 3 · Firewall y segmentación

**pfSense** u **OPNsense** con tres zonas: usuarios, servidores e invitados. Aplica denegar por defecto y abre solo lo necesario. Fortinet también ofrece una **FortiGate-VM** de evaluación, con límites.

**Demuestra**: redes, políticas, NAT, segmentación.

## Proyecto 4 · Analizar una captura

Toma una captura de **malware-traffic-analysis.net**, que publica ejercicios con tráfico real de infecciones. Escribe un informe de una página: qué equipo, qué usuario, qué descargó, a dónde se conectó.

**Demuestra**: Wireshark y redacción de informes.

:::ojo Esos archivos contienen malware real
Analiza la captura en una máquina virtual aislada y no ejecutes lo que extraigas. Para el informe basta con el hash.
:::

## Proyecto 5 · Detectar una técnica de ATT&CK

Con **Atomic Red Team** ejecuta en tu máquina virtual una prueba pequeña y controlada, por ejemplo la creación de una tarea programada (T1053.005). Busca el rastro en Sysmon y escribe una regla **Sigma** que lo detecte.

**Demuestra**: ATT&CK e ingeniería de detección. Pocos candidatos a nivel 1 llegan con esto.

## Cómo documentarlo

Un repositorio en GitHub por proyecto, con:

1. **Objetivo** en una frase.
2. **Diagrama** de la red.
3. **Pasos** principales, sin copiar un tutorial entero.
4. **Capturas** de la alerta o consulta.
5. **Qué falló** y cómo lo resolviste. Es lo que más interesa.
6. **Qué mejorarías**.

:::entrevista Cuéntame de un proyecto que hayas hecho
Usa la estructura **objetivo, qué hice, problema, resultado**: «Quería entender cómo detecta un SIEM. Monté Wazuh con dos equipos y simulé fuerza bruta. Al principio no llegaban los eventos de Windows: descubrí que el agente no leía el canal de Sysmon y lo agregué a la configuración. Terminé con una regla propia y un informe del caso, que puedo mostrarle».

El problema que resolviste es lo que convence.
:::

:::quiz
? ¿Qué parte de un proyecto suele interesar más a quien entrevista?
- El tamaño de la pantalla en las capturas
+ Qué falló y cómo lo resolviste
- La cantidad de herramientas instaladas
- El nombre del repositorio
= Muestra cómo piensas y que de verdad lo hiciste.

? ¿Por qué usar una red interna en el laboratorio?
- Porque es más rápida
+ Para que las pruebas no afecten tu red real ni salgan a internet
- Porque Wazuh lo exige
- Para ahorrar memoria
= Es una medida básica de aislamiento.
:::
