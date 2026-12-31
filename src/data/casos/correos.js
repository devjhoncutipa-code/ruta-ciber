/* Marcas y dominios ficticios (.example). mal: true si es phishing. */
export const correos = [
  { id: 'factura', de: 'Facturación Quilla', dir: 'facturacion@quilla-pagos.example', para: 'lvargas@quilla.example', hora: '08:41', asunto: 'Factura 2291 VENCIDA: se cortará el servicio hoy', cuerpo: ['Estimado cliente:', 'Su factura 2291 está vencida. Si no paga antes de las 12:00 se suspenderá el servicio.', 'Abra el archivo y presione «Habilitar contenido» para ver el detalle.'], adjunto: 'Factura_2291.docm', enlaces: [],
    cab: `From: "Facturación Quilla" <facturacion@quilla-pagos.example>
Return-Path: <rebote@envios-masivos.example>
Reply-To: cobros2291@correo-libre.example
Received: from vps-88.alojamiento.example [198.51.100.140]
Authentication-Results: spf=pass smtp.mailfrom=envios-masivos.example;
 dkim=none; dmarc=fail header.from=quilla-pagos.example`, mal: true,
    pistas: ['El dominio quilla-pagos.example no es quilla.example', 'Pide habilitar contenido en un archivo con macros (.docm)', 'Reply-To va a un correo gratuito', 'Urgencia y amenaza de corte'], no: ['SPF dice pass, así que el remitente es legítimo', 'El correo llegó en horario laboral'], ex: 'SPF pasó para el dominio del Return-Path, que no es el que ve la persona. DMARC exige que coincidan, y por eso falla.' },
  { id: 'clave', de: 'Mesa de Ayuda TI', dir: 'soporte@quilla.example', para: 'nparedes@quilla.example', hora: '09:15', asunto: 'Mantenimiento del correo este sábado', cuerpo: ['Hola, Nicol:', 'El sábado 19 de diciembre, de 22:00 a 23:30, el correo no estará disponible por mantenimiento.', 'No tienes que hacer nada. Si necesitas ayuda, escribe al anexo 4400 o entra a la intranet.'], enlaces: [{ t: 'Ver el aviso en la intranet', u: 'https://intranet.quilla.example/avisos/correo-dic' }],
    cab: `From: "Mesa de Ayuda TI" <soporte@quilla.example>
Return-Path: <soporte@quilla.example>
Received: from correo.quilla.example [198.51.100.12]
Authentication-Results: spf=pass smtp.mailfrom=quilla.example;
 dkim=pass header.d=quilla.example; dmarc=pass header.from=quilla.example`, mal: false,
    pistas: ['SPF, DKIM y DMARC pasan para quilla.example', 'El enlace lleva al dominio real de la empresa', 'No pide claves, datos ni una acción urgente'], no: ['Menciona al área de TI, señal clara de fraude', 'Tiene un enlace, así que es phishing'], ex: 'Reconocer lo legítimo también cuenta: reportar todo satura al SOC. Aquí la autenticación, el enlace y el contenido son coherentes.' },
  { id: 'm365', de: 'Cuenta de Nubia 365', dir: 'no-reply@nubia365-seguridad.example', para: 'rsalas@quilla.example', hora: '10:58', asunto: 'Su contraseña caduca en 2 horas', cuerpo: ['Su contraseña vence hoy. Para conservar la actual, valide su cuenta.', 'Si no lo hace, perderá el acceso a sus archivos.'], enlaces: [{ t: 'https://login.nubia365.example/mantener', u: 'https://login.nubia365.example.valida-id.example/s/7f2' }],
    cab: `From: "Cuenta de Nubia 365" <no-reply@nubia365-seguridad.example>
Return-Path: <no-reply@nubia365-seguridad.example>
Received: from srv12.nubia365-seguridad.example [203.0.113.190]
Authentication-Results: spf=pass; dkim=pass header.d=nubia365-seguridad.example; dmarc=pass`, mal: true,
    pistas: ['El enlace visible y el real son distintos', 'El dominio real del enlace es valida-id.example', 'Plazo corto y amenaza de perder archivos'], no: ['DMARC pasa: el mensaje es seguro', 'No trae adjunto: no hay riesgo'], ex: 'El atacante registró su propio dominio y lo configuró bien, así que todo pasa. La autenticación prueba quién envía, no sus intenciones. Lee el dominio de derecha a izquierda.' },
  { id: 'gerente', de: 'Rosa Salas (Gerencia)', dir: 'rosa.salas.gerencia@correo-libre.example', para: 'aflores@quilla.example', hora: '16:52', asunto: 'Necesito tu ayuda, es confidencial', cuerpo: ['Hola, ¿estás en tu sitio? Estoy en una reunión y no puedo hablar.', 'Necesito que hagas una transferencia hoy a un proveedor nuevo. Te paso la cuenta por aquí.', 'No lo comentes todavía, es una compra reservada.'], enlaces: [],
    cab: `From: "Rosa Salas (Gerencia)" <rosa.salas.gerencia@correo-libre.example>
Return-Path: <rosa.salas.gerencia@correo-libre.example>
Received: from mx4.correo-libre.example [192.0.2.31]
Authentication-Results: spf=pass; dkim=pass header.d=correo-libre.example; dmarc=pass`, mal: true,
    pistas: ['Una gerente escribe desde un correo gratuito', 'Pide dinero con secreto y prisa', 'Evita que la llames para confirmar'], no: ['No hay enlace ni adjunto, así que es legítimo', 'Falla SPF'], ex: 'Es fraude del CEO (BEC). No hay nada que analizar en sandbox: se detecta por el proceso. Confirma por un canal que ya conocías, nunca respondiendo al correo.' },
  { id: 'qr', de: 'Recursos Humanos', dir: 'rrhh@quilla.example', para: 'kruiz@quilla.example', hora: '11:20', asunto: 'Actualiza tus datos para la gratificación', cuerpo: ['Escanea el código QR adjunto con tu celular personal para confirmar tu cuenta bancaria.', 'Solo hoy. Quien no lo haga cobrará en enero.'], adjunto: 'QR_gratificacion.png', enlaces: [{ t: 'Contenido del QR', u: 'https://rrhh-quilla.example/pago?u=kruiz' }],
    cab: `From: "Recursos Humanos" <rrhh@quilla.example>
Return-Path: <info@boletines-ya.example>
Received: from mail.boletines-ya.example [203.0.113.77]
Authentication-Results: spf=pass smtp.mailfrom=boletines-ya.example;
 dkim=none; dmarc=fail header.from=quilla.example`, mal: true,
    pistas: ['DMARC falla: falsificaron quilla.example', 'El QR lleva a rrhh-quilla.example, otro dominio', 'Pide usar el celular personal, fuera del control de la empresa'], no: ['El remitente dice rrhh@quilla.example, así que es interno', 'Las imágenes no pueden llevar a un sitio malicioso'], ex: 'Un QR esconde el enlace a los filtros de correo y lleva a la persona a un equipo sin protección. Que DMARC falle y aun así llegue indica que el dominio no está en «reject»: hay algo que corregir.' },
  { id: 'proveedor', de: 'Andes Papelería', dir: 'ventas@andespapeleria.example', para: 'aflores@quilla.example', hora: '14:05', asunto: 'Re: Cotización 1180 de papel bond', cuerpo: ['Hola, Ana:', 'Adjunto la cotización que pediste ayer por teléfono: 40 cajas, entrega el jueves.', 'La cuenta bancaria es la misma de siempre. Saludos.'], adjunto: 'Cotizacion_1180.pdf', enlaces: [],
    cab: `From: "Andes Papelería" <ventas@andespapeleria.example>
Return-Path: <ventas@andespapeleria.example>
In-Reply-To: <a91c@quilla.example>
Received: from mail.andespapeleria.example [192.0.2.90]
Authentication-Results: spf=pass; dkim=pass header.d=andespapeleria.example; dmarc=pass`, mal: false,
    pistas: ['Responde a un hilo que inició la empresa', 'La autenticación pasa para el dominio del proveedor', 'No cambia la cuenta ni pide algo fuera de lo habitual'], no: ['Trae un PDF: es malicioso', 'Viene de fuera de la empresa: es phishing'], ex: 'Conversación esperada, proveedor conocido y sin cambios de pago. Si dijera «cambiamos de cuenta», habría que llamar al número de siempre aunque todo lo demás pasara.' },
  { id: 'cuenta', de: 'Andes Papelería', dir: 'ventas@andespape1eria.example', para: 'aflores@quilla.example', hora: '15:33', asunto: 'Re: Cotización 1180: nueva cuenta bancaria', cuerpo: ['Hola, Ana:', 'Por una auditoría cambiamos de banco. Usa desde hoy la cuenta del PDF para el pago de la cotización 1180.', 'Confirma cuando esté hecho, por favor.'], adjunto: 'Nueva_cuenta.pdf', enlaces: [],
    cab: `From: "Andes Papelería" <ventas@andespape1eria.example>
Return-Path: <ventas@andespape1eria.example>
Received: from smtp.hosting-barato.example [203.0.113.201]
Authentication-Results: spf=pass; dkim=pass header.d=andespape1eria.example; dmarc=pass`, mal: true,
    pistas: ['El dominio usa el número 1 en lugar de la letra l', 'Pide cambiar la cuenta de pago', 'Lo envía un servidor distinto al habitual'], no: ['Cita la cotización correcta, así que es el proveedor', 'DKIM pasa: el dominio es el auténtico'], ex: 'Conoce el número de cotización: es probable que hayan leído el correo de una de las dos empresas. Además de no pagar, hay que investigar si algún buzón está comprometido.' },
  { id: 'comparte', de: 'Diego Torres', dir: 'dtorres@quilla.example', para: 'pcastro@quilla.example', hora: '10:12', asunto: 'Te compartí «Claves de servidores.xlsx»', cuerpo: ['Paola, te dejo el archivo que me pediste.', 'Te pedirá iniciar sesión de nuevo, es normal.'], enlaces: [{ t: 'Abrir en Nubia Archivos', u: 'https://nubia-archivos.pagina-gratis.example/quilla/login' }],
    cab: `From: "Diego Torres" <dtorres@quilla.example>
Return-Path: <dtorres@quilla.example>
Received: from correo.quilla.example [198.51.100.12]
X-Originating-IP: 198.51.100.210
Authentication-Results: spf=pass; dkim=pass header.d=quilla.example; dmarc=pass`, mal: true,
    pistas: ['El enlace lleva a una página gratuita, no al servicio de archivos', 'X-Originating-IP es externa y ya apareció en otra alerta', 'Anticipa que pedirá la clave «de nuevo»'], no: ['Viene de una cuenta interna real, así que es confiable', 'SPF, DKIM y DMARC fallan'], ex: 'La cuenta de Diego está comprometida: por eso todo pasa. Es phishing interno, el más creíble. Avísale por otro canal y trata su cuenta como incidente.' },
]
