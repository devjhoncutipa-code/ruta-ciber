---
titulo: Evidencia y análisis forense
resumen: Lo que un analista debe saber para no destruir pruebas y entender un informe forense.
---
Un nivel 1 no hace peritajes, pero suele ser **el primero en llegar**. Lo que hagas en esos minutos decide si después habrá algo que analizar.

## Orden de volatilidad

Reúne primero lo que desaparece antes (RFC 3227):

1. Registros de CPU y caché
2. **Memoria RAM**, tabla de procesos, conexiones, caché ARP
3. Archivos temporales
4. **Disco**
5. Registros remotos y de monitoreo
6. Configuración física y topología
7. Copias de respaldo y medios archivados

:::entrevista ¿Por qué se captura la memoria antes que el disco?
Porque se pierde al apagar. En la RAM están los procesos en ejecución, las conexiones activas, comandos, credenciales y, a veces, la clave de cifrado de un ransomware. El malware sin archivos **solo** existe ahí. El disco sigue disponible después.
:::

## Cadena de custodia

Es el registro que demuestra que la evidencia **no fue alterada**: qué es, quién la recogió, cuándo, dónde se guardó y quién la tuvo en cada momento. Sin ella, la prueba puede no servir en un proceso legal o disciplinario.

- Se calcula el **hash** al recoger y se verifica antes de analizar.
- Se trabaja sobre una **copia**, nunca sobre el original.
- Los discos se conectan con un **bloqueador de escritura**.

## Rastros en Windows

| Rastro | Qué demuestra |
|---|---|
| **Prefetch** | Que un programa se ejecutó, cuándo y cuántas veces |
| **Amcache** | Programas presentes y su hash SHA-1 |
| **Shimcache** | Que un ejecutable existió en el equipo |
| **$MFT** y **USN Journal** | Archivos creados, renombrados y borrados |
| **LNK y Jump Lists** | Archivos que abrió una persona |
| **SRUM** | Datos enviados y recibidos por cada aplicación |
| **Registro** | Dispositivos USB, persistencia, programas recientes |
| **Historial del navegador** | Sitios y descargas |

:::ojo Presencia no es ejecución
Que un archivo aparezca en Shimcache no prueba que se haya ejecutado. En un informe escribe solo **lo que la evidencia demuestra** y separa los hechos de tus hipótesis.
:::

## Herramientas que oirás nombrar

- **FTK Imager**, `dd`: copia de discos.
- **Volatility 3**: análisis de memoria.
- **Autopsy**: análisis de disco, libre.
- **KAPE** y **Velociraptor**: recolección rápida en equipos.
- **Herramientas de Eric Zimmerman**: leer rastros de Windows.
- **Plaso**: construir una línea de tiempo única.

## Qué haces tú

1. **No apagues ni reinicies** sin instrucción.
2. No abras archivos «para ver qué hay»: cambias sus fechas.
3. Aísla desde el EDR.
4. **Anota** todo con hora: qué viste, qué hiciste, con quién hablaste.
5. Pide que se **conserven** los registros antes de que se sobrescriban.

:::quiz
? ¿Qué se recoge primero según el orden de volatilidad?
- El disco duro
+ La memoria RAM
- Las copias de seguridad
- El diagrama de red
= Desaparece al apagar el equipo. El disco permanece.

? ¿Para qué se calcula el hash de una evidencia?
- Para cifrarla
- Para comprimirla
+ Para demostrar que no cambió desde que se recogió
- Para subirla a VirusTotal
= Si el hash coincide antes y después, la copia es idéntica.

? ¿Qué rastro indica que un programa se ejecutó y cuántas veces?
+ Prefetch
- `NTDS.dit`
- El archivo hosts
- DHCP
= En estaciones de trabajo suele estar activo. En servidores Windows viene desactivado por defecto.

? Encuentras un USB sospechoso. ¿Qué haces?
- Conectarlo a tu equipo para ver su contenido
- Formatearlo
+ No conectarlo, etiquetarlo y entregarlo siguiendo la cadena de custodia
- Llevarlo a casa
= Conectarlo puede infectarte y además altera la evidencia.
:::
