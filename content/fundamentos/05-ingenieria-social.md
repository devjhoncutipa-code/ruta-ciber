---
titulo: Phishing y correo
resumen: Cómo analizar un correo sospechoso y qué significan SPF, DKIM y DMARC.
---
El phishing es la alerta más frecuente de un SOC y el caso práctico más habitual en una entrevista. Aprende a analizarlo con método.

## Variantes

| Nombre | Particularidad |
|---|---|
| **Phishing** | Masivo |
| **Spear phishing** | Dirigido a una persona concreta |
| **Whaling** | Dirigido a la alta dirección |
| **Smishing / Vishing** | Por SMS / por voz |
| **Quishing** | Con un código QR, para saltar el filtro del correo |
| **BEC** | Suplantan o usan la cuenta de un jefe o proveedor para pedir un pago. Muchas veces sin enlaces ni adjuntos |
| **ClickFix** | Una página pide «copiar y pegar» un comando para «arreglar» algo (T1204.004) |

Otras formas de ingeniería social: **pretexting** (una historia creíble), **baiting** (un USB abandonado) y **tailgating** (entrar detrás de alguien).

## Autenticación del correo

| Mecanismo | Qué comprueba | Límite |
|---|---|---|
| **SPF** | Que la IP que envía está autorizada por el dominio del sobre (`Return-Path`) | No mira el remitente visible. Se rompe al reenviar |
| **DKIM** | Que el mensaje va firmado por un dominio y no cambió | No dice si ese dominio es de fiar |
| **DMARC** | Que SPF o DKIM pasan **y coinciden** con el dominio del `From` visible | Depende de la política: `none`, `quarantine` o `reject` |

```text
Authentication-Results: mx.quilla.example;
  spf=pass  smtp.mailfrom=envios-masivos.example;
  dkim=pass header.d=envios-masivos.example;
  dmarc=fail (p=none) header.from=quilla.example
```

SPF y DKIM pasan, pero para **otro dominio**. DMARC falla porque ninguno coincide con el `From`. Como la política es `none`, el correo se entrega igual.

:::entrevista Si SPF, DKIM y DMARC pasan, ¿el correo es legítimo?
**No necesariamente.** Solo prueban que el correo salió de ese dominio y no se alteró. Un atacante puede registrar `quilla-pagos.example`, configurarlo todo bien y pasar las tres pruebas. También pasan si la cuenta real de un proveedor fue comprometida. Por eso reviso además **el dominio, el contenido, los enlaces y el contexto**.
:::

## Método de análisis

1. **Remitente**: nombre visible, dirección real y `Reply-To`. ¿Coinciden? ¿El dominio imita a otro?
2. **Cabeceras**: `Authentication-Results`, y los `Received` **de abajo hacia arriba** para ver el origen.
3. **Contenido**: urgencia, amenaza, premio, pedido fuera de lo normal.
4. **Enlaces**: a dónde llevan de verdad. Dominio, antigüedad, reputación. Ábrelos en una sandbox, nunca en tu equipo.
5. **Adjuntos**: tipo real, hash, sandbox. Desconfía de `.html`, `.iso`, `.lnk`, `.js`, `.zip` con clave y macros.
6. **Alcance**: ¿quién más lo recibió?, ¿quién hizo clic?, ¿quién escribió su clave?

:::dato Escribe los indicadores «desactivados»
En tickets y correos se escribe `hxxps://sitio[.]example` para que nadie haga clic por accidente. Se llama *defang*.
:::

## Si alguien cayó

| Qué hizo | Qué haces |
|---|---|
| Solo lo recibió | Retirar el correo de todos los buzones, bloquear remitente y URL |
| Hizo clic | Además: revisar proxy y EDR de ese equipo |
| Escribió su clave | Además: cambiar la clave, **revocar sesiones**, revisar MFA, inicios de sesión y reglas del buzón |
| Ejecutó un archivo | Además: **aislar el equipo**, analizar y escalar |

:::ojo Las reglas del buzón
Tras entrar a una cuenta, muchos atacantes crean una regla que mueve o reenvía los correos con palabras como «factura» o «pago». Si no la buscas, seguirán leyendo aunque cambies la clave (T1114.003 y T1564.008).
:::

:::practica Analiza correos reales
En el [Laboratorio de phishing](#/practica/phishing) revisas mensajes con sus cabeceras y decides.
:::

:::quiz
? Un correo pasa SPF y DKIM para `boletin.example`, pero el `From` visible dice `banco.example`. ¿Qué resultado da DMARC?
- Pasa, porque SPF y DKIM pasaron
+ Falla, porque no hay alineación con el dominio del `From`
- No se evalúa
- Depende del antivirus
= DMARC exige que al menos uno de los dos pase y además coincida con el dominio visible.

? ¿En qué orden se leen las cabeceras `Received` para encontrar el origen?
- De arriba hacia abajo
+ De abajo hacia arriba
- Alfabético
- No importa
= Cada servidor agrega la suya arriba, así que la primera en el tiempo es la de más abajo. Ojo: las que puso el atacante pueden ser falsas.

? Una persona escribió su contraseña en un sitio falso. ¿Qué conjunto de acciones es correcto?
- Solo cambiar la contraseña
- Formatear el equipo
+ Cambiar la clave, revocar sesiones, revisar MFA y reglas del buzón
- Bloquear el dominio y cerrar el ticket
= Si el atacante ya abrió sesión, cambiar la clave no lo expulsa.

? ¿Qué caracteriza a un BEC?
- Siempre lleva malware
- Se envía a miles de personas
+ Suplanta a un directivo o proveedor para lograr un pago, muchas veces sin enlaces
- Solo ocurre por SMS
= Al no tener enlaces ni adjuntos, los filtros técnicos lo detectan menos. El control clave es verificar por otro canal.

? ¿Qué política DMARC ordena rechazar los correos que fallan?
- `p=none`
- `p=quarantine`
+ `p=reject`
- `p=deny`
= `none` solo monitorea y `quarantine` los manda a correo no deseado.
:::
