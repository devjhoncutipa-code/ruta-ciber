---
titulo: Normas y marcos
resumen: ISO 27001, NIST CSF 2.0, CIS, PCI DSS y lo que aplica en Perú.
---
No te pedirán recitar cláusulas. Sí esperan que sepas **para qué sirve cada una** y que menciones la que usa su sector.

## Los principales

| Marco | Qué es | Dato para recordar |
|---|---|---|
| **ISO/IEC 27001:2022** | Norma **certificable** para gestionar la seguridad (SGSI) | 93 controles en 4 grupos: organizacionales, personas, físicos y tecnológicos |
| **ISO/IEC 27002** | Guía para implementar esos controles | No se certifica |
| **NIST CSF 2.0** | Marco voluntario para organizar la seguridad | 6 funciones, con **Gobernar** como novedad de 2024 |
| **CIS Controls v8.1** | 18 controles priorizados y prácticos | Buen punto de partida para empresas pequeñas |
| **PCI DSS 4.0.1** | Obligatorio si manejas tarjetas de pago | Exige revisar registros a diario y conservarlos 12 meses |
| **ITIL** | Buenas prácticas de servicios de TI | De ahí vienen incidente, problema y cambio |

## Las seis funciones del NIST CSF 2.0

1. **Gobernar**: estrategia, roles, política.
2. **Identificar**: activos y riesgos.
3. **Proteger**: controles preventivos.
4. **Detectar**: monitoreo. **Aquí vive el SOC.**
5. **Responder**: contener y comunicar.
6. **Recuperar**: volver a operar y aprender.

:::entrevista ¿Qué relación tiene el SOC con la ISO 27001?
La ISO pide registrar eventos, monitorear y gestionar incidentes, y el SOC es quien lo ejecuta. Además produce la **evidencia** que pide el auditor: tickets, tiempos de respuesta, revisiones de alertas y lecciones aprendidas. Si documento bien, ayudo a sostener la certificación.
:::

## En Perú

- **Ley N.º 29733**, de protección de datos personales, con el reglamento aprobado por el **D.S. 016-2024-JUS**, vigente desde el 31 de marzo de 2025. Pide notificar a la Autoridad Nacional de Protección de Datos Personales en un máximo de **48 horas** los incidentes que afecten a gran número de personas o a datos sensibles.
- **Ley N.º 30096**, de delitos informáticos. Acceder a un sistema sin autorización es delito, aunque «solo estuvieras probando».
- **Confianza digital**: el reglamento aprobado por el **D.S. 126-2025-PCM** pide a sectores críticos notificar incidentes críticos al Centro Nacional de Seguridad Digital, también en 48 horas.
- **Resolución SBS N.º 504-2021**: gestión de seguridad de la información y ciberseguridad en bancos, seguros y AFP. Muy mencionada si postulas al sector financiero.

:::ojo Verifica antes de citarla
Estas normas cambian. Antes de la entrevista revisa el texto vigente en *El Peruano* o en la página de la entidad, sobre todo los plazos.
:::

## Incidente, problema y cambio

- **Incidente** (ITIL): interrupción o degradación de un servicio. Se busca restaurar rápido.
- **Problema**: la causa de fondo de uno o varios incidentes.
- **Cambio**: modificación controlada y aprobada.
- **Incidente de seguridad**: evento que compromete la confidencialidad, integridad o disponibilidad.

:::quiz
? ¿Qué función agregó el NIST CSF 2.0?
- Detectar
- Recuperar
+ Gobernar
- Auditar
= *Govern* se sumó en 2024 y abarca estrategia, roles y supervisión.

? ¿Cuál de estas normas se puede certificar en una empresa?
+ ISO/IEC 27001
- ISO/IEC 27002
- NIST CSF
- MITRE ATT&CK
= 27002 es la guía de controles. NIST CSF y ATT&CK no certifican empresas.

? Una empresa procesa pagos con tarjeta. ¿Qué estándar le aplica sí o sí?
- CIS Controls
+ PCI DSS
- ITIL
- NIST CSF
= Lo exigen las marcas de tarjetas a quien almacena, procesa o transmite datos de tarjetas.

? ¿En qué función del CSF trabaja principalmente un SOC?
- Gobernar
- Identificar
+ Detectar, junto con Responder
- Proteger
= El monitoreo continuo y el análisis de eventos son el centro de *Detect*.
:::
