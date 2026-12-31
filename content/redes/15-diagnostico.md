---
titulo: ICMP y diagnóstico de red
resumen: Los comandos que usarás a diario y un orden para no dar vueltas.
---
«No tengo internet» es la prueba clásica de una entrevista. No evalúan que aciertes a la primera: evalúan que tengas **un orden**.

## ICMP en dos minutos

| Tipo | Nombre | Cuándo aparece |
|---|---|---|
| 0 / 8 | Echo reply / Echo request | `ping` |
| 3 | Destino inalcanzable | Sin ruta (0), equipo (1), puerto (3), falta fragmentar (4), prohibido por filtro (13) |
| 5 | Redirección | Hay una ruta mejor. También sirve para ataques |
| 11 | Tiempo excedido | TTL en 0: así funciona `traceroute` |

**Traceroute** envía paquetes con TTL 1, 2, 3… y cada router que descarta uno se delata. Windows usa ICMP (`tracert`) y Linux usa UDP por defecto.

## El orden que funciona

1. **¿A quién le pasa?** ¿A uno, a un piso o a todos? ¿Desde cuándo? ¿Qué cambió?
2. **Enlace**: cable, Wi-Fi, interfaz activa.
3. **Configuración**: `ipconfig /all` o `ip a`. ¿IP válida o 169.254?
4. **Puerta de enlace**: `ping` a su IP.
5. **Internet por IP**: `ping 1.1.1.1` o la que use tu empresa para probar.
6. **DNS**: `nslookup ejemplo.com`.
7. **Puerto**: `Test-NetConnection ejemplo.com -Port 443` o `nc -vz ejemplo.com 443`.
8. **Aplicación**: proxy, certificado, error del navegador.

| Resultado | Conclusión |
|---|---|
| Falla el ping a la puerta de enlace | Problema local: cable, VLAN, IP |
| Llega a la puerta de enlace y no a internet | Router, firewall o proveedor |
| Llega por IP y no por nombre | **DNS** |
| Resuelve el nombre y el puerto no abre | Firewall o servicio caído |

:::entrevista Un usuario dice que no tiene internet. ¿Qué haces?
Primero **delimito**: ¿solo a esa persona?, ¿ninguna página o una en particular?, ¿desde cuándo? Luego voy de abajo hacia arriba. Reviso enlace y que tenga una IP correcta. Hago ping a la puerta de enlace, después a una IP pública y por último a un nombre. Si responde por IP pero no por nombre, es DNS. Si resuelve pero no abre, pruebo el puerto y reviso si el firewall o el proxy lo bloquean.

Documento la causa y, si hay varios afectados, lo escalo como incidente de disponibilidad.
:::

:::ojo Un ping que falla no prueba que el equipo esté caído
Muchos firewalls bloquean ICMP, y Windows no responde ping por defecto en redes públicas. Confirma con el puerto del servicio.
:::

## Comandos equivalentes

| Tarea | Windows | Linux |
|---|---|---|
| Ver configuración IP | `ipconfig /all` | `ip a` |
| Ver rutas | `route print` | `ip route` |
| Ver tabla ARP | `arp -a` | `ip neigh` |
| Trazar la ruta | `tracert` | `traceroute`, `mtr` |
| Resolver nombres | `nslookup`, `Resolve-DnsName` | `dig`, `nslookup` |
| Ver conexiones y proceso | `netstat -ano` | `ss -tunap` |
| Probar un puerto | `Test-NetConnection` | `nc -vz` |
| Vaciar la caché DNS | `ipconfig /flushdns` | `resolvectl flush-caches` |

:::dato `netstat -ano` en una investigación
La opción **-o** muestra el PID. Con `tasklist /fi "PID eq 4321"` sabes qué programa tiene esa conexión. En PowerShell: `Get-NetTCPConnection` junto con `Get-Process -Id`.
:::

:::quiz
? El ping a `1.1.1.1` responde, pero `ejemplo.com` no abre en ningún navegador. ¿Qué revisas primero?
- El cable de red
+ La resolución DNS
- La máscara de subred
- La MAC de la puerta de enlace
= Hay conectividad por IP, así que lo siguiente es comprobar si el nombre se resuelve.

? ¿Qué mensaje ICMP hace posible traceroute?
- Echo reply
- Redirección
+ Tiempo excedido
- Destino inalcanzable, código 4
= Cada router que lleva el TTL a cero responde con *Time Exceeded* y revela su dirección.

? ¿Qué comando de Windows muestra las conexiones con el identificador del proceso?
- `ipconfig /all`
- `arp -a`
+ `netstat -ano`
- `route print`
= La opción `-o` agrega el PID, que luego relacionas con el programa.

? Un ping a un servidor falla, pero la web en el puerto 443 abre bien. ¿Qué pasa?
- El servidor está caído
- El DNS está mal
+ ICMP está bloqueado y el servicio funciona
- La ruta por defecto no existe
= Es normal filtrar ICMP. La prueba válida es el puerto del servicio.
:::
