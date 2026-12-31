---
titulo: CV y portafolio
resumen: Una página que pase el filtro automático y te dé temas de conversación que dominas.
---
El CV no consigue el trabajo: consigue la **entrevista**. Y cada línea que escribas es una pregunta que te pueden hacer.

## Estructura

1. **Nombre y contacto**: ciudad, teléfono, correo serio, LinkedIn, GitHub.
2. **Perfil**: tres líneas con quién eres, qué sabes hacer y qué buscas.
3. **Experiencia**, de la más reciente a la más antigua. Soporte y redes también cuentan.
4. **Proyectos**: tu laboratorio, con enlace.
5. **Habilidades**, agrupadas: SIEM, redes, sistemas, herramientas.
6. **Formación, certificaciones e idiomas**.

Una página si tienes menos de cinco años de experiencia. No hacen falta DNI, dirección exacta ni estado civil.

## Antes y después

| Débil | Fuerte |
|---|---|
| «Conocimientos en SIEM» | «Implementé Wazuh con dos agentes y escribí tres reglas para detectar fuerza bruta y cuentas nuevas de administrador» |
| «Soporte a usuarios» | «Atendí unos 25 tickets diarios de redes y accesos, con 95 % resueltos dentro del SLA» |
| «Manejo de Cisco» | «Configuré VLAN, troncales y port security en switches de tres sedes» |
| «Proactivo y responsable» | Elimínalo. Demuéstralo con un logro |

La fórmula: **verbo + qué hiciste + con qué + resultado**. Usa solo números reales; si no los tienes, describe el resultado con palabras.

:::ojo No infles nada
Si pones «Splunk avanzado», te preguntarán por `tstats`. Usa niveles honestos: *básico, lo practiqué en laboratorio* es una respuesta respetable. Una mentira descubierta anula todo lo demás.
:::

## El filtro automático

Muchas empresas usan un sistema que lee el CV antes que una persona:

- Una sola columna, sin cuadros de texto ni iconos en lugar de palabras.
- PDF con texto seleccionable, no una imagen.
- Las **mismas palabras** de la oferta, si son ciertas: si dice «triaje de alertas» y tú escribiste «revisión de avisos», quizá no te encuentre.
- Sigla y nombre la primera vez: *SIEM (gestión de eventos de seguridad)*.

## Traduce tu experiencia

| Hacías | En lenguaje de SOC |
|---|---|
| Mesa de ayuda | Gestión de tickets, SLA, priorización, escalamiento |
| Restablecer contraseñas | Gestión de identidades, verificación de usuarios |
| Revisar una red caída | Diagnóstico por capas, documentación de causa |
| Instalar cámaras o switches | Segmentación, direccionamiento, inventario |
| Atención al público | Comunicación con personas bajo presión |

## Portafolio

Dos o tres proyectos **bien explicados** valen más que quince vacíos. Cada uno con su `README`: objetivo, diagrama, pasos, capturas, qué falló y qué mejorarías. Las ideas están en [Tu laboratorio en casa](#/tema/herramientas/laboratorio).

También suma el **informe de un caso**: resuelve uno de los simuladores y escríbelo como ticket real.

:::ojo Antes de publicar, revisa
Sin contraseñas ni claves, ni siquiera de prueba. Sin tu IP pública. Sin nada de una empresa donde trabajaste. Recuerda que Git **guarda el historial**: borrar un archivo no lo elimina de los commits anteriores.
:::

:::entrevista Veo que has cambiado de rubro. ¿Por qué ciberseguridad?
Une las dos etapas: «En soporte veía los mismos problemas repetirse, y los que más me interesaban eran los de accesos raros y correos sospechosos. Empecé a investigar por qué pasaban, armé un laboratorio y confirmé que es lo que quiero hacer. Traigo la costumbre de documentar y de tratar con usuarios, que en un SOC se usa a diario».
:::

:::quiz
? ¿Qué línea de CV es más convincente?
- «Amplios conocimientos en ciberseguridad»
+ «Configuré Suricata en un laboratorio y afiné dos reglas que generaban falsos positivos»
- «Manejo de herramientas varias»
- «Apasionado por la tecnología»
= Es concreta, verificable y genera una pregunta que puedes responder.

? Subiste por error una clave a GitHub y borraste el archivo. ¿Es suficiente?
- Sí, ya no se ve
+ No, sigue en el historial: hay que revocar la clave
- Sí, si el repositorio tiene pocas visitas
- Basta con cambiar el nombre del repositorio
= Una credencial publicada se considera comprometida. Primero se revoca, después se limpia el historial.
:::
