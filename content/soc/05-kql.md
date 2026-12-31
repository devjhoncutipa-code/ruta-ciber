---
titulo: KQL, el lenguaje de Microsoft
resumen: Consultas en Sentinel y Defender, y cómo traducir lo que ya sabes de Splunk.
---
KQL se usa en **Microsoft Sentinel**, **Defender XDR** y Azure. También encadena con `|`, pero empieza por el nombre de una **tabla**.

## El patrón base

```kql
SecurityEvent
| where TimeGenerated > ago(24h)
| where EventID == 4625
| summarize Fallos = count() by IpAddress
| where Fallos > 50
| order by Fallos desc
```

## Tablas que debes reconocer

| Tabla | Contiene |
|---|---|
| `SecurityEvent` | Eventos de seguridad de Windows |
| `SigninLogs` | Inicios de sesión de Entra ID |
| `DeviceProcessEvents` | Procesos vistos por Defender for Endpoint |
| `DeviceNetworkEvents` | Conexiones por proceso |
| `EmailEvents` | Correos |
| `CommonSecurityLog` | Firewalls y equipos en formato CEF |
| `Syslog` | Linux y equipos de red |
| `OfficeActivity` | Actividad de Microsoft 365 |

En Sentinel la hora está en `TimeGenerated`. En la búsqueda avanzada de Defender, en `Timestamp`.

## Operadores

| Operador | Hace |
|---|---|
| `where` | Filtra filas |
| `project` | Elige columnas |
| `extend` | Agrega una columna calculada |
| `summarize … by` | Agrupa y calcula |
| `order by` / `sort by` | Ordena |
| `top 10 by X` | Los 10 mayores |
| `take 20` | Cualquier muestra de 20 filas |
| `distinct` | Valores únicos |
| `join` | Une dos tablas |
| `let` | Guarda un valor o subconsulta |
| `render timechart` | Grafica |

## Comparar texto sin equivocarse

| Escribes | Compara | ¿Distingue mayúsculas? |
|---|---|---|
| `==` | Igual | **Sí** |
| `=~` | Igual | No |
| `has` | Palabra completa | No. **Rápido**: usa el índice |
| `contains` | Cualquier parte | No. Más lento |
| `startswith`, `endswith` | Inicio, final | No |
| `in ("a","b")` | Lista | Sí. `in~` no distingue |

:::ojo El error más común
`where Account == "MRojas"` no devuelve nada si el dato dice `mrojas`. Usa `=~` cuando no sepas cómo está escrito. También los nombres de tablas y columnas distinguen mayúsculas: `ipaddress` no existe, `IpAddress` sí.
:::

:::entrevista ¿Por qué prefieres `has` a `contains`?
Porque `has` busca **términos completos** y aprovecha el índice, así que es mucho más rápido en tablas grandes. `contains` revisa cada texto carácter por carácter. Uso `contains` solo cuando lo que busco puede ser parte de una palabra, por ejemplo un fragmento de Base64.
:::

## De SPL a KQL

| SPL | KQL |
|---|---|
| `index=windows EventCode=4625` | `SecurityEvent \| where EventID == 4625` |
| `stats count by src_ip` | `summarize count() by IpAddress` |
| `dc(user)` | `dcount(TargetUserName)` |
| `values(user)` | `make_set(TargetUserName)` |
| `eval x=…` | `extend x = …` |
| `table a, b` | `project a, b` |
| `sort - count` | `order by count_ desc` |
| `head 10` | `take 10` |
| `timechart span=1h count` | `summarize count() by bin(TimeGenerated, 1h)` |
| `dedup user` | `distinct TargetUserName` |

## Consultas listas para explicar

**Fuerza bruta con éxito**

```kql
SecurityEvent
| where EventID in (4624, 4625)
| summarize Fallos = countif(EventID == 4625),
            Exitos = countif(EventID == 4624) by IpAddress
| where Fallos > 20 and Exitos > 0
```

**PowerShell codificado**

```kql
DeviceProcessEvents
| where FileName =~ "powershell.exe"
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand", "DownloadString")
| project TimeGenerated, DeviceName, AccountName, ProcessCommandLine
```

**Accesos desde más de un país**

```kql
SigninLogs
| where ResultType == "0"
| summarize Paises = dcount(Location), Lista = make_set(Location) by UserPrincipalName
| where Paises > 1
```

:::dato El portal cambia
Microsoft está llevando Sentinel al **portal de Defender**. La gestión desde el portal de Azure termina el 31 de marzo de 2027. Mencionarlo muestra que sigues la plataforma.
:::

:::quiz
? ¿Con qué empieza una consulta KQL?
- Con `search index=`
+ Con el nombre de una tabla
- Con `SELECT`
- Con `|`
= Después se encadenan operadores con `|`.

? `where TargetUserName == "Admin"` no devuelve nada, pero sabes que hay eventos de `admin`. ¿Cómo lo corriges?
- Usas `has_all`
+ Usas `=~`, que no distingue mayúsculas
- Cambias la tabla
- Agregas `render`
= `==` distingue entre mayúsculas y minúsculas.

? ¿Cuál es el equivalente de `stats dc(user) by src_ip`?
- `summarize count() by IpAddress`
+ `summarize dcount(TargetUserName) by IpAddress`
- `project TargetUserName, IpAddress`
- `distinct IpAddress`
= `dcount` cuenta valores distintos.

? ¿Qué operador agrega una columna calculada sin quitar las demás?
- `project`
+ `extend`
- `distinct`
- `take`
= `project` deja solo las columnas que nombras.
:::
