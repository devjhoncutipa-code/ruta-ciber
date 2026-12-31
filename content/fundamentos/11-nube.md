---
titulo: Seguridad en la nube
resumen: Quién protege qué, los errores más comunes y los registros que debes pedir.
---
En la nube casi nunca hay un «hackeo» del proveedor. Hay **configuraciones equivocadas y credenciales filtradas** del cliente.

## Responsabilidad compartida

| | Local | IaaS | PaaS | SaaS |
|---|---|---|---|---|
| Datos y accesos | Tú | **Tú** | **Tú** | **Tú** |
| Aplicación | Tú | Tú | Tú | Proveedor |
| Sistema operativo | Tú | Tú | Proveedor | Proveedor |
| Red física y centro de datos | Tú | Proveedor | Proveedor | Proveedor |

> Los **datos y las identidades** siempre son tu responsabilidad.

- **IaaS**: máquinas virtuales. **PaaS**: plataforma para tu código. **SaaS**: el software listo, como Microsoft 365.

## Los errores de siempre

1. Almacenamiento abierto al público.
2. Claves de acceso publicadas en un repositorio de código.
3. Permisos excesivos: «administrador para que funcione».
4. Cuentas sin MFA.
5. Puertos de gestión abiertos a `0.0.0.0/0`.
6. Registros desactivados: cuando los necesitas, no existen.

## Registros que importan

| Plataforma | Actividad de administración | Identidad | Red |
|---|---|---|---|
| **AWS** | CloudTrail | IAM en CloudTrail | VPC Flow Logs |
| **Azure / Microsoft 365** | Activity Log, Unified Audit Log | Inicios de sesión de Entra ID | VNet flow logs |
| **Google Cloud** | Cloud Audit Logs | Cloud Audit Logs | VPC Flow Logs |

## Señales de alerta

- Inicio de sesión correcto desde un país inusual o con **viaje imposible**.
- Nueva **regla de buzón** que reenvía o esconde correos.
- Consentimiento a una aplicación OAuth desconocida con permisos de lectura de correo.
- Creación de una clave de acceso o de un usuario fuera de horario.
- Alguien desactiva los registros de auditoría.
- Máquinas de gran tamaño en una región que no usas: minería de criptomonedas.

:::entrevista Encuentras una clave de acceso de AWS en un repositorio público. ¿Qué haces?
La trato como **comprometida**, porque hay bots que las encuentran en minutos. **Desactivo y reemplazo la clave** de inmediato. Borrarla del código no basta: queda en el historial. En **CloudTrail** reviso todo lo que hizo esa clave: recursos creados, permisos cambiados, datos leídos y otras claves generadas para persistir.

Después reviso los costos y todas las regiones, documento la línea de tiempo y propongo prevención: roles temporales en lugar de claves fijas y un escáner de secretos en el repositorio.
:::

## Contenedores en breve

Un contenedor comparte el kernel del equipo, no es una máquina virtual. Riesgos típicos: imágenes con vulnerabilidades, contenedores con privilegios, secretos dentro de la imagen y la API de Docker (2375) o de Kubernetes (6443) expuesta.

:::quiz
? En un servicio SaaS, ¿qué sigue siendo responsabilidad del cliente?
- El parcheo del sistema operativo
- La seguridad del centro de datos
+ Los datos y quién accede a ellos
- La aplicación
= En todos los modelos conservas la responsabilidad de tus datos e identidades.

? ¿Qué registro de AWS muestra quién creó un usuario o cambió un permiso?
- VPC Flow Logs
+ CloudTrail
- Route 53
- S3
= CloudTrail guarda las llamadas a la API. Los Flow Logs muestran conexiones de red.

? Aparecen máquinas virtuales muy grandes en una región que nunca usas. ¿Cuál es la hipótesis más probable?
- Una actualización del proveedor
+ Credenciales robadas usadas para minar criptomonedas
- Un fallo de facturación
- Un ataque DDoS entrante
= Es de los abusos más comunes tras el robo de claves de nube.
:::
