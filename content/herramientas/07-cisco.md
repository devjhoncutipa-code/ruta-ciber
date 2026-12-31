---
titulo: Cisco IOS seguro
resumen: Los comandos para endurecer un switch o router, y las ACL sin confusiones.
---
Saber leer una configuración de Cisco sigue siendo un filtro habitual en entrevistas de redes y seguridad perimetral.

## Los modos

| Indicador | Modo | Se entra con |
|---|---|---|
| `Switch>` | Usuario | Al conectarte |
| `Switch#` | Privilegiado | `enable` |
| `Switch(config)#` | Configuración global | `configure terminal` |
| `Switch(config-if)#` | Interfaz | `interface g0/1` |
| `Switch(config-line)#` | Línea de acceso | `line vty 0 15` |

`?` muestra la ayuda, `Tab` completa, `do` ejecuta comandos privilegiados desde configuración, `end` vuelve al modo privilegiado. **Guarda** con `write memory` o `copy running-config startup-config`.

## Acceso administrativo seguro

```ios
hostname SW-LIMA-01
service password-encryption
enable secret Clave-Larga-1
username admin privilege 15 secret Otra-Clave-2
ip domain-name quilla.example
crypto key generate rsa modulus 2048
ip ssh version 2
line vty 0 15
 transport input ssh
 login local
 exec-timeout 10 0
banner motd #Acceso solo autorizado#
no ip http server
```

- **`enable secret`** guarda un hash. `enable password` es débil: no lo uses.
- `service password-encryption` usa un cifrado **reversible** (tipo 7). Evita miradas, no ataques.
- **`transport input ssh`** cierra Telnet.

:::entrevista ¿Cómo asegurarías un switch nuevo?
Voy por planos. **Gestión**: usuarios propios o TACACS+, SSH v2, sin Telnet ni HTTP, VLAN de gestión aparte con una ACL que limite quién entra. **Puertos**: apagar los que no se usan y ponerlos en una VLAN sin salida; en los de usuario, modo acceso, port security, PortFast y BPDU Guard. **Troncales**: solo las VLAN necesarias, nativa sin uso y sin DTP. **Protección de capa 2**: DHCP snooping y Dynamic ARP Inspection. **Registro**: NTP y syslog hacia el SIEM. Y guardo la configuración.
:::

## ACL

| | Estándar | Extendida |
|---|---|---|
| Números | 1 – 99, 1300 – 1999 | 100 – 199, 2000 – 2699 |
| Filtra por | Solo **origen** | Origen, destino, protocolo y puerto |
| Se coloca | Cerca del **destino** | Cerca del **origen** |

```ios
ip access-list extended USUARIOS-IN
 permit udp any any eq bootps
 deny   tcp 10.20.10.0 0.0.0.255 host 10.20.30.10 eq 22
 permit tcp 10.20.10.0 0.0.0.255 host 10.20.30.10 eq 443
 permit ip  10.20.10.0 0.0.0.255 any
interface GigabitEthernet0/1
 ip access-group USUARIOS-IN in
```

- Se lee **de arriba hacia abajo** y para en la primera coincidencia.
- Al final hay un **`deny ip any any` invisible**.
- `0.0.0.255` es la wildcard: 0 debe coincidir, 1 da igual.

:::ojo El clásico que deja a todos sin red
Si creas una ACL solo con líneas `deny` y la aplicas, bloqueas **todo**, por el `deny` implícito. Siempre hace falta al menos un `permit`.
:::

## Protección de capa 2

```ios
ip dhcp snooping
ip dhcp snooping vlan 10,20
ip arp inspection vlan 10,20
interface GigabitEthernet0/24
 description Enlace al servidor DHCP
 ip dhcp snooping trust
 ip arp inspection trust
```

## Comandos para revisar

| Comando | Muestra |
|---|---|
| `show ip interface brief` | Interfaces, IP y estado |
| `show vlan brief` | VLAN y sus puertos |
| `show interfaces trunk` | Troncales y VLAN permitidas |
| `show mac address-table` | En qué puerto está cada MAC |
| `show port-security interface g0/5` | Violaciones y MAC aprendidas |
| `show access-lists` | Reglas y cuántas veces coincidieron |
| `show running-config` | Configuración activa |

:::dato Ubicar un equipo desde el SOC
Con la IP, en el router: `show ip arp` da la MAC. Con la MAC, en el switch: `show mac address-table address …` da el puerto. Así llegas del registro al cable.
:::

:::practica Escribe los comandos
El [simulador de Cisco IOS](#/practica/cisco) reconoce abreviaturas, ayuda con `?` y revisa si cumpliste cada objetivo.
:::

:::quiz
? ¿Dónde se recomienda colocar una ACL extendida?
- Cerca del destino
+ Cerca del origen
- Solo en la interfaz WAN
- En la VLAN nativa
= Como filtra con detalle, conviene descartar el tráfico cuanto antes.

? Creas una ACL con una sola línea `deny tcp any any eq 23` y la aplicas. ¿Qué pasa?
- Solo se bloquea Telnet
+ Se bloquea todo el tráfico por el `deny` implícito
- No tiene efecto
- Se permite todo menos SSH
= Faltaría un `permit ip any any` después.

? ¿Por qué `service password-encryption` no es suficiente?
- Porque consume mucha CPU
+ Porque usa un cifrado tipo 7, que se revierte fácilmente
- Porque solo funciona en routers
- Porque borra las contraseñas
= Para claves usa `secret`, que guarda un hash.

? ¿Qué comando te dice en qué puerto físico está una MAC?
- `show ip route`
+ `show mac address-table`
- `show version`
- `show access-lists`
= Es lo que conecta un registro con un cable concreto.
:::
