---
titulo: Reglas de detección
resumen: Cómo nace una alerta, qué es Sigma y cómo se reduce el ruido sin quedarse ciego.
---
Detrás de cada alerta hay una regla que alguien escribió. Entenderla te ayuda a investigar mejor, y proponer mejoras es lo que hace que un nivel 1 pase a nivel 2.

## Tipos de regla

| Tipo | Se activa cuando | Ejemplo |
|---|---|---|
| **Coincidencia** | Ocurre un evento concreto | Se borró el registro de seguridad |
| **Umbral** | Algo se repite demasiado | Más de 20 fallos en 5 minutos |
| **Secuencia** | Varios eventos en orden | Fallos, luego acceso, luego cuenta nueva |
| **Anomalía** | Se aparta de lo habitual | Descarga 50 veces lo normal |
| **Indicador** | Coincide con una lista de amenazas | Conexión a una IP maliciosa conocida |
| **Ausencia** | Algo deja de pasar | El firewall no envía registros |

## Un caso de uso completo

Una regla sola no sirve. Un buen caso de uso responde:

1. **Qué amenaza** detecta y qué técnica de ATT&CK cubre.
2. **Qué fuentes** necesita.
3. **La lógica** y la ventana de tiempo.
4. **La severidad** y cuándo sube.
5. **Falsos positivos** conocidos.
6. **Qué hacer** cuando salta: el procedimiento.
7. **Cómo se prueba** que funciona.

## Sigma: escribir una vez

**Sigma** es un formato abierto en YAML. Escribes la detección una vez y la conviertes a SPL, KQL u otros lenguajes.

```sigma
title: Office lanza PowerShell con comando codificado
status: experimental
logsource:
  category: process_creation
  product: windows
detection:
  padre:
    ParentImage|endswith:
      - '\winword.exe'
      - '\excel.exe'
      - '\outlook.exe'
  hijo:
    Image|endswith: '\powershell.exe'
    CommandLine|contains: ' -enc'
  condition: padre and hijo
falsepositives:
  - Complementos internos de Office
level: high
tags:
  - attack.execution
  - attack.t1059.001
```

**Cómo leerla**: `logsource` dice dónde buscar, `detection` define los bloques y `condition` cómo se combinan.

De la misma familia: **YARA** busca patrones en **archivos y memoria**, y las reglas de **Suricata o Snort** los buscan en la **red**.

## Afinar una regla ruidosa

1. **Mide**: ¿cuántas alertas al día y cuántas eran reales?
2. **Agrupa** los falsos positivos: ¿mismo equipo, misma cuenta, mismo proceso?
3. **Excluye con precisión**: esa cuenta, desde ese servidor, con ese proceso. No la cuenta completa.
4. **Documenta** quién aprobó la excepción y cuándo se revisa.
5. **Prueba** que la regla sigue detectando el ataque.

:::entrevista Una regla genera 200 falsos positivos al día. ¿Qué haces?
No la desactivo. Reviso una muestra para encontrar **qué tienen en común**. Si 180 vienen de una cuenta de servicio en un servidor conocido, propongo una excepción **limitada a esa combinación**, no a la cuenta en general. También evalúo subir el umbral, agrupar alertas repetidas o sumar una condición que las distinga.

Lo presento con datos, lo aprueba quien corresponda y verifico que la detección siga funcionando con una prueba controlada.
:::

:::ojo Una excepción amplia es un regalo
Excluir «todo lo que venga de `C:\Windows\Temp`» o «todas las cuentas de servicio» crea un lugar seguro para el atacante.
:::

:::quiz
? ¿Cuál es la ventaja principal de Sigma?
- Bloquea ataques en tiempo real
+ Una misma regla se convierte a distintos SIEM
- Analiza archivos en disco
- Reemplaza al SIEM
= Es un formato neutral. Para archivos y memoria se usa YARA.

? ¿Qué tipo de regla detecta que una fuente dejó de enviar registros?
- Umbral
- Indicador
+ Ausencia
- Coincidencia
= Vigila que ocurra algo esperado. Si no llega, avisa.

? Una cuenta de servicio genera falsos positivos desde un servidor. ¿Cuál es la mejor excepción?
- Desactivar la regla
- Excluir todas las cuentas de servicio
- Excluir esa cuenta en toda la red
+ Excluir esa cuenta solo desde ese servidor y para ese proceso
= Cuanto más específica, menos espacio le dejas a un atacante que robe esa cuenta.

? ¿Para qué se usa YARA?
- Para consultar registros
+ Para identificar archivos o memoria por patrones
- Para filtrar tráfico
- Para cifrar evidencias
= Se usa mucho para clasificar malware por familias.
:::
