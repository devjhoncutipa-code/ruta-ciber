---
titulo: Gestión de vulnerabilidades
resumen: CVE, CVSS, EPSS y KEV, y cómo decidir qué se parcha primero.
---
Un escáner puede devolver miles de hallazgos. El valor de un analista está en **decidir cuáles importan hoy**.

## Las siglas

| Sigla | Qué es |
|---|---|
| **CVE** | Identificador único de una vulnerabilidad: `CVE-2021-44228` |
| **CWE** | Tipo de debilidad: `CWE-89` es inyección SQL |
| **CVSS** | Severidad técnica, de 0 a 10 |
| **EPSS** | Probabilidad de que la exploten en los próximos 30 días |
| **KEV** | Catálogo de CISA con vulnerabilidades que **ya se están explotando** |

## Escala CVSS

| Puntaje | Severidad |
|---|---|
| 0,1 – 3,9 | Baja |
| 4,0 – 6,9 | Media |
| 7,0 – 8,9 | Alta |
| 9,0 – 10,0 | Crítica |

El vector resume las condiciones. `AV:N/AC:L/PR:N/UI:N` significa que se explota por red, con facilidad, sin credenciales y sin que nadie haga clic: el peor escenario. Convive la versión 3.1 con la 4.0, publicada a fines de 2023.

:::entrevista Tienes una CVSS 9.8 en un equipo interno y una 7.5 en la web pública. ¿Cuál parchas primero?
CVSS mide severidad, no riesgo. Miro **exposición, explotación real e importancia del activo**. Si la 7.5 está en internet, aparece en el **KEV** o tiene exploit público, va primero. La 9.8 interna puede esperar un poco si está segmentada y sin exploit conocido.

Si no puedo parchar de inmediato, pongo un **control compensatorio**, como una regla de IPS o WAF, o restringir el acceso, y registro la excepción con responsable y fecha.
:::

## El ciclo

1. **Inventario**: no puedes proteger lo que no sabes que tienes.
2. **Escaneo**: con credenciales ve mucho más (versiones, parches) que sin ellas.
3. **Priorización**: riesgo, no solo CVSS.
4. **Corrección**: parche, configuración o control compensatorio.
5. **Verificación**: escanear otra vez.
6. **Reporte**: tiempos, tendencias, excepciones.

## Evaluación, pentest y red team

- **Evaluación de vulnerabilidades**: lista amplia de debilidades. No las explota.
- **Pentest**: explota para demostrar impacto, con alcance y permiso por escrito.
- **Red team**: simula a un adversario con un objetivo, y también pone a prueba al SOC.
- **Purple team**: ataque y defensa trabajan juntos para mejorar detecciones.

## Vulnerabilidades que debes reconocer

| Nombre | CVE | Por qué se recuerda |
|---|---|---|
| **EternalBlue** | CVE-2017-0144 | SMBv1. WannaCry y NotPetya |
| **BlueKeep** | CVE-2019-0708 | RDP sin autenticación |
| **Zerologon** | CVE-2020-1472 | Tomar el control de un controlador de dominio |
| **Log4Shell** | CVE-2021-44228 | Log4j. Se dispara con `${jndi:ldap://…}` |
| **PrintNightmare** | CVE-2021-34527 | Cola de impresión de Windows |
| **MOVEit** | CVE-2023-34362 | Inyección SQL usada en un robo masivo de datos |

:::dato Zero-day
Es una vulnerabilidad para la que todavía **no hay parche**. Ahí solo ayudan la segmentación, el mínimo privilegio, el monitoreo del comportamiento y las medidas temporales del fabricante.
:::

:::quiz
? ¿Qué te dice el catálogo KEV de CISA?
- La severidad técnica
+ Qué vulnerabilidades se están explotando de verdad
- La probabilidad de explotación
- Qué parches fallaron
= Por eso es uno de los mejores criterios para priorizar.

? ¿Qué diferencia un escaneo con credenciales de uno sin ellas?
- Es ilegal
+ Ve versiones y parches desde dentro, con menos falsos positivos
- Solo revisa puertos
- Explota las fallas
= Sin credenciales, el escáner deduce desde fuera y se equivoca más.

? Un CVSS de 8,1 corresponde a severidad…
- Media
+ Alta
- Crítica
- Baja
= Alta va de 7,0 a 8,9.

? ¿Qué diferencia un pentest de una evaluación de vulnerabilidades?
+ El pentest explota para demostrar impacto
- El pentest es automático
- La evaluación requiere permiso y el pentest no
- Son iguales
= Ambos requieren autorización por escrito. El pentest llega más hondo en menos cosas.
:::
