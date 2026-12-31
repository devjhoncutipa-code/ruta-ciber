---
titulo: Enrutamiento y NAT
resumen: Cómo decide un router, qué protocolos usa y por qué NAT complica una investigación.
---
Un router une redes distintas. Para cada paquete busca en su **tabla de rutas** el mejor camino hacia la IP de destino.

## Cómo elige la ruta

1. **Coincidencia más larga**: gana la ruta más específica. Para `10.1.5.20`, un /24 le gana a un /16.
2. **Distancia administrativa**: si dos orígenes conocen la misma red, gana el más confiable, es decir, el número menor.
3. **Métrica**: dentro del mismo protocolo, gana el menor costo.

| Origen de la ruta | Distancia en Cisco |
|---|---|
| Conectada | 0 |
| Estática | 1 |
| eBGP | 20 |
| EIGRP | 90 |
| OSPF | 110 |
| RIP | 120 |
| iBGP | 200 |

La **ruta por defecto** `0.0.0.0/0` es la menos específica: se usa cuando no hay otra mejor. Suele apuntar a internet.

## Protocolos de enrutamiento

- **Estático**: rutas escritas a mano. Simple y predecible, no se adapta a caídas.
- **OSPF**: estado de enlace. Cada router conoce el mapa de su área y calcula el camino de menor costo. Dentro de una empresa. Todo se conecta al área 0.
- **EIGRP**: vector distancia avanzado de Cisco.
- **BGP**: une sistemas autónomos y sostiene internet. Usa **TCP 179**.

:::dato BGP y seguridad
BGP confía en lo que anuncian los vecinos. Si alguien anuncia una red ajena, el tráfico se desvía: es el **secuestro de rutas**. Se mitiga con filtros de prefijos y con **RPKI**, que valida quién puede anunciar cada red.
:::

## NAT

NAT traduce direcciones privadas a públicas.

| Tipo | Traducción | Uso |
|---|---|---|
| **Estático** | Una privada con una pública fija | Publicar un servidor |
| **Dinámico** | Privadas con un grupo de públicas | Poco común |
| **PAT** o sobrecarga | Muchas privadas con una pública, separadas por puerto | Salida a internet de casi toda empresa |

**SNAT** cambia el origen: tu salida a internet. **DNAT** cambia el destino: publicar un servicio. En FortiGate, el DNAT se hace con una **VIP**.

:::entrevista Un proveedor reporta que tu IP pública atacó a un cliente suyo. ¿Cómo encuentras el equipo?
Con PAT, cientos de equipos comparten esa IP. Pido **fecha y hora exactas con zona horaria, puerto de origen y destino**. Busco en los registros del firewall la sesión que coincide y ahí obtengo la IP privada. Con esa IP y la hora voy a los registros de **DHCP** para saber qué equipo la tenía, y al EDR o al inicio de sesión para saber quién lo usaba.

Sin el puerto de origen y la hora sincronizada por NTP es casi imposible identificarlo.
:::

:::ojo NAT no es un firewall
Oculta direcciones, pero no inspecciona ni filtra lo que sale. Un equipo infectado se conecta sin problema a su servidor de control a través de NAT.
:::

## Alta disponibilidad de la puerta de enlace

**HSRP** (Cisco) y **VRRP** (estándar) permiten que dos routers compartan una IP virtual. Si uno cae, el otro responde. En FortiGate se usa el clúster **FGCP**.

:::quiz
? Un router tiene rutas a `10.0.0.0/8`, `10.1.0.0/16` y `10.1.5.0/24`. ¿Cuál usa para `10.1.5.20`?
- 10.0.0.0/8
- 10.1.0.0/16
+ 10.1.5.0/24
- La ruta por defecto
= Siempre gana la coincidencia más larga, o sea la más específica.

? ¿Qué tipo de NAT permite que toda una oficina salga con una sola IP pública?
- Estático
- Dinámico
+ PAT
- DNAT
= PAT distingue las conexiones por el puerto de origen.

? ¿Qué protocolo intercambia rutas entre proveedores de internet?
- OSPF
+ BGP
- RIP
- HSRP
= BGP conecta sistemas autónomos y usa TCP 179.

? Para rastrear una conexión detrás de PAT, ¿qué dato es imprescindible además de la IP pública?
- La MAC del router
+ La hora exacta y el puerto de origen
- El nombre del proveedor
- El TTL
= El puerto de origen identifica la sesión en la tabla de traducción, y la hora permite ubicarla.
:::
