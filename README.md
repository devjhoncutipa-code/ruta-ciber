# Ruta Ciber

App web instalable (PWA) para repasar ciberseguridad y preparar entrevistas de analista SOC. Funciona sin conexión y guarda el progreso solo en el navegador.

- 62 lecciones en seis categorías: Redes, Fundamentos, Sistemas, SOC y SIEM, Herramientas y Entrevista
- Una prueba por lección y otra por categoría, con resultados y práctica de lo que fallaste
- 15 simuladores
- 121 preguntas de entrevista con respuesta modelo e ideas clave
- 274 tarjetas con repaso espaciado
- Preguntas rápidas al azar en el inicio
- Progreso de lectura, pruebas y prácticas, con opción de reiniciar o borrar cada parte
- Consulta rápida: puertos, eventos de Windows, Sysmon, comandos, HTTP, ATT&CK, glosario y herramientas

## Usarla en la PC

```
npm install
npm run dev
```

Abre http://localhost:5173.

## Usarla en el celular

**Para probarla**, con la PC y el celular en el mismo Wi-Fi: `npm run dev` y abre en el celular la dirección que aparece como «Network». Así no se puede instalar ni usar sin conexión, porque el navegador exige HTTPS.

**Para instalarla**, publícala. En Vercel: importa la carpeta o ejecuta `npx vercel --prod`. Detecta Vite solo (comando `npm run build`, carpeta `dist`). También sirve en Netlify o GitHub Pages. Luego, en el celular:

- Android (Chrome): menú ⋮, «Agregar a la pantalla principal»
- iPhone (Safari): Compartir, «Agregar a inicio»

El progreso no se sincroniza entre dispositivos. Se pasa con Ajustes, Exportar e Importar.

## Cambiar el contenido

| Qué | Dónde |
|---|---|
| Lecciones | `content/<línea>/NN-nombre.md` |
| Banco de entrevista | `content/banco/*.md` |
| Puertos, eventos, glosario, tarjetas | `src/data/*.js` |
| Alertas, correos, incidentes y retos | `src/data/casos/*.js` |
| Motores (SPL, KQL, Linux, Cisco, firewall, paquetes) | `src/engines/` |
| Colores (escalas de Radix Colors) | `src/styles/tema.css` y `src/ui/acentos.js` |
| Tipografía y piezas base | `src/styles/base.css` |
| Comandos de Consulta, «Qué hace un comando» | `src/data/diccionario.js` |
| Mismo comando en Linux, CMD y PowerShell | `src/data/equivalencias.js` |

El formato de las lecciones está explicado al inicio de `plugins/contenido.js`. Después de editar:

```
npm test
npm run build
```

Las pruebas revisan que los enlaces funcionen y que cada misión se pueda resolver.

## Sobre los datos

Empresas, personas e indicadores son inventados y usan direcciones reservadas para documentación. Los simuladores imitan lo esencial de cada herramienta; no reemplazan a un equipo real.

## Fuentes principales

- MITRE ATT&CK v20: https://attack.mitre.org/resources/updates/updates-april-2026/
- OWASP Top 10:2025: https://owasp.org/Top10/2025/
- NIST SP 800-61r3: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- CompTIA: https://www.comptia.org/en/certifications/
- Cambios de RC4 en Kerberos: https://support.microsoft.com/kb/5073381
- Requisitos de empleo: una muestra pequeña de ofertas SOC en Perú, consultadas en diciembre de 2026

## Interfaz

React con [Base UI](https://base-ui.com) (paneles), [Motion](https://motion.dev) (animaciones y tarjetas deslizables), [Sonner](https://sonner.emilkowal.ski) (avisos) y [Lucide](https://lucide.dev) (iconos). Los iconos y simuladores sugeridos por lección están en `src/ui/categorias.js`. Las preguntas rápidas del inicio (`src/ui/rapidas.jsx`) salen de las pruebas de las lecciones; solo usan las que caben sin cambiar el alto del recuadro. El orden común de las páginas está en `src/styles/orden.css`; el progreso y los botones de reiniciar y borrar, en `src/ui/progreso.js` y `src/ui/reinicio.jsx`. El buscador usa [MiniSearch](https://github.com/lucaong/minisearch): qué se busca está en `src/engines/busqueda.js`. Si cambias el inicio, actualiza las capturas `public/captura-*.png` que se ven al instalar.
