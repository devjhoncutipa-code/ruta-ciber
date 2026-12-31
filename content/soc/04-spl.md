---
titulo: SPL, el lenguaje de Splunk
resumen: Diez comandos y un patrón que resuelve la mayoría de las investigaciones.
---
SPL funciona como una cadena: cada comando recibe el resultado del anterior por medio de `|`. Primero **filtras**, después **transformas**.

## El patrón base

```spl
index=windows EventCode=4625
| stats count as fallos by src_ip
| where fallos > 50
| sort - fallos
```

Se lee así: *de los registros de Windows toma los inicios fallidos, cuéntalos por IP, quédate con las que pasan de 50 y ordénalas de mayor a menor.*

## Filtrar

| Quieres | Escribes |
|---|---|
| Un valor exacto | `user=mrojas` |
| Excluir | `user!=SYSTEM` o `NOT user=SYSTEM` |
| Varios valores | `EventCode IN (4624, 4625)` |
| Comodín | `CommandLine="*-enc*"` |
| Combinar | `(EventCode=4625 OR EventCode=4771) src_ip=203.0.113.45` |

El `AND` es implícito: un espacio entre condiciones ya significa «y».

:::ojo Empieza siempre por índice y tiempo
Una búsqueda sin `index` ni rango de tiempo recorre todo. Es lenta y molesta al resto del equipo. Filtra lo máximo posible **antes** del primer `|`.
:::

## Los diez comandos

| Comando | Hace | Ejemplo |
|---|---|---|
| `stats` | Cuenta y agrupa | `stats count, dc(user) by src_ip` |
| `table` | Muestra columnas | `table _time, user, src_ip` |
| `sort` | Ordena, `-` es descendente | `sort - count` |
| `where` | Filtra con expresiones | `where count > 10` |
| `eval` | Crea un campo | `eval MB=round(bytes/1024/1024,2)` |
| `top` / `rare` | Más y menos frecuentes | `rare Image` |
| `dedup` | Quita repetidos | `dedup user` |
| `timechart` | Evolución en el tiempo | `timechart span=1h count` |
| `rex` | Extrae con expresión regular | `rex "from (?<ip>[\d.]+)"` |
| `head` | Primeras filas | `head 20` |

**Funciones de `stats`**: `count`, `dc()` cuenta valores distintos, `values()` los lista, `sum()`, `avg()`, `min()`, `max()`.

:::dato `rare` es tu amigo
Lo malicioso suele ser **lo menos frecuente**. Un proceso que aparece en un solo equipo de quinientos merece una mirada.
:::

## Consultas listas para explicar

**Password spraying**: muchos usuarios distintos desde una IP.

```spl
index=windows EventCode=4625
| stats count, dc(user) as usuarios by src_ip
| where usuarios > 10
```

**Fuerza bruta con éxito**: fallos y acierto desde la misma IP.

```spl
index=windows EventCode IN (4624, 4625)
| stats count(eval(EventCode=4625)) as fallos,
        count(eval(EventCode=4624)) as exitos by src_ip
| where fallos > 20 AND exitos > 0
```

**Office lanza una consola**

```spl
index=sysmon EventCode=1 ParentImage="*winword.exe" Image="*powershell.exe"
| table _time, host, user, CommandLine
```

**Quién sube más datos**

```spl
index=firewall action=accept
| stats sum(sentbyte) as enviados by srcip, dstip
| eval GB=round(enviados/1073741824, 2)
| sort - GB
| head 10
```

:::entrevista ¿Qué diferencia hay entre `stats` y `eventstats`?
`stats` **reemplaza** los eventos por el resumen: solo quedan las columnas calculadas. `eventstats` calcula lo mismo pero **agrega** el resultado como un campo en cada evento, sin perder el detalle. Uso `eventstats` cuando quiero comparar cada evento con el promedio de su grupo, por ejemplo.
:::

:::entrevista ¿Y entre `search` y `where`?
`search` compara campos con **valores literales** y admite comodines. `where` evalúa **expresiones**: puede comparar dos campos entre sí y usar funciones. `search bytes=salida` busca el texto «salida»; `where bytes > salida` compara los dos campos.
:::

:::practica Escríbelas tú
En el [Laboratorio SIEM](#/practica/siem) tienes un buscador que ejecuta SPL y KQL sobre un día completo de registros con un ataque escondido.
:::

:::quiz
? ¿Qué función de `stats` cuenta usuarios distintos?
- `count(user)`
+ `dc(user)`
- `values(user)`
- `sum(user)`
= *Distinct count*. `values` los lista y `count` cuenta también los repetidos.

? ¿Qué comando muestra la evolución de fallos por hora?
- `stats count by hour`
- `top _time`
+ `timechart span=1h count`
- `sort _time`
= `timechart` agrupa por intervalos de tiempo y permite graficar.

? ¿Qué hace `| sort - count`?
- Elimina la columna count
+ Ordena de mayor a menor por count
- Ordena de menor a mayor
- Resta uno a count
= El signo menos indica orden descendente.

? ¿Por qué conviene poner los filtros antes del primer `|`?
- Porque SPL lo exige
+ Porque se leen menos eventos y la búsqueda es más rápida
- Porque después no se puede filtrar
- Para que funcione `table`
= Lo que filtras al inicio aprovecha los índices. Lo demás se procesa después de leerlo.
:::
