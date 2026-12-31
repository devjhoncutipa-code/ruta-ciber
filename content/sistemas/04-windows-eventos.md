---
titulo: Eventos de Windows
resumen: Los identificadores que preguntan en toda entrevista y cómo contar una historia con ellos.
---
El Visor de eventos guarda miles de identificadores. Con unos veinte cubres casi todas las alertas de un nivel 1.

## Los que debes saber

Filtra por categoría o escribe un número. También están en [Consulta](#/consulta/eventos).

@@widget eventos

## Tipos de inicio de sesión

El 4624 siempre trae un **tipo**. Es tan importante como el evento.

| Tipo | Nombre | Significa |
|---|---|---|
| 2 | Interactivo | Sentado frente al equipo |
| 3 | Red | Carpeta compartida, PsExec, WMI |
| 4 | Lote | Tarea programada |
| 5 | Servicio | Un servicio arrancó |
| 7 | Desbloqueo | Volvió a su sesión |
| 8 | Red en texto claro | Clave enviada sin protección |
| 9 | Credenciales nuevas | `runas /netonly` |
| **10** | Remoto interactivo | **RDP** |
| 11 | En caché | Sin contacto con el dominio |

:::ojo RDP también puede mostrar tipo 3
Con NLA activo, la autenticación ocurre primero por red. Verás un 4624 tipo 3 y luego uno tipo 10, y los **fallos** de RDP suelen quedar como 4625 **tipo 3**. No descartes RDP solo por no ver el 10.
:::

## Por qué falló un 4625

El campo **Sub Status** lo dice:

| Código | Motivo |
|---|---|
| `0xC0000064` | El usuario no existe |
| `0xC000006A` | Contraseña incorrecta |
| `0xC0000234` | Cuenta bloqueada |
| `0xC0000072` | Cuenta deshabilitada |
| `0xC0000071` | Contraseña vencida |

Muchos `0xC0000064` significan que alguien **adivina nombres** de usuario.

## Contar la historia

```log
02:14  4625 ×312  usuarios varios  desde 203.0.113.45     ← spraying
02:37  4624 tipo 10  mrojas        desde 203.0.113.45     ← entró
02:41  4688  powershell.exe -enc…  usuario mrojas         ← ejecuta
02:44  4720  se creó soporte_ti                           ← persiste
02:45  4732  soporte_ti → Administradores                 ← eleva
03:20  1102  se borró el registro de seguridad            ← se cubre
```

Seis eventos, un ataque completo. **Eso es correlacionar.**

:::entrevista ¿Qué eventos de Windows vigilarías primero?
Agrupo por lo que me cuentan. **Accesos**: 4624, 4625 y 4672, que indica privilegios especiales. **Cuentas**: 4720 creación, 4732 y 4728 agregado a grupos, 4740 bloqueo. **Ejecución y persistencia**: 4688 procesos, 4698 tarea programada, 7045 servicio nuevo. **Evasión**: 1102, borrado del registro. **Kerberos**: 4768, 4769 y 4771.

El 1102 lo trato como prioridad alta casi siempre, porque hay pocos motivos legítimos para borrar el registro de seguridad.
:::

:::dato Hay que activarlos
El 4688 no se registra por defecto, y la **línea de comandos** requiere una política aparte. Si en tu primer día no la ves en el SIEM, propón activarla: es una mejora enorme con poco esfuerzo.
:::

:::quiz
? ¿Qué evento indica que se borró el registro de seguridad?
- 4625
- 4740
+ 1102
- 7045
= Es de los indicadores más claros de que alguien intenta ocultarse (T1685.005).

? Un 4624 con tipo de inicio 10 corresponde a…
- Una carpeta compartida
+ Escritorio remoto
- Un servicio
- Un desbloqueo de pantalla
= El tipo 10 es *RemoteInteractive*. El 3 es red y el 5 servicio.

? ¿Qué evento registra la creación de una cuenta de usuario?
+ 4720
- 4726
- 4732
- 4688
= 4726 es eliminación, 4732 agregado a un grupo local y 4688 proceso nuevo.

? Ves cientos de 4625 con Sub Status `0xC0000064`. ¿Qué ocurre?
- La clave es incorrecta
+ Prueban nombres de usuario que no existen
- Las cuentas están bloqueadas
- El dominio está caído
= Es enumeración o spraying con una lista de nombres genérica.

? ¿Qué evento muestra un usuario agregado a un grupo local como Administradores?
- 4720
- 4728
+ 4732
- 4672
= 4728 es para grupos globales del dominio. 4732 es para grupos locales.
:::
