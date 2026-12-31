/*
 * Eventos de Windows.
 * v: 3 revisar siempre, 2 depende del contexto, 1 informativo.
 * k: imprescindible para una entrevista.
 */
export const gruposEventos = {
  acceso: 'Accesos',
  cuentas: 'Cuentas y grupos',
  ejecucion: 'Ejecución',
  persistencia: 'Persistencia',
  evasion: 'Registros y defensas',
  kerberos: 'Kerberos y NTLM',
  recursos: 'Carpetas y objetos',
  rdp: 'Escritorio remoto',
  sistema: 'Sistema',
}

const SEG = 'Seguridad'
const e = (id, n, g, v, d, extra = {}) => ({ id, n, g, v, d, log: SEG, k: false, ...extra })
const K = { k: true }

export const eventos = [
  e(4624, 'Inicio de sesión correcto', 'acceso', 2, 'Mira el tipo de inicio, la IP de origen y la hora. Tipo 10 es RDP y tipo 3 es red.', K),
  e(4625, 'Inicio de sesión fallido', 'acceso', 2, 'Muchos en una cuenta: fuerza bruta. Pocos en muchas cuentas: spraying.', { ...K, m: 'T1110' }),
  e(4634, 'Cierre de sesión', 'acceso', 1, 'Con el 4624 permite calcular cuánto duró la sesión.'),
  e(4647, 'Cierre de sesión iniciado por el usuario', 'acceso', 1, 'La persona cerró la sesión a propósito.'),
  e(4648, 'Inicio con credenciales explícitas', 'acceso', 2, 'Alguien usó otra cuenta desde su sesión, como con runas. Útil para ver movimiento lateral.', { ...K, m: 'T1078' }),
  e(4672, 'Privilegios especiales asignados', 'acceso', 2, 'Inició sesión una cuenta con permisos de administrador.', K),

  e(4720, 'Cuenta de usuario creada', 'cuentas', 3, 'Compara con las altas aprobadas. Mira quién la creó.', { ...K, m: 'T1136' }),
  e(4722, 'Cuenta habilitada', 'cuentas', 2, 'Reactivar una cuenta antigua es una forma discreta de persistir.', { m: 'T1098' }),
  e(4723, 'Un usuario intentó cambiar su contraseña', 'cuentas', 1, 'Cambio hecho por la propia persona.'),
  e(4724, 'Se intentó restablecer una contraseña', 'cuentas', 2, 'Alguien cambió la clave de otra cuenta. Verifica que haya una solicitud.', { ...K, m: 'T1098' }),
  e(4725, 'Cuenta deshabilitada', 'cuentas', 1, 'Normal en bajas de personal.'),
  e(4726, 'Cuenta eliminada', 'cuentas', 2, 'Una cuenta creada y borrada en poco tiempo es sospechosa.', K),
  e(4728, 'Usuario agregado a un grupo global', 'cuentas', 3, 'Crítico si el grupo es Domain Admins.', { ...K, m: 'T1098' }),
  e(4732, 'Usuario agregado a un grupo local', 'cuentas', 3, 'Crítico si el grupo es Administradores.', { ...K, m: 'T1098' }),
  e(4738, 'Cuenta de usuario modificada', 'cuentas', 1, 'Revisa si se quitó la caducidad de la clave o se cambió la delegación.'),
  e(4740, 'Cuenta bloqueada', 'cuentas', 2, 'El evento indica desde qué equipo se originó el bloqueo.', { ...K, m: 'T1110' }),
  e(4756, 'Usuario agregado a un grupo universal', 'cuentas', 3, 'Crítico si el grupo es Enterprise Admins.', { m: 'T1098' }),
  e(4767, 'Cuenta desbloqueada', 'cuentas', 1, 'Relaciónalo con un ticket de soporte.'),

  e(4688, 'Proceso creado', 'ejecucion', 2, 'Activa la política para guardar la línea de comandos. Mira el proceso padre.', { ...K, m: 'T1059' }),
  e(4103, 'PowerShell: comandos y parámetros', 'ejecucion', 2, 'Detalle de cada comando ejecutado.', { log: 'PowerShell', m: 'T1059.001' }),
  e(4104, 'PowerShell: bloque de código', 'ejecucion', 3, 'Guarda el código ya decodificado, aunque se haya lanzado con -enc.', { ...K, log: 'PowerShell', m: 'T1059.001' }),

  e(4697, 'Servicio instalado', 'persistencia', 3, 'La versión del 7045 en el registro de seguridad.', { m: 'T1543.003' }),
  e(7045, 'Servicio nuevo instalado', 'persistencia', 3, 'PsExec deja PSEXESVC. Un nombre aleatorio o una ruta temporal son mala señal.', { ...K, log: 'Sistema', m: 'T1543.003' }),
  e(7040, 'Cambió el tipo de inicio de un servicio', 'persistencia', 2, 'Vigila si alguien desactiva un servicio de seguridad.', { log: 'Sistema' }),
  e(4698, 'Tarea programada creada', 'persistencia', 3, 'Mira qué ejecuta y con qué cuenta.', { ...K, m: 'T1053.005' }),
  e(4699, 'Tarea programada eliminada', 'persistencia', 2, 'Crear y borrar una tarea en minutos es típico de ejecución remota.', { m: 'T1053.005' }),
  e(4702, 'Tarea programada modificada', 'persistencia', 2, 'Una tarea legítima puede usarse para esconder algo.', { m: 'T1053.005' }),

  e(1102, 'Registro de seguridad borrado', 'evasion', 3, 'Casi no hay motivos legítimos. El evento dice qué cuenta lo hizo.', { ...K, m: 'T1685.005' }),
  e(104, 'Registro borrado', 'evasion', 3, 'Se borró otro registro, como Sistema o Aplicación.', { log: 'Sistema', m: 'T1685.005' }),
  e(4719, 'Política de auditoría modificada', 'evasion', 3, 'Alguien cambió qué se registra. Puede dejarte sin visibilidad.', { ...K, m: 'T1685' }),
  e(1116, 'Defender detectó una amenaza', 'evasion', 3, 'Revisa la ruta, el usuario y si fue bloqueada.', { ...K, log: 'Defender' }),
  e(1117, 'Defender actuó sobre una amenaza', 'evasion', 2, 'Indica si la puso en cuarentena, la quitó o falló.', { log: 'Defender' }),
  e(5001, 'Protección en tiempo real desactivada', 'evasion', 3, 'Muy común justo antes de un ransomware.', { ...K, log: 'Defender', m: 'T1685' }),
  e(5007, 'Configuración de Defender modificada', 'evasion', 3, 'Revisa si se agregó una exclusión.', { log: 'Defender', m: 'T1685' }),

  e(4768, 'Se pidió un TGT de Kerberos', 'kerberos', 1, 'Inicio de sesión en el dominio. Se registra en el controlador.', K),
  e(4769, 'Se pidió un ticket de servicio', 'kerberos', 2, 'Muchos en poco tiempo y con cifrado 0x17 apuntan a Kerberoasting.', { ...K, m: 'T1558.003' }),
  e(4771, 'Falló la autenticación previa de Kerberos', 'kerberos', 2, 'Código 0x18: contraseña incorrecta. Es el equivalente al 4625 en el dominio.', { ...K, m: 'T1110' }),
  e(4776, 'Validación de credenciales NTLM', 'kerberos', 2, 'Muestra uso de NTLM. Útil para ver ataques que no usan Kerberos.', K),

  e(4662, 'Operación sobre un objeto del directorio', 'recursos', 3, 'Permisos de replicación desde un equipo que no es controlador: DCSync.', { m: 'T1003.006' }),
  e(5140, 'Acceso a una carpeta compartida', 'recursos', 2, 'ADMIN$ o C$ desde una estación de trabajo merece revisión.', { ...K, m: 'T1021.002' }),
  e(5145, 'Acceso detallado a un archivo compartido', 'recursos', 1, 'Muestra el archivo exacto. Genera mucho volumen.', { m: 'T1021.002' }),

  e(1149, 'RDP: autenticación de red aceptada', 'rdp', 2, 'Conexión de red al escritorio remoto. Con NLA, indica que las credenciales pasaron.', { log: 'RDP', m: 'T1021.001' }),
  e(21, 'RDP: sesión iniciada', 'rdp', 2, 'Incluye la IP de origen.', { log: 'RDP', m: 'T1021.001' }),
  e(24, 'RDP: sesión desconectada', 'rdp', 1, 'Se cerró la ventana, pero la sesión puede seguir viva.', { log: 'RDP' }),
  e(25, 'RDP: sesión reconectada', 'rdp', 1, 'Volvió a una sesión que ya existía.', { log: 'RDP' }),

  e(1074, 'Apagado o reinicio solicitado', 'sistema', 1, 'Dice quién y por qué.', { log: 'Sistema' }),
  e(6005, 'El registro de eventos se inició', 'sistema', 1, 'Sirve como hora de encendido.', { log: 'Sistema' }),
  e(6006, 'El registro de eventos se detuvo', 'sistema', 1, 'Sirve como hora de apagado normal.', { log: 'Sistema' }),
  e(6008, 'Apagado inesperado', 'sistema', 2, 'Corte de energía, bloqueo o reinicio forzado.', { log: 'Sistema' }),
  e(7036, 'Un servicio cambió de estado', 'sistema', 1, 'Un servicio se inició o se detuvo.', { log: 'Sistema' }),
]

export const tiposInicio = [
  { id: 2, n: 'Interactivo', d: 'Sentado frente al equipo.' },
  { id: 3, n: 'Red', d: 'Carpeta compartida, PsExec o WMI. Los fallos de RDP con NLA también aparecen así.' },
  { id: 4, n: 'Lote', d: 'Tarea programada.' },
  { id: 5, n: 'Servicio', d: 'Un servicio arrancó con esa cuenta.' },
  { id: 7, n: 'Desbloqueo', d: 'La persona volvió a su sesión.' },
  { id: 8, n: 'Red en texto claro', d: 'La clave se envió sin protección.' },
  { id: 9, n: 'Credenciales nuevas', d: 'runas /netonly: usa otra identidad solo para la red.' },
  { id: 10, n: 'Remoto interactivo', d: 'Escritorio remoto (RDP).' },
  { id: 11, n: 'En caché', d: 'Entró sin contacto con el dominio, como un portátil fuera de la oficina.' },
]

export const subEstados = [
  { id: '0xC0000064', n: 'El usuario no existe', d: 'En cantidad, alguien está adivinando nombres.' },
  { id: '0xC000006A', n: 'Contraseña incorrecta', d: 'El usuario sí existe.' },
  { id: '0xC0000071', n: 'Contraseña vencida', d: 'Frecuente en cuentas de servicio olvidadas.' },
  { id: '0xC0000072', n: 'Cuenta deshabilitada', d: 'Alguien intenta usar una cuenta dada de baja.' },
  { id: '0xC000006F', n: 'Fuera del horario permitido', d: 'La cuenta tiene restricción de horas.' },
  { id: '0xC0000234', n: 'Cuenta bloqueada', d: 'Se superó el número de intentos.' },
]

/* Eventos de Sysmon. k: los que más se usan en un SOC. */
const s = (id, n, d, k = 0, m) => ({ id, n, d, k: !!k, m })
export const sysmon = [
  s(1, 'Proceso creado', 'Línea de comandos, hash, proceso padre y usuario. El más útil de todos.', 1, 'T1059'),
  s(2, 'Cambio de fecha de creación de un archivo', 'Alguien quiso que un archivo pareciera antiguo.', 0, 'T1070.006'),
  s(3, 'Conexión de red', 'Qué programa habló con qué IP y puerto.', 1, 'T1071'),
  s(4, 'Cambió el estado del servicio Sysmon', 'Si se detuvo sin motivo, investiga.'),
  s(5, 'Proceso terminado', 'Con el evento 1 da la duración.'),
  s(6, 'Controlador cargado', 'Un controlador sin firma o vulnerable puede desactivar defensas.', 0, 'T1685'),
  s(7, 'Biblioteca cargada', 'Detecta DLL maliciosas. Genera mucho volumen.', 0, 'T1574'),
  s(8, 'Hilo remoto creado', 'Un proceso ejecuta código dentro de otro: posible inyección.', 1, 'T1055'),
  s(9, 'Lectura directa del disco', 'Acceso sin pasar por el sistema de archivos.', 0, 'T1006'),
  s(10, 'Acceso a otro proceso', 'Clave para detectar lecturas de lsass.exe.', 1, 'T1003.001'),
  s(11, 'Archivo creado', 'Vigila carpetas temporales, de inicio y web.', 1, 'T1105'),
  s(12, 'Clave de registro creada o eliminada', 'Persistencia y cambios de configuración.', 0, 'T1112'),
  s(13, 'Valor de registro modificado', 'Muy útil con las claves Run.', 1, 'T1547.001'),
  s(14, 'Clave o valor renombrado', 'Poco frecuente, y por eso interesante.', 0, 'T1112'),
  s(15, 'Flujo alternativo de archivo creado', 'Registra la marca de «descargado de internet».', 0, 'T1564.004'),
  s(16, 'Cambió la configuración de Sysmon', 'Confirma que fue el equipo autorizado.'),
  s(17, 'Canalización con nombre creada', 'La usan herramientas de control como Cobalt Strike y PsExec.', 0, 'T1559'),
  s(18, 'Conexión a una canalización', 'La otra mitad del evento 17.', 0, 'T1559'),
  s(19, 'WMI: filtro registrado', 'Parte de la persistencia por WMI.', 0, 'T1546.003'),
  s(20, 'WMI: consumidor registrado', 'Define qué se ejecutará.', 0, 'T1546.003'),
  s(21, 'WMI: filtro unido a consumidor', 'La persistencia quedó activa.', 0, 'T1546.003'),
  s(22, 'Consulta DNS', 'Qué programa buscó qué dominio.', 1, 'T1071.004'),
  s(23, 'Archivo eliminado (con copia)', 'Guarda una copia de lo borrado.', 0, 'T1070.004'),
  s(24, 'Cambio en el portapapeles', 'Puede capturar datos sensibles. Actívalo con cuidado.', 0, 'T1115'),
  s(25, 'Proceso alterado', 'Detecta process hollowing y técnicas parecidas.', 0, 'T1055.012'),
  s(26, 'Archivo eliminado (solo registro)', 'Anota el borrado sin guardar copia.', 0, 'T1070.004'),
  s(27, 'Ejecutable bloqueado', 'Sysmon impidió crear un ejecutable.'),
  s(28, 'Borrado seguro bloqueado', 'Impidió que una herramienta destruyera un archivo.', 0, 'T1485'),
  s(29, 'Ejecutable detectado', 'Se creó un ejecutable nuevo en disco.', 0, 'T1105'),
  s(255, 'Error de Sysmon', 'Problema interno: revisa carga o configuración.'),
]
