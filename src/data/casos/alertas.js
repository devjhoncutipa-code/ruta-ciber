/* Cola de la consola SOC. v: vp (ataque real), vpb (real pero autorizado), fp (falso positivo). */
export const veredictos = [
  { id: 'vp', n: 'Verdadero positivo', d: 'Hay un ataque o un intento real' },
  { id: 'vpb', n: 'Positivo benigno', d: 'Ocurrió, pero estaba autorizado' },
  { id: 'fp', n: 'Falso positivo', d: 'La regla se equivocó' },
]
export const severidades = ['Baja', 'Media', 'Alta', 'Crítica']
export const acciones = [
  { id: 'aislar', n: 'Aislar el equipo y escalar' },
  { id: 'cuenta', n: 'Deshabilitar la cuenta, revocar sesiones y escalar' },
  { id: 'bloquear', n: 'Bloquear el origen o indicador y vigilar' },
  { id: 'ajustar', n: 'Cerrar y pedir ajuste de la regla' },
  { id: 'cerrar', n: 'Documentar y cerrar' },
]

export const alertas = [
  {
    id: 'QLL-3101', hora: '02:37', titulo: 'Acceso RDP correcto tras cientos de fallos', regla: 'WIN-RDP-007', equipo: 'SRV-RDP01', usuario: 'mrojas', fuente: 'SIEM',
    registros: `02:14:03 4625 SRV-RDP01 user=administrador src=203.0.113.45 tipo=10 sub=0xC000006A
02:14:09 4625 SRV-RDP01 user=soporte       src=203.0.113.45 tipo=10 sub=0xC0000064
… 310 eventos 4625 más, 24 cuentas distintas, mismo origen
02:37:12 4624 SRV-RDP01 user=mrojas        src=203.0.113.45 tipo=10
02:41:20 4688 SRV-RDP01 user=mrojas powershell.exe -NoP -W Hidden -Enc SQBuAHYA… (recortado)`,
    contexto: [['SRV-RDP01', 'Servidor de acceso remoto. Criticidad alta.'], ['mrojas', 'Operaciones. Horario de 8:00 a 18:00. Nunca entró de madrugada.'], ['VPN', 'mrojas no tiene sesión de VPN activa.']],
    intel: '203.0.113.45: reportada 214 veces por fuerza bruta en el último mes. Proveedor de alojamiento fuera del país.',
    v: 'vp', sev: 3, acc: ['aislar'], parcial: ['cuenta'], tec: 'T1110.003',
    clave: 'El 4624 desde la misma IP que falló 312 veces: el ataque tuvo éxito.',
    ex: 'Pocas claves contra muchas cuentas es password spraying. Entró como mrojas y a los cuatro minutos ejecutó PowerShell oculto. Hay alguien dentro del servidor: aislarlo corta el acceso y conserva la evidencia. Deshabilitar mrojas también hace falta, pero solo eso no detiene lo que ya se ejecuta.',
  },
  {
    id: 'QLL-3102', hora: '02:58', titulo: 'Muchos tickets Kerberos con cifrado RC4', regla: 'AD-KRB-003', equipo: 'SRV-DC01', usuario: 'mrojas', fuente: 'SIEM',
    registros: `02:58:01 4769 SRV-DC01 user=mrojas servicio=svc_sql    cifrado=0x17 src=10.20.30.11
02:58:01 4769 SRV-DC01 user=mrojas servicio=svc_web    cifrado=0x17 src=10.20.30.11
02:58:02 4769 SRV-DC01 user=mrojas servicio=svc_backup cifrado=0x17 src=10.20.30.11
… 18 servicios distintos en 9 segundos`,
    contexto: [['SRV-DC01', 'Controlador de dominio. Criticidad máxima.'], ['Historial', 'mrojas pide de 2 a 4 tickets al día, con cifrado AES (0x12).'], ['Relación', 'El origen 10.20.30.11 es SRV-RDP01, el equipo de la alerta QLL-3101.']],
    intel: 'Sin indicadores externos: toda la actividad es interna.',
    v: 'vp', sev: 3, acc: ['cuenta', 'aislar'], parcial: [], tec: 'T1558.003',
    clave: '18 servicios en segundos y con cifrado 0x17 (RC4), que se descifra más fácil fuera de línea.',
    ex: 'Es Kerberoasting: pide tickets de cuentas de servicio para adivinar sus claves sin conexión. Escala junto con QLL-3101, porque es el mismo atacante. Habrá que cambiar las claves de esas 18 cuentas.',
  },
  {
    id: 'QLL-3103', hora: '03:06', titulo: 'Servicio nuevo instalado de forma remota', regla: 'WIN-SVC-002', equipo: 'SRV-FILES01', usuario: 'soporte_ti', fuente: 'SIEM',
    registros: `02:44:10 4720 SRV-DC01    creador=mrojas cuenta_nueva=soporte_ti
02:45:02 4732 SRV-DC01    creador=mrojas miembro=soporte_ti grupo=Administradores
03:06:18 4624 SRV-FILES01 user=soporte_ti src=10.20.30.11 tipo=3
03:06:19 7045 SRV-FILES01 servicio=PSEXESVC ruta=%SystemRoot%\\PSEXESVC.exe`,
    contexto: [['SRV-FILES01', 'Archivos de Contabilidad y Gerencia.'], ['soporte_ti', 'Creada hoy a las 02:44. No figura en los pedidos de TI.'], ['Cambios', 'No hay mantenimiento programado esta noche.']],
    intel: 'PsExec es una utilidad legítima de Microsoft. También la usan muchos atacantes para moverse.',
    v: 'vp', sev: 3, acc: ['aislar'], parcial: ['cuenta'], tec: 'T1021.002',
    clave: 'Una cuenta creada hace 22 minutos administra otro servidor de madrugada.',
    ex: 'El servicio PSEXESVC es el rastro de PsExec en el destino. Que la herramienta sea legítima no la hace autorizada: no hay cambio aprobado y la cuenta es del atacante. Es movimiento lateral.',
  },
  {
    id: 'QLL-3104', hora: '03:15', titulo: 'Salida de datos inusual hacia internet', regla: 'FW-EXF-001', equipo: 'SRV-FILES01', usuario: '—', fuente: 'Firewall',
    registros: `03:12:04 action=accept srcip=10.20.30.20 dstip=198.51.100.77 dstport=443 sentbyte=4509715660 rcvdbyte=1840221 policyid=12
Promedio de SRV-FILES01 hacia internet en 30 días: 41 MB por día`,
    contexto: [['SRV-FILES01', 'Archivos de Contabilidad y Gerencia. No necesita salir a internet.'], ['Respaldo', 'El respaldo va a SRV-BACKUP (10.20.30.50), no a internet.'], ['Relación', 'Mismo equipo de la alerta QLL-3103.']],
    intel: '198.51.100.77: servicio de almacenamiento de archivos con registro anónimo.',
    v: 'vp', sev: 3, acc: ['aislar'], parcial: ['bloquear'], tec: 'T1567.002',
    clave: '4,2 GB enviados y casi nada recibido, a un destino que nadie usa.',
    ex: 'Cien veces su volumen normal, de madrugada y tras el movimiento lateral: robo de datos. Bloquear la IP ayuda, pero el atacante sigue en el equipo y usará otra. Avisa de que hay posible fuga de datos personales: Legal debe saberlo pronto.',
  },
  {
    id: 'QLL-3105', hora: '07:20', titulo: 'Fallos repetidos de una cuenta', regla: 'WIN-AUTH-001', equipo: 'SRV-FILES01', usuario: 'svc_impresion', fuente: 'SIEM',
    registros: `07:00:01 4625 SRV-FILES01 user=svc_impresion src=10.20.30.31 tipo=3 sub=0xC0000071
07:05:01 4625 SRV-FILES01 user=svc_impresion src=10.20.30.31 tipo=3 sub=0xC0000071
07:10:01 4625 SRV-FILES01 user=svc_impresion src=10.20.30.31 tipo=3 sub=0xC0000071
… cada 5 minutos exactos desde ayer`,
    contexto: [['svc_impresion', 'Cuenta del servicio de impresión que corre en SRV-APP01.'], ['10.20.30.31', 'SRV-APP01, servidor interno.'], ['Directorio', 'La clave de svc_impresion venció ayer a las 00:00.']],
    intel: 'IP interna: sin reputación externa.',
    v: 'fp', sev: 0, acc: ['ajustar'], parcial: ['cerrar'], tec: null,
    clave: 'Subestado 0xC0000071: contraseña vencida. Intervalo exacto de una tarea programada.',
    ex: 'Nadie adivina nada: un servicio insiste con una clave vencida. Abre un pedido a TI para renovarla y propone que la regla trate aparte el subestado 0xC0000071.',
  },
  {
    id: 'QLL-3106', hora: '08:12', titulo: 'Escaneo de puertos interno', regla: 'IDS-SCAN-004', equipo: 'Varios (254)', usuario: '—', fuente: 'IDS',
    registros: `08:00:02 ET SCAN 10.20.30.200 → 10.20.10.1:22,80,443,445,3389…
08:00:05 ET SCAN 10.20.30.200 → 10.20.10.2:22,80,443,445,3389…
… 254 destinos, 1000 puertos cada uno`,
    contexto: [['10.20.30.200', 'Escáner de vulnerabilidades del área de seguridad.'], ['Calendario', 'Escaneo mensual aprobado: 14/12, de 08:00 a 12:00. Pedido CHG-0412.'], ['Dueño', 'dtorres (TI) confirma la ejecución.']],
    intel: 'IP interna: sin reputación externa.',
    v: 'vpb', sev: 0, acc: ['ajustar'], parcial: ['cerrar'], tec: 'T1046',
    clave: 'El origen, la fecha y la hora coinciden con un cambio aprobado.',
    ex: 'La regla acertó: hubo un escaneo. Pero estaba autorizado. Pide una excepción limitada a esa IP y a ese horario; excluir la IP para siempre dejaría un punto ciego si alguien compromete el escáner.',
  },
  {
    id: 'QLL-3107', hora: '08:47', titulo: 'Word ejecuta PowerShell', regla: 'EDR-PROC-011', equipo: 'PC-CONTA-04', usuario: 'lvargas', fuente: 'EDR',
    registros: `08:44:51 WINWORD.EXE  "C:\\Users\\lvargas\\Downloads\\Factura_2291.docm"
08:45:07  └─ powershell.exe  -w hidden  (descarga desde cdn.quilla-pagos.example)
08:45:31      └─ conexión 198.51.100.140:80  684 KB recibidos
08:46:02 Nueva clave Run: HKCU\\…\\Run\\ActualizadorPDF`,
    contexto: [['PC-CONTA-04', 'Equipo de Contabilidad con acceso al sistema de pagos.'], ['lvargas', 'Recibió un correo de facturacion@quilla-pagos.example a las 08:41.'], ['EDR', 'Modo solo detección: no bloqueó la ejecución.']],
    intel: 'quilla-pagos.example: dominio registrado hace 3 días. No pertenece a la empresa.',
    v: 'vp', sev: 2, acc: ['aislar'], parcial: ['bloquear'], tec: 'T1566.001',
    clave: 'Office no tiene motivo para lanzar PowerShell oculto que descarga archivos.',
    ex: 'Un adjunto con macro descargó un programa y dejó persistencia en la clave Run. Aísla, busca quién más recibió el correo y retíralo de los buzones. Después, bloquea el dominio.',
  },
  {
    id: 'QLL-3108', hora: '09:03', titulo: 'Inicio de sesión desde dos países', regla: 'ID-GEO-002', equipo: 'Microsoft 365', usuario: 'jquispe', fuente: 'Identidad',
    registros: `08:31:10 Correcto jquispe Lima, PE       IP 192.0.2.14     Outlook móvil  MFA: satisfecho
08:52:44 Correcto jquispe Ámsterdam, NL  IP 198.51.100.210 Chrome/Windows MFA: satisfecho por token
09:01:12 Nueva regla de buzón: «Factura» → reenviar a archivo.jq@correo-libre.example`,
    contexto: [['jquispe', 'Ventas. Está en la oficina de Lima; lo confirma por teléfono.'], ['VPN', 'La empresa no usa VPN con salida en Países Bajos.'], ['Dispositivo', 'El Chrome de Ámsterdam no está registrado en la empresa.']],
    intel: '198.51.100.210: servidor alquilado, visto en campañas de robo de sesión.',
    v: 'vp', sev: 2, acc: ['cuenta'], parcial: [], tec: 'T1114.003',
    clave: 'La regla de reenvío creada desde el segundo país.',
    ex: 'El MFA figura «satisfecho por token»: robaron una sesión ya iniciada. Cambiar la clave no basta; hay que revocar sesiones, quitar la regla de reenvío y revisar qué correos salieron.',
  },
  {
    id: 'QLL-3109', hora: '09:30', titulo: 'Transferencia interna de gran volumen', regla: 'NET-VOL-001', equipo: 'SRV-FILES01', usuario: 'svc_backup', fuente: 'Firewall',
    registros: `01:00:03 action=accept srcip=10.20.30.20 dstip=10.20.30.50 dstport=445 sentbyte=40802189312 policyid=22
Días anteriores a la 01:00: 37 GB, 38 GB, 37 GB, 38 GB`,
    contexto: [['10.20.30.50', 'SRV-BACKUP, servidor de respaldo.'], ['svc_backup', 'Cuenta de la tarea nocturna de respaldo.'], ['Calendario', 'Respaldo diario a la 01:00.']],
    intel: 'Origen y destino internos.',
    v: 'vpb', sev: 0, acc: ['ajustar'], parcial: ['cerrar'], tec: null,
    clave: 'Mismo origen, destino, hora y tamaño que todas las noches.',
    ex: 'Es el respaldo. Conviene que la regla compare contra la línea base de ese par de equipos en lugar de usar un umbral fijo.',
  },
  {
    id: 'QLL-3110', hora: '10:05', titulo: 'Intentos de inyección SQL', regla: 'WAF-SQLI-001', equipo: 'web01', usuario: '—', fuente: 'WAF',
    registros: `10:01:14 203.0.113.88 GET /productos?id=1' OR '1'='1        403 bloqueado por WAF
10:01:15 203.0.113.88 GET /productos?id=1 UNION SELECT NULL--  403 bloqueado por WAF
… 146 peticiones, todas con respuesta 403. User-Agent: sqlmap/1.8`,
    contexto: [['web01', 'Sitio público de la empresa.'], ['WAF', 'Modo bloqueo activo.'], ['Base de datos', 'Sin consultas anómalas ni errores en ese intervalo.']],
    intel: '203.0.113.88: vista en escaneos automáticos.',
    v: 'vp', sev: 1, acc: ['bloquear'], parcial: ['cerrar'], tec: 'T1190',
    clave: 'Las 146 peticiones recibieron 403: ninguna llegó a la aplicación.',
    ex: 'Es un ataque real, aunque sin éxito: por eso es verdadero positivo y no falso. Bloquea el origen y revisa si alguna petición suya recibió un 200.',
  },
  {
    id: 'QLL-3111', hora: '10:40', titulo: 'Volumen anómalo de consultas DNS', regla: 'DNS-TUN-001', equipo: 'PC-VENTAS-07', usuario: 'cmendoza', fuente: 'DNS',
    registros: `10:22:01 10.20.10.37 TXT mfrggzdfmztwq2lknnwg23tpobyxe43u….t1.actualiza-cdn.example
10:22:02 10.20.10.37 TXT nbswy3dpeb3w64tmmqqho2dfebxgk3df….t1.actualiza-cdn.example
… 1 900 consultas TXT en 30 minutos. Longitud media del nombre: 77 caracteres`,
    contexto: [['PC-VENTAS-07', 'Equipo de cmendoza (Ventas).'], ['Línea base', 'Un equipo de Ventas hace unas 40 consultas TXT al mes.'], ['Software', 'Ningún programa instalado usa actualiza-cdn.example.']],
    intel: 'actualiza-cdn.example: registrado hace 9 días. Sin sitio web.',
    v: 'vp', sev: 2, acc: ['aislar'], parcial: ['bloquear'], tec: 'T1071.004',
    clave: 'Subdominios largos, aleatorios y siempre distintos, con registros TXT.',
    ex: 'Alguien mete datos en los nombres consultados: un túnel DNS. Aísla el equipo, bloquea el dominio en el DNS interno y busca qué proceso hacía las consultas.',
  },
  {
    id: 'QLL-3112', hora: '11:18', titulo: 'Cuatro solicitudes de MFA rechazadas', regla: 'ID-MFA-003', equipo: 'Microsoft 365', usuario: 'rsalas', fuente: 'Identidad',
    registros: `11:10:02 Clave correcta rsalas São Paulo, BR IP 192.0.2.140 MFA: rechazado por el usuario
11:11:15 Clave correcta rsalas São Paulo, BR IP 192.0.2.140 MFA: rechazado por el usuario
11:12:40 Clave correcta rsalas São Paulo, BR IP 192.0.2.140 MFA: sin respuesta
11:14:03 Clave correcta rsalas São Paulo, BR IP 192.0.2.140 MFA: rechazado por el usuario`,
    contexto: [['rsalas', 'Gerencia. Está en Lima y reportó «avisos raros en el celular».'], ['Sesiones', 'Ningún acceso correcto desde esa IP.'], ['Filtraciones', 'Su correo figura en una filtración pública de octubre.']],
    intel: '192.0.2.140: sin reportes previos.',
    v: 'vp', sev: 2, acc: ['cuenta'], parcial: ['bloquear'], tec: 'T1621',
    clave: 'La clave ya era correcta: solo el MFA detuvo el acceso.',
    ex: 'Que haya fallado no la vuelve menor: el atacante tiene la clave de Gerencia y basta un toque por cansancio. Cambia la clave, revoca sesiones y activa la coincidencia de número en el MFA.',
  },
  {
    id: 'QLL-3113', hora: '12:02', titulo: 'Archivo marcado como malicioso', regla: 'AV-HASH-009', equipo: 'PC-TI-01', usuario: 'dtorres', fuente: 'Antivirus',
    registros: `12:00:41 Detección heurística «Generic.Suspicious» en C:\\Herramientas\\inventario.exe
SHA-256: 7d1f…c0a9   Firma digital: Quilla S. A. (válida)
Acción: en cuarentena`,
    contexto: [['inventario.exe', 'Programa interno de TI, versión 2.4 publicada hoy a las 11:30.'], ['Repositorio', 'El hash coincide con el publicado por el equipo de desarrollo.'], ['Comportamiento', 'En sandbox: solo lee el inventario y lo envía a SRV-APP01.']],
    intel: '0 de 71 motores lo detectan. Archivo visto por primera vez hoy.',
    v: 'fp', sev: 0, acc: ['ajustar'], parcial: ['cerrar'], tec: null,
    clave: 'El hash coincide con el oficial y la firma es válida.',
    ex: 'Un ejecutable nuevo y poco visto dispara la heurística. Confirmaste origen, firma y comportamiento: es falso positivo. Pide la excepción por firma o hash, nunca por carpeta completa.',
  },
  {
    id: 'QLL-3114', hora: '12:30', titulo: 'Usuario nuevo con UID 0 en web01', regla: 'LNX-SSH-005', equipo: 'web01', usuario: 'root', fuente: 'SIEM',
    registros: `02:19:40 sshd: Accepted password for deploy from 192.0.2.66 port 50122
02:21:03 sudo: deploy : TTY=pts/0 ; USER=root ; COMMAND=/bin/bash
02:24:11 useradd: new user: name=sysupd, UID=0, GID=0, home=/var/tmp`,
    contexto: [['web01', 'Servidor web expuesto a internet.'], ['deploy', 'Cuenta de publicación. Siempre entra con clave SSH desde 10.20.20.0/24.'], ['Alerta', 'Llegó con diez horas de retraso por un corte en la recolección.']],
    intel: '192.0.2.66: reportada por fuerza bruta contra SSH.',
    v: 'vp', sev: 3, acc: ['aislar'], parcial: ['cuenta'], tec: 'T1136.001',
    clave: 'Un usuario nuevo con UID 0 equivale a otro root: persistencia.',
    ex: 'Adivinaron la clave de deploy, abrieron una consola de root con sudo y crearon una puerta trasera. Aísla, conserva evidencia y reconstruye el servidor desde una imagen limpia. Anota también el retraso de los registros: es un problema propio.',
  },
]

export function evaluarAlerta(a, r) {
  const v = r.v === a.v ? 40 : (r.v !== 'vp') === (a.v !== 'vp') ? 20 : 0
  const s = [20, 10, 0, 0][Math.abs(r.sev - a.sev)]
  const c = a.acc.includes(r.acc) ? 25 : a.parcial.includes(r.acc) ? 12 : 0
  const t = r.clave === a.clave ? 15 : 0
  return { v, s, c, t, total: v + s + c + t }
}
/* La cuarta decisión: qué dato fue decisivo. Los distractores son claves de otras alertas. */
export const opcionesClave = (a, azar) => azar.barajar([a.clave, ...azar.barajar(alertas.filter((x) => x !== a)).slice(0, 2).map((x) => x.clave)])
