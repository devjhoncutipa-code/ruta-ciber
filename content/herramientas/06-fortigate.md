---
titulo: FortiGate
resumen: Políticas, NAT, perfiles y diagnóstico por consola, con lo que se pide en ofertas de la región.
---
Fortinet aparece en buena parte de las ofertas de seguridad en Perú y la región. Si entiendes cómo FortiGate **decide qué pasa**, entiendes casi cualquier firewall.

## El recorrido de un paquete

1. Entra por una interfaz.
2. **DNAT**: si coincide con una **VIP**, cambia el destino.
3. **Ruta**: ¿por dónde debería salir?
4. **Política**: de arriba hacia abajo, **gana la primera que coincide**.
5. **Inspección**: antivirus, IPS, filtro web, control de aplicaciones.
6. **SNAT** si la política tiene NAT activado.
7. Sale.

Si ninguna política coincide, actúa la **denegación implícita**, que en los registros aparece como **`policyid=0`**.

## Una política en consola

```fortios
config firewall policy
    edit 10
        set name "Usuarios-a-Web"
        set srcintf "lan"
        set dstintf "wan1"
        set action accept
        set srcaddr "LAN-USUARIOS"
        set dstaddr "all"
        set schedule "always"
        set service "HTTP" "HTTPS"
        set utm-status enable
        set ssl-ssh-profile "certificate-inspection"
        set av-profile "default"
        set webfilter-profile "default"
        set ips-sensor "default"
        set logtraffic all
        set nat enable
    next
end
```

:::ojo Dos olvidos clásicos
**`logtraffic all`**: sin él solo se registran eventos de seguridad y el SOC pierde el tráfico normal. Y el **orden**: una política nueva se crea **al final**, donde puede quedar tapada por otra más amplia. Se mueve con `move 10 before 3`.
:::

## Inspección SSL

- **certificate-inspection**: solo mira el certificado y el SNI. Permite filtrar sitios, **no ve el contenido**.
- **deep-inspection**: descifra. Necesita instalar el certificado del FortiGate en los equipos. Sin esto, el antivirus y el IPS no ven dentro de HTTPS.

## Publicar un servidor

Se crea una **VIP** que traduce la IP pública a la privada, y una política de `wan` a `dmz` con la VIP como destino. Solo el puerto necesario.

## Diagnóstico

```fortios
get system status                       # versión, modelo, HA
get router info routing-table all       # rutas
diagnose sys session list               # sesiones activas
execute ping 8.8.8.8

# ¿Llega el paquete? El 4 muestra también la interfaz
diagnose sniffer packet any 'host 10.20.1.15 and port 443' 4

# ¿Por qué se bloquea? Muestra la decisión paso a paso
diagnose debug flow filter addr 10.20.1.15
diagnose debug flow trace start 20
diagnose debug enable
# al terminar
diagnose debug disable
diagnose debug reset
```

:::entrevista Un usuario no llega a un servidor a través del FortiGate. ¿Cómo lo diagnosticas?
Primero los **registros de tráfico**, filtrando por su IP: ¿aparece?, ¿qué política?, ¿`policyid=0`? Si no aparece nada, uso el **sniffer** para confirmar que el paquete llega y por qué interfaz sale. Si llega y no pasa, **debug flow** me dice el motivo exacto: sin ruta, sin política o bloqueado por un perfil. Reviso el orden de las políticas y la ruta de regreso. Al terminar **desactivo el debug**, porque consume recursos.
:::

## Leer un registro

```log
date=2026-12-14 time=02:52:07 type="traffic" subtype="forward" level="notice"
srcip=10.20.30.11 srcport=51820 srcintf="dmz" dstip=198.51.100.23 dstport=443
dstintf="wan1" action="close" policyid=12 service="HTTPS" duration=3
sentbyte=842 rcvdbyte=1310 app="SSL"
```

- `action="deny"`: bloqueado. `accept`, `close` o `timeout`: la sesión fue permitida.
- `sentbyte` y `rcvdbyte`: cuánto **envió** y **recibió** el origen. Aquí se ven la exfiltración y el beaconing.

:::dato SSL VPN está de salida
Desde **FortiOS 7.6.3** el modo túnel de SSL VPN fue reemplazado por IPsec. Si una empresa todavía lo usa, migrarlo es parte del plan. Es un buen tema para mostrar que estás al día.
:::

:::practica Corrige políticas de verdad
El [Laboratorio de firewall](#/practica/firewall) tiene cinco escenarios con errores reales y te muestra el resultado en FortiOS.
:::

:::quiz
? En un registro de FortiGate ves `policyid=0` y `action="deny"`. ¿Qué significa?
- La política 0 está dañada
+ Ninguna política coincidió y actuó la denegación implícita
- El tráfico fue inspeccionado
- El equipo está en modo transparente
= Toda sesión sin coincidencia se descarta con el identificador 0.

? ¿Qué objeto se usa para publicar un servidor interno en internet?
- IP Pool
+ VIP
- Zona
- Perfil de seguridad
= La VIP hace DNAT. El IP Pool se usa para SNAT.

? El antivirus no detecta malware descargado por HTTPS. ¿Cuál es la causa más probable?
- La licencia de HA
+ La política usa `certificate-inspection` y no descifra el contenido
- El NTP está mal
- La ruta por defecto falta
= Sin inspección profunda, el contenido viaja cifrado para el firewall.

? ¿Qué comando explica paso a paso por qué se descarta un paquete?
- `get system status`
- `execute ping`
+ `diagnose debug flow`
- `show firewall address`
= Muestra la búsqueda de ruta, la política evaluada y el motivo del descarte.
:::
