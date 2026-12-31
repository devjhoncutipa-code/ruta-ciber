---
titulo: VPN e IPsec
resumen: Tipos de túnel, las fases de IPsec y lo que un SOC vigila en los accesos remotos.
---
Una VPN crea un túnel cifrado sobre una red que no controlas. Para el SOC es una puerta legítima que los atacantes también quieren usar.

## Tipos

- **Sitio a sitio**: une dos sedes. Los equipos no se enteran.
- **Acceso remoto**: une a una persona con la red de la empresa.
- **Túnel completo**: todo el tráfico pasa por la empresa, así que el firewall lo ve.
- **Túnel dividido** (*split tunneling*): solo pasa lo corporativo. Ahorra ancho de banda, pero pierdes visibilidad de la navegación.

## IPsec

| Pieza | Función |
|---|---|
| **IKE** (UDP 500, y 4500 si hay NAT) | Autentica y negocia claves |
| **ESP** (protocolo IP 50) | Cifra y protege la integridad |
| **AH** (protocolo IP 51) | Solo integridad, no cifra. Casi no se usa |

**Fase 1**: los extremos se autentican (clave compartida o certificado) y crean un canal seguro de gestión. **Fase 2**: dentro de ese canal negocian cómo cifrar los datos y qué redes se comunican.

- **Modo túnel**: cifra el paquete IP completo y agrega una cabecera nueva. Es el de sitio a sitio.
- **Modo transporte**: cifra solo el contenido. Entre dos equipos.

:::entrevista La VPN entre sedes no levanta. ¿Qué revisas?
Voy por fases. Si falla la **fase 1**, comparo la clave compartida, la versión de IKE, los algoritmos, el grupo Diffie-Hellman y la IP del otro extremo, y verifico que UDP 500 y 4500 lleguen. Si la fase 1 sube y falla la **fase 2**, casi siempre no coinciden las **redes locales y remotas** o la propuesta de cifrado. Si ambas suben y no hay tráfico, reviso **rutas, políticas y NAT**: es común que falte la política o que se esté aplicando NAT al tráfico del túnel.
:::

## Otras tecnologías

- **SSL VPN**: usa TLS 443, pasa casi por cualquier red. Los portales de varios fabricantes han tenido vulnerabilidades explotadas masivamente, así que parcharlos es prioridad.
- **OpenVPN**: UDP 1194 por defecto.
- **WireGuard**: UDP 51820 por defecto, moderno y con poco código.
- **PPTP**: roto. No se usa.
- **ZTNA**: en lugar de dar acceso a la red, da acceso a **una aplicación** tras verificar identidad y estado del equipo en cada conexión.

## Qué vigilar en los registros de VPN

| Señal | Posible causa |
|---|---|
| Muchos fallos en distintos usuarios desde una IP | Password spraying |
| Ingreso desde un país donde no hay personal | Credenciales robadas |
| Dos ingresos lejanos en poco tiempo | Viaje imposible |
| Muchas solicitudes MFA y al final una aceptada | Fatiga de MFA |
| Conexión a las 3 a. m. con descarga masiva | Exfiltración |
| Cuenta de un excolaborador | Baja mal gestionada |

:::ojo «Viaje imposible» no siempre es un ataque
Puede ser una VPN personal, el móvil saliendo por otro país o un proveedor en la nube. Confirma con el usuario por **un canal distinto** al correo, porque el correo también podría estar comprometido.
:::

:::quiz
? ¿Qué componente de IPsec cifra los datos?
- AH
- IKE
+ ESP
- NAT-T
= AH solo protege integridad. IKE negocia claves. ESP cifra y autentica.

? ¿Qué desventaja tiene el túnel dividido para el SOC?
- Consume más ancho de banda
+ La navegación del usuario no pasa por los controles de la empresa
- No permite MFA
- Impide usar IPsec
= Solo pasa por el túnel el tráfico corporativo, así que el resto queda sin inspección ni registro central.

? La fase 1 de IPsec sube y la fase 2 falla. ¿Qué es lo más probable?
- La clave compartida es incorrecta
- UDP 500 está bloqueado
+ No coinciden las redes o la propuesta de cifrado de la fase 2
- El otro extremo está apagado
= Si la fase 1 subió, hay conectividad y autenticación. Queda revisar selectores y propuesta de fase 2.

? ¿En qué se diferencia ZTNA de una VPN tradicional?
- ZTNA no cifra
+ ZTNA da acceso a una aplicación concreta y verifica en cada conexión
- ZTNA solo funciona en la oficina
- Son lo mismo con otro nombre
= La VPN suele abrir la red entera. ZTNA limita el alcance si roban la cuenta.
:::
