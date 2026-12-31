/* Casos con decisiones. p: 0 a 3 puntos. va: siguiente nodo (null = fin). Algunos errores abren un paso extra. */
const o = (t, p, r, va) => ({ t, p, r, va })
export const incidentes = [
  {
    id: 'ransomware', titulo: 'Archivos bloqueados un lunes', nivel: 'Medio', leccion: 'soc/respuesta-incidentes', resumen: 'Contabilidad no puede abrir sus archivos. Diriges la primera hora.', inicio: 'a',
    lecciones: ['Contener rápido vale más que entender todo.', 'Aislar por red conserva la memoria; apagar la borra.', 'Un respaldo que el atacante puede tocar no es un respaldo.', 'Antes de restaurar, cierra la entrada.'],
    nodos: {
      a: { hora: '08:06', t: 'Kathy, de Contabilidad, llama: «Mis archivos terminan en .bloqueado y hay una nota que pide dinero». El EDR muestra que PC-CONTA-04 está renombrando archivos **ahora mismo** en la carpeta compartida de SRV-FILES01.', p: '¿Qué haces primero?', op: [
        o('Aislar PC-CONTA-04 desde el EDR', 3, 'El cifrado se detiene en segundos. El equipo sigue encendido y conserva la memoria.', 'b'),
        o('Pedirle que apague el equipo del botón', 1, 'Se detiene, pero pierdes la memoria, donde podía estar la clave de cifrado. Es aceptable solo si no puedes aislar.', 'b'),
        o('Leer la nota y buscar qué familia es', 0, 'Mientras lees, se cifran 9 000 archivos más.', 'a2'),
        o('Escribir un correo a tu jefatura y esperar', 0, 'Avisar es necesario, pero en paralelo. Nadie responde durante 12 minutos y el cifrado continúa.', 'a2')] },
      a2: { hora: '08:19', t: 'El daño creció: la carpeta de Gerencia también está cifrada. El equipo sigue activo.', p: '¿Ahora qué?', op: [
        o('Aislar PC-CONTA-04 ya', 2, 'Tarde, pero el cifrado se detiene.', 'b'),
        o('Desconectar todos los equipos de la empresa', 1, 'Se detiene, con un costo enorme. Un paro total se decide con Gerencia y cuando no sabes el alcance.', 'b')] },
      b: { hora: '08:22', t: 'El cifrado paró. El proceso era `archivos.exe`, lanzado por la cuenta `soporte_ti`, que nadie reconoce.', p: '¿Cómo averiguas el alcance?', op: [
        o('Buscar ese hash y esa cuenta en todos los equipos', 3, 'Aparecen dos equipos más: SRV-FILES01 y SRV-RDP01. La cuenta se creó anoche a las 02:44.', 'c'),
        o('Pasar el antivirus en PC-CONTA-04', 0, 'Limpia un equipo y no te dice nada del resto. Pierdes 25 minutos.', 'b2'),
        o('Preguntar por correo si alguien más tiene el problema', 1, 'Llegan respuestas confusas. Solo cuenta lo que la gente nota, no lo que está oculto.', 'c')] },
      b2: { hora: '08:49', t: 'Mientras tanto, SRV-RDP01 vuelve a conectarse con `198.51.100.23`. El atacante sigue dentro.', p: '¿Qué haces?', op: [
        o('Buscar el hash, la cuenta y la IP en toda la red', 2, 'Encuentras los tres equipos afectados.', 'c'), o('Bloquear solo esa IP en el firewall', 1, 'Corta un canal. Aún no sabes cuántos equipos hay, y él puede cambiar de IP.', 'c')] },
      c: { hora: '08:55', t: 'Hay tres equipos afectados y dos cuentas: `mrojas`, robada, y `soporte_ti`, creada por el atacante.', p: '¿Cómo contienes?', op: [
        o('Aislar los tres equipos, deshabilitar ambas cuentas, revocar sesiones y bloquear la IP', 3, 'Cierras equipos, identidades y red a la vez. No le queda por dónde volver.', 'd'),
        o('Cambiar la clave de mrojas', 1, 'Falta la otra cuenta y las sesiones ya abiertas. A los diez minutos entra con soporte_ti.', 'd'),
        o('Formatear los tres equipos', 0, 'Destruyes la evidencia antes de saber cómo entró. Si no cierras esa puerta, se repetirá.', 'd')] },
      d: { hora: '09:20', t: 'Gerencia pregunta: «Piden 4 bitcoins y dan 48 horas. ¿Pagamos?».', p: '¿Qué recomiendas?', op: [
        o('No decidirlo desde el SOC: revisar respaldos y reunir a Gerencia, Legal y asesoría externa', 3, 'Das hechos: qué se perdió, qué respaldo hay y los riesgos. Pagar no garantiza recuperar ni que borren lo robado.', 'e'),
        o('Pagar rápido para no perder dinero', 0, 'No garantiza nada, puede ser ilegal si el grupo está sancionado y te marca como pagador.', 'e'),
        o('Escribirles para negociar tú mismo', 0, 'Una respuesta improvisada complica la investigación. Eso le toca a especialistas con autorización.', 'e')] },
      e: { hora: '10:10', t: 'SRV-BACKUP tiene copias de anoche a la 01:00. El atacante entró a las 02:37 y conocía la cuenta `svc_backup`.', p: '¿Cómo recuperas?', op: [
        o('Verificar que el respaldo esté íntegro, reconstruir desde imagen limpia y restaurar después de cerrar la entrada', 3, 'La copia es anterior al acceso y está intacta. Restauras primero Contabilidad y vigilas esos equipos.', 'f'),
        o('Restaurar ya, encima de los mismos equipos', 1, 'Los archivos vuelven, pero la persistencia sigue ahí.', 'f'),
        o('Buscar un descifrador en internet y ejecutarlo', 0, 'Los descifradores falsos abundan. Solo sirven los de fuentes reconocidas y probados en una copia.', 'f')] },
      f: { hora: 'Miércoles', t: 'Todo funciona. El firewall muestra que a las 03:12 salieron **4,2 GB** de SRV-FILES01, con datos personales de clientes.', p: '¿Qué falta?', op: [
        o('Avisar a Legal por la fuga, y hacer la reunión de lecciones: MFA en RDP, respaldo aislado, regla para el patrón de acceso', 3, 'La fuga puede obligar a notificar en un plazo corto. Y las mejoras tienen responsable y fecha.', null),
        o('Cerrar el caso: el servicio volvió', 0, 'Quedó sin atender el robo de datos, y el RDP sigue expuesto sin MFA.', null),
        o('Enviar un curso de phishing a toda la empresa', 1, 'Nunca está de más, pero la entrada fue por RDP. La mejora debe responder a la causa.', null)] },
    },
  },
  {
    id: 'bec', titulo: 'El pago que nadie pidió', nivel: 'Básico', leccion: 'soc/playbooks', resumen: 'Una cuenta de correo comprometida y una transferencia en camino.', inicio: 'a',
    lecciones: ['Cambiar la clave no cierra las sesiones abiertas.', 'En un fraude de pago, el banco se llama en minutos.', 'Las reglas del buzón son lo primero que se revisa.', 'Confirmar cuentas nuevas por teléfono evita casi todos estos casos.'],
    nodos: {
      a: { hora: '11:05', t: 'Ana, de Contabilidad, avisa: hace **40 minutos** pagó S/ 86 000 a la «nueva cuenta» de un proveedor. El proveedor dice que no cambió de cuenta.', p: '¿Qué es lo más urgente?', op: [
        o('Que Finanzas llame al banco ahora para frenar la transferencia', 3, 'El banco logra retener el dinero. Con cada hora baja la probabilidad de recuperarlo.', 'b'),
        o('Analizar las cabeceras del correo', 1, 'Hay que hacerlo, pero en paralelo. El dinero se mueve mientras lees.', 'a2'),
        o('Pedirle a Ana que borre el correo', 0, 'Es la evidencia principal. No se borra: se conserva y se retira de otros buzones.', 'a2')] },
      a2: { hora: '11:40', t: 'Han pasado 75 minutos desde el pago. El banco todavía no sabe nada.', p: '¿Qué haces?', op: [
        o('Llamar al banco y pedir la retención', 2, 'Retienen una parte. La otra ya salió.', 'b'), o('Seguir con el análisis hasta tener el informe completo', 0, 'El dinero ya no se recupera. Un informe perfecto llega tarde.', 'b')] },
      b: { hora: '11:50', t: 'El correo vino de `andespape1eria.example`, con un 1 en lugar de la l. Citaba la cotización 1180, que solo conocían tu empresa y el proveedor.', p: '¿Qué te dice eso?', op: [
        o('Alguien leyó esa conversación: hay un buzón comprometido', 3, 'Buscas accesos y aparece jquispe con una sesión desde Ámsterdam.', 'c'), o('Adivinaron el número de cotización', 0, 'Es muy improbable. Descartas la pista más valiosa.', 'c'), o('El proveedor es el culpable', 1, 'Podría ser su buzón, pero no tienes pruebas. Revisa primero lo que controlas y avísales.', 'c')] },
      c: { hora: '12:10', t: 'jquispe tiene una sesión activa en el extranjero, con «MFA satisfecho por token».', p: '¿Cómo recuperas la cuenta?', op: [
        o('Revocar sesiones, cambiar la clave, revisar métodos de MFA y reglas del buzón', 3, 'La sesión robada muere. Encuentras un segundo teléfono registrado para MFA y lo quitas.', 'd'), o('Cambiar la clave', 1, 'El token robado sigue vigente: el atacante continúa leyendo correos.', 'd'), o('Pedirle a jquispe que cierre sesión en su equipo', 0, 'Cierra la suya, no la del atacante.', 'd')] },
      d: { hora: '12:30', t: 'En el buzón hay una regla: todo lo que diga «Factura» se reenvía a un correo externo y se marca como leído.', p: '¿Qué haces con ella?', op: [
        o('Registrarla como evidencia, eliminarla y buscar reglas parecidas en toda la empresa', 3, 'Aparece otra en el buzón de Compras. El alcance era mayor.', 'e'), o('Eliminarla', 1, 'Correcto a medias: sin copia pierdes evidencia, y no viste que Compras tenía otra.', 'e'), o('Dejarla activa para observar', 0, 'Siguen saliendo facturas. Observar exige autorización y un plan.', 'e')] },
      e: { hora: '15:00', t: 'La situación está controlada. Gerencia pide una medida que evite otro caso.', p: '¿Cuál propones primero?', op: [
        o('Confirmar todo cambio de cuenta llamando a un número ya conocido, con dos aprobaciones', 3, 'Funciona aunque el correo engañe a todos. Suma además MFA resistente a phishing y bloqueo del reenvío externo.', null), o('Bloquear el dominio falso', 1, 'Hazlo, pero mañana registrarán otro.', null), o('Sancionar a Ana', 0, 'La próxima persona no avisará. Ana reportó y eso permitió actuar.', null)] },
    },
  },
  {
    id: 'web', titulo: 'Un archivo que no debería estar', nivel: 'Avanzado', leccion: 'soc/forense', resumen: 'El servidor web público ejecuta órdenes por su cuenta.', inicio: 'a',
    lecciones: ['www-data no debería lanzar una terminal: vale una regla.', 'La evidencia volátil se toma antes de tocar nada.', 'Borrar lo que encuentras no elimina lo que no encontraste.', 'Todas las credenciales que vivían en el servidor se consideran robadas.'],
    nodos: {
      a: { hora: '14:20', t: 'Alerta en `web01`: el usuario `www-data` lanzó `/bin/sh`. El proceso padre es el servidor web. En `/var/www/subidas/` hay un `logo.php` creado ayer.', p: '¿Cuál es tu hipótesis?', op: [
        o('Subieron una web shell por el formulario de carga', 3, 'Encaja todo: carpeta de subidas, extensión PHP y una terminal hija del servidor web.', 'b'), o('Un desarrollador está probando', 1, 'Vale la pena preguntarlo, pero sin frenar la investigación. Nadie de desarrollo lo reconoce.', 'b'), o('Es un falso positivo del EDR', 0, 'Un servidor web que abre una terminal casi nunca es normal. Descartarlo sin evidencia sería un falso negativo.', 'b')] },
      b: { hora: '14:28', t: 'El servidor atiende a clientes. La jefatura pregunta si hay que bajarlo.', p: '¿Qué propones?', op: [
        o('Pasar el sitio a la réplica o página de mantenimiento y aislar web01 encendido', 3, 'El negocio sigue con lo mínimo y conservas la evidencia.', 'c'), o('Reiniciarlo para sacar al atacante', 0, 'Pierdes memoria, conexiones y procesos. El archivo sigue ahí: vuelve en un minuto.', 'c'), o('Borrar logo.php y seguir', 0, 'Pierdes evidencia y él ya creó otra entrada. Se da cuenta de que lo viste.', 'b2')] },
      b2: { hora: '14:50', t: 'Aparece `icono.php` en otra carpeta y una sesión SSH como `sysupd`, un usuario con **UID 0**.', p: '¿Y ahora?', op: [o('Aislar web01 encendido', 2, 'Contención lograda, aunque el atacante ya sabe que lo investigas.', 'c'), o('Borrar también icono.php y el usuario', 0, 'Juegas a perseguirlo. No sabes qué más dejó.', 'c')] },
      c: { hora: '15:00', t: 'web01 está aislado y encendido.', p: '¿En qué orden recoges evidencia?', op: [
        o('Memoria, conexiones y procesos; después disco y registros, con hash y cadena de custodia', 3, 'Vas de lo más volátil a lo menos volátil. En memoria aparece la IP 192.0.2.66.', 'd'), o('Primero la imagen del disco', 1, 'El disco espera. Mientras tanto, las conexiones se cierran y se pierden.', 'd'), o('Copiar logo.php a tu correo', 0, 'Sin hash ni custodia no prueba nada, y mandas código malicioso por correo.', 'd')] },
      d: { hora: '16:30', t: 'Los registros muestran `POST /subir` desde 203.0.113.88 y luego `GET /subidas/logo.php` con código 200. El archivo de configuración contiene la clave de la base de datos.', p: '¿Qué implica para el alcance?', op: [
        o('Dar por robadas las credenciales del servidor: cambiarlas y revisar los accesos a la base de datos', 3, 'La base registró una consulta masiva a la tabla de clientes. Hay que avisar a Legal.', 'e'), o('Nada: solo afectó al servidor web', 0, 'El atacante pudo leer todo lo que www-data podía leer, incluida esa clave.', 'e'), o('Bloquear 203.0.113.88', 1, 'Útil, pero no responde a la pregunta. Con la clave puede entrar por otro lado.', 'e')] },
      e: { hora: 'Día siguiente', t: 'Toca volver a poner el servidor en marcha.', p: '¿Cómo?', op: [
        o('Reconstruir desde imagen limpia, corregir la carga de archivos e impedir la ejecución en /subidas', 3, 'Validas tipo y contenido, guardas fuera de la raíz web, y creas una regla para www-data con terminal.', null), o('Limpiar los archivos encontrados y reconectar', 0, 'Queda la falla que lo permitió y quizá otra puerta. En tres días vuelve.', null), o('Reconstruir desde la imagen y publicar', 1, 'Servidor limpio con la misma vulnerabilidad: lo repetirán.', null)] },
    },
  },
]
export function mejorPuntaje(caso) {
  const memo = {}
  const m = (id) => (id === null ? 0 : (memo[id] ??= Math.max(...caso.nodos[id].op.map((x) => x.p + m(x.va)))))
  return m(caso.inicio)
}
