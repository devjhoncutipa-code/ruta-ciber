---
titulo: Switching, ARP y VLAN
resumen: La capa donde ocurren los ataques internos y las defensas que se configuran en el switch.
---
Dentro de la red local todo se mueve por direcciones MAC. Es la zona que más confianza da por defecto y por eso un atacante con acceso físico o a un equipo interno la aprovecha.

## Cómo aprende un switch

1. Llega una trama y el switch anota **MAC de origen y puerto** en su tabla CAM.
2. Busca la MAC de destino. Si la conoce, envía solo por ese puerto.
3. Si no la conoce, la envía por todos los puertos de la VLAN menos por el que llegó (*flooding*).

Las entradas caducan por inactividad; en Cisco, a los 300 segundos.

## ARP: de IP a MAC

- **Solicitud**: «¿Quién tiene 10.1.1.1?» Va en broadcast a `FF:FF:FF:FF:FF:FF`.
- **Respuesta**: «Yo, y mi MAC es …». Va directa a quien preguntó.
- El resultado queda en la caché. Míralo con `arp -a`.

ARP **no valida nada**: acepta respuestas aunque nadie haya preguntado. De ahí nace el envenenamiento.

## VLAN y troncales

Una **VLAN** divide un switch en varias redes lógicas. Equipos de VLAN distintas no se hablan sin un router o un switch de capa 3.

- **Puerto de acceso**: una sola VLAN, sin etiqueta. Para equipos finales.
- **Puerto troncal**: varias VLAN, con etiqueta **802.1Q**. Entre switches o hacia el router.
- **VLAN nativa**: viaja sin etiqueta en el troncal. Usa una que nadie más use, nunca la 1.

## Spanning Tree

Con enlaces redundantes, los broadcast darían vueltas para siempre. **STP** (802.1D) y su versión rápida **RSTP** (802.1w) bloquean caminos para que no haya bucles. Gana como raíz el switch con el *Bridge ID* más bajo.

- **PortFast**: el puerto pasa a activo de inmediato. Solo para equipos finales.
- **BPDU Guard**: si llega una BPDU a un puerto de usuario, lo apaga. Evita que conecten un switch no autorizado.

## Ataques de capa 2 y su defensa

| Ataque | Qué hace | Defensa |
|---|---|---|
| **ARP spoofing** | Se hace pasar por la puerta de enlace y queda en medio | Dynamic ARP Inspection |
| **MAC flooding** | Llena la tabla CAM y obliga a inundar | Port security |
| **DHCP falso** | Entrega su propia puerta de enlace y DNS | DHCP snooping |
| **Agotamiento DHCP** | Pide todas las direcciones | DHCP snooping con límite de tasa |
| **VLAN hopping** | Negocia un troncal o usa doble etiqueta | `switchport nonegotiate`, nativa sin uso |
| **Ataque a STP** | Se vuelve switch raíz | BPDU Guard y Root Guard |

:::entrevista ¿Cómo detectas un ARP spoofing?
El indicio más claro es **una misma MAC respondiendo por varias IP**, sobre todo si una es la puerta de enlace. En un equipo lo veo con `arp -a`: dos IP distintas con la misma MAC. En Wireshark aparece el aviso *duplicate IP address detected* y muchas respuestas ARP que nadie pidió.

Lo prevengo con **DHCP snooping** y **Dynamic ARP Inspection**, que comparan cada respuesta ARP con la tabla de asignaciones legítimas. Lo mapeo a **T1557.002** de ATT&CK.
:::

```ios
! Endurecer un puerto de usuario
interface GigabitEthernet0/5
 switchport mode access
 switchport access vlan 20
 switchport nonegotiate
 switchport port-security
 switchport port-security maximum 2
 switchport port-security violation restrict
 spanning-tree portfast
 spanning-tree bpduguard enable
```

**Modos de violación**: `protect` descarta en silencio, `restrict` descarta y registra, `shutdown` apaga el puerto y es el valor por defecto.

:::practica Configúralo sin equipo
En el [simulador de Cisco IOS](#/practica/cisco) practicas VLAN, troncales, port security y DHCP snooping desde el celular.
:::

:::quiz
? Un switch recibe una trama con una MAC de destino que no está en su tabla. ¿Qué hace?
- La descarta
+ La envía por todos los puertos de la VLAN menos el de entrada
- La envía a la puerta de enlace
- Pregunta por ARP
= Ese comportamiento se llama *unknown unicast flooding*. ARP lo usan los equipos, no el switch para reenviar.

? En `arp -a` la puerta de enlace y la IP 10.1.1.50 tienen la misma MAC. ¿Qué sospechas?
- Un conflicto de VLAN
- Un servidor DHCP saturado
+ ARP spoofing desde 10.1.1.50
- Un bucle de STP
= Ese equipo responde por la IP de la puerta de enlace para interceptar el tráfico.

? ¿Qué control bloquea respuestas DHCP desde un puerto de usuario?
- BPDU Guard
+ DHCP snooping
- Port security
- 802.1Q
= Solo los puertos marcados como confiables pueden enviar ofertas DHCP.

? ¿Qué necesitan dos equipos en VLAN distintas para comunicarse?
- Un cable cruzado
- La misma VLAN nativa
+ Un router o un switch de capa 3
- Estar en el mismo switch
= Cada VLAN es una red distinta, así que el tráfico debe enrutarse. Ahí puedes aplicar un firewall.

? ¿Qué modo de violación de port security descarta y deja registro sin apagar el puerto?
- protect
+ restrict
- shutdown
- err-disable
= `protect` descarta sin avisar y `shutdown` deja el puerto en err-disabled.
:::
