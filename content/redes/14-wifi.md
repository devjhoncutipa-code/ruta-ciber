---
titulo: Wi-Fi seguro
resumen: De WEP a WPA3, qué usa una empresa y cómo se ataca una red inalámbrica.
---
En Wi-Fi el medio es el aire: cualquiera cerca puede escuchar. La seguridad depende por completo del cifrado y la autenticación.

## Evolución

| Estándar | Cifrado | Estado |
|---|---|---|
| **WEP** | RC4 con claves débiles | Roto. Cae en minutos |
| **WPA** | TKIP | Obsoleto |
| **WPA2** | AES-CCMP | Aceptable con clave larga |
| **WPA3** | AES, con SAE en lugar de clave compartida | Recomendado |

En **WPA2 personal**, quien captura el saludo de cuatro vías puede probar contraseñas **sin conexión**, a la velocidad de su GPU. **WPA3** usa SAE, que obliga a probar en línea una por una, y exige proteger las tramas de gestión.

## Personal o empresarial

- **Personal (PSK)**: todos comparten una contraseña. Si alguien se va, hay que cambiarla.
- **Empresarial (802.1X)**: cada persona o equipo se autentica por separado contra un servidor **RADIUS** (UDP 1812 y 1813). Lo más sólido es **EAP-TLS**, con certificados.

802.1X tiene tres actores: el **suplicante** (el equipo), el **autenticador** (punto de acceso o switch) y el **servidor de autenticación** (RADIUS).

## Ataques

- **Evil twin**: un punto de acceso falso con el mismo nombre. Con certificados, el equipo no se conecta.
- **Desautenticación**: expulsa clientes para capturar el saludo o molestar. Lo frenan las tramas de gestión protegidas (802.11w), obligatorias en WPA3.
- **Punto de acceso no autorizado** (*rogue AP*): alguien conecta un router a la red interna. Se detecta con el WIPS o con NAC.
- **WPS**: el PIN se adivina. Desactívalo.

:::entrevista ¿Cómo diseñarías el Wi-Fi de una oficina?
Dos redes separadas. La **corporativa** con WPA2 o WPA3 Enterprise, 802.1X contra RADIUS y EAP-TLS, en su propia VLAN y pasando por el firewall. La de **invitados**, aislada, solo con salida a internet, con aislamiento entre clientes y límite de velocidad. Desactivo WPS, activo la protección de tramas de gestión y envío los registros del controlador y de RADIUS al SIEM.
:::

:::quiz
? ¿Qué ventaja clave aporta WPA3 personal frente a WPA2?
- Mayor alcance
+ Impide probar contraseñas sin conexión a partir de una captura
- Elimina la contraseña
- Funciona sin punto de acceso
= SAE obliga al atacante a interactuar con la red en cada intento.

? En 802.1X, ¿qué papel cumple el punto de acceso?
- Suplicante
+ Autenticador
- Servidor de autenticación
- Entidad certificadora
= El equipo es el suplicante y RADIUS es el servidor de autenticación. El punto de acceso retransmite entre ambos.

? Los usuarios se conectan a una red «Oficina» que no es de la empresa. ¿Qué ataque es?
- Desautenticación
+ Evil twin
- WPS
- MAC flooding
= El atacante copia el nombre de la red para que los equipos se unan a su punto de acceso.
:::
