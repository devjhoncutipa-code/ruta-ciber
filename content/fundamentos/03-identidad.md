---
titulo: Identidad y control de acceso
resumen: AAA, MFA, SSO y los modelos de permisos. La identidad es el nuevo perímetro.
---
Hoy la mayoría de los atacantes no «rompe» nada: **inicia sesión** con una cuenta robada. Por eso la identidad se vigila tanto como la red.

## AAA

- **Autenticación**: ¿quién eres?
- **Autorización**: ¿qué puedes hacer?
- **Auditoría** (*accounting*): ¿qué hiciste?

| | RADIUS | TACACS+ |
|---|---|---|
| Transporte | UDP 1812 y 1813 | TCP 49 |
| Cifra | Solo la contraseña | Todo el cuerpo |
| Autenticación y autorización | Juntas | Separadas |
| Uso típico | Wi-Fi, VPN | Administrar equipos de red |

## Factores de autenticación

1. **Algo que sabes**: contraseña, PIN.
2. **Algo que tienes**: teléfono, llave física, tarjeta.
3. **Algo que eres**: huella, rostro.

**MFA** combina factores de **tipos distintos**. Contraseña más pregunta secreta no es MFA: ambas son algo que sabes.

| Método | Resistencia |
|---|---|
| SMS | Baja: SIM swapping |
| Código en app (TOTP) | Media: se puede capturar en un phishing |
| Aprobación en el móvil | Media: fatiga de MFA. Mejora si pide un número |
| **Passkeys o llaves FIDO2** | Alta: están atadas al dominio real, no funcionan en un sitio falso |

:::entrevista Una cuenta tiene MFA y aun así fue comprometida. ¿Cómo pudo pasar?
Hay varias vías. **Fatiga de MFA**: el atacante, que ya tenía la clave, envía solicitudes hasta que la persona acepta (T1621). **Phishing con intermediario**: un sitio falso reenvía todo en vivo y roba la **cookie de sesión**, que ya incluye el MFA aprobado (T1539). **SIM swapping** si usa SMS. **Consentimiento OAuth** a una app maliciosa. O protocolos antiguos que no piden MFA.

Mi respuesta no es solo cambiar la clave: **revoco las sesiones y los tokens**, reviso los métodos MFA registrados y las reglas del buzón, y recomiendo métodos resistentes al phishing.
:::

## Inicio de sesión único

- **SAML**: aserciones en XML. Frecuente en aplicaciones empresariales.
- **OAuth 2.0**: **autoriza** a una aplicación a usar tus datos, sin darle tu clave.
- **OpenID Connect**: agrega **autenticación** sobre OAuth. Es el botón «Continuar con…».

## Modelos de control de acceso

| Modelo | Quién decide | Ejemplo |
|---|---|---|
| **DAC** | El dueño del recurso | Permisos de una carpeta |
| **MAC** | El sistema, por etiquetas | Entornos militares, SELinux |
| **RBAC** | El rol de la persona | «Contabilidad» ve facturas |
| **ABAC** | Atributos y contexto | Solo en horario laboral y desde un equipo administrado |

## Buenas prácticas

- Cuentas de administrador **separadas** de la cuenta diaria.
- **PAM**: las claves privilegiadas se piden, se usan un tiempo y se graba la sesión.
- **Altas, cambios y bajas** al día. Una cuenta de alguien que se fue es una puerta abierta.
- Cuentas de servicio sin inicio de sesión interactivo y con claves largas.

:::quiz
? ¿Cuál de estas combinaciones es MFA?
- Contraseña y PIN
- Contraseña y pregunta secreta
+ Contraseña y llave FIDO2
- Huella y rostro
= Combina algo que sabes con algo que tienes. Las demás repiten el mismo tipo de factor.

? ¿Qué protocolo se usa para autorizar a una app sin entregarle tu contraseña?
- RADIUS
- LDAP
+ OAuth 2.0
- Kerberos
= OAuth entrega un token con permisos limitados. OpenID Connect añade la identidad.

? ¿Por qué una passkey resiste al phishing?
- Porque es más larga
- Porque caduca en 30 segundos
+ Porque solo responde al dominio para el que se creó
- Porque se envía por SMS
= En un sitio falso el navegador no la ofrece, aunque la persona haya caído en el engaño.

? En un compromiso de cuenta con robo de cookie, ¿qué falta si solo cambias la contraseña?
- Nada
+ Revocar las sesiones y tokens activos
- Cambiar el nombre de usuario
- Reinstalar Windows
= La cookie robada sigue siendo válida hasta que la sesión se revoque o expire.

? ¿Qué ventaja tiene TACACS+ para administrar equipos de red?
- Usa UDP y es más rápido
+ Separa la autorización y permite controlar cada comando
- No necesita servidor
- Solo cifra la contraseña
= Por eso es habitual en Cisco para dar permisos distintos a cada administrador.
:::
