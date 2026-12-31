/*
 * Compila content/**.md en tiempo de build.
 *
 * Lección:   content/<linea>/<NN>-<slug>.md
 * Banco:     content/banco/<area>.md
 *
 * Extensiones sobre Markdown:
 *   :::entrevista Pregunta     caja con una respuesta lista para la entrevista
 *   :::ojo Título              error frecuente o advertencia
 *   :::dato Título             contexto útil
 *   :::practica Título         enlace a un simulador
 *   :::quiz                    preguntas de opción múltiple (ver parseQuiz)
 *   :::                        cierra el bloque
 *   @@widget nombre            inserta un componente interactivo
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { Marked } from 'marked'
import { lineas } from '../src/data/lineas.js'

const CAJAS = new Set(['entrevista', 'ojo', 'dato', 'practica'])

export const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const escapar = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const NOMBRE_LENGUAJE = {
  spl: 'SPL · Splunk',
  kql: 'KQL · Sentinel / Defender',
  bash: 'Terminal Linux',
  powershell: 'PowerShell',
  cmd: 'CMD de Windows',
  ios: 'Cisco IOS',
  fortios: 'FortiOS',
  yaml: 'YAML',
  sigma: 'Sigma',
  suricata: 'Suricata / Snort',
  wireshark: 'Filtro de Wireshark',
  log: 'Registro',
  http: 'HTTP',
  text: 'Texto',
  sql: 'SQL · AQL de QRadar',
}

const md = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens)
      return `<h${depth} id="${slug(html)}">${html}</h${depth}>\n`
    },
    code({ text, lang }) {
      const l = (lang || 'text').trim()
      const nombre = NOMBRE_LENGUAJE[l] || l
      return `<figure class="codigo" data-lang="${escapar(l)}"><figcaption><span>${escapar(nombre)}</span><button type="button" data-copiar>Copiar</button></figcaption><pre tabindex="0"><code>${escapar(text)}</code></pre></figure>\n`
    },
    link({ href, title, tokens }) {
      const html = this.parser.parseInline(tokens)
      const t = title ? ` title="${escapar(title)}"` : ''
      const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''
      return `<a href="${escapar(href)}"${t}${ext}>${html}</a>`
    },
  },
})

/* Cada celda lleva el título de su columna: en el celular la tabla se lee como fichas. */
const conTitulos = (tabla) => {
  const t = [...tabla.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/"/g, '&quot;'))
  return tabla.replace(/<tr>[\s\S]*?<\/tr>/g, (f) => { let i = 0; return f.replace(/<td/g, () => `<td data-t="${t[i++] ?? ''}"`) })
}
const aHtml = (texto) =>
  md
    .parse(texto)
    .replace(/<table>[\s\S]*?<\/table>/g, conTitulos)
    .replace(/<table>/g, '<div class="tabla" tabindex="0"><table>')
    .replace(/<\/table>/g, '</table></div>')

export const enLinea = (texto) => md.parseInline(texto.trim())

function frontmatter(src, archivo) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src)
  if (!m) throw new Error(`${archivo}: falta el encabezado ---`)
  const datos = {}
  for (const linea of m[1].split(/\r?\n/)) {
    const i = linea.indexOf(':')
    if (i > 0) datos[linea.slice(0, i).trim()] = linea.slice(i + 1).trim()
  }
  return { datos, cuerpo: src.slice(m[0].length) }
}

/*
 * ? pregunta
 * + respuesta correcta
 * - distractor
 * = explicación
 */
export function parseQuiz(texto, archivo) {
  const salida = []
  let actual = null
  let ultimo = null
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = cruda.trimEnd()
    if (!linea.trim()) continue
    const marca = linea[0]
    const resto = linea.slice(1).trim()
    if (marca === '?' && linea[1] === ' ') {
      actual = { q: resto, op: [], ok: -1, ex: '' }
      salida.push(actual)
      ultimo = 'q'
    } else if ((marca === '+' || marca === '-') && linea[1] === ' ' && actual) {
      if (marca === '+') actual.ok = actual.op.length
      actual.op.push(resto)
      ultimo = 'op'
    } else if (marca === '=' && linea[1] === ' ' && actual) {
      actual.ex = resto
      ultimo = 'ex'
    } else if (actual) {
      if (ultimo === 'op') actual.op[actual.op.length - 1] += ' ' + linea.trim()
      else actual[ultimo] += ' ' + linea.trim()
    }
  }
  for (const p of salida) {
    if (p.ok < 0 || p.op.length < 3 || !p.ex) throw new Error(`${archivo}: pregunta incompleta «${p.q}»`)
    p.q = enLinea(p.q)
    p.op = p.op.map(enLinea)
    p.ex = enLinea(p.ex)
  }
  return salida
}

function segmentar(cuerpo, archivo) {
  const segmentos = []
  let quiz = []
  let buffer = []
  let bloque = null
  let enCodigo = false

  const volcar = () => {
    const texto = buffer.join('\n').trim()
    if (texto) segmentos.push({ t: 'html', html: aHtml(texto) })
    buffer = []
  }

  for (const linea of cuerpo.split(/\r?\n/)) {
    if (/^\s*```/.test(linea)) enCodigo = !enCodigo
    if (!enCodigo) {
      const abre = /^:::(\w+)\s*(.*)$/.exec(linea)
      if (abre) {
        if (bloque) throw new Error(`${archivo}: bloque :::${bloque.tipo} sin cerrar`)
        volcar()
        bloque = { tipo: abre[1], titulo: abre[2].trim(), lineas: [] }
        continue
      }
      if (/^:::\s*$/.test(linea)) {
        if (!bloque) throw new Error(`${archivo}: cierre ::: sin apertura`)
        const texto = bloque.lineas.join('\n')
        if (bloque.tipo === 'quiz') quiz = quiz.concat(parseQuiz(texto, archivo))
        else if (CAJAS.has(bloque.tipo))
          segmentos.push({ t: 'caja', tipo: bloque.tipo, titulo: enLinea(bloque.titulo), html: aHtml(texto) })
        else throw new Error(`${archivo}: bloque desconocido :::${bloque.tipo}`)
        bloque = null
        continue
      }
      const w = /^@@widget\s+([\w-]+)\s*$/.exec(linea)
      if (w && !bloque) {
        volcar()
        segmentos.push({ t: 'widget', nombre: w[1] })
        continue
      }
    }
    ;(bloque ? bloque.lineas : buffer).push(linea)
  }
  if (bloque) throw new Error(`${archivo}: bloque :::${bloque.tipo} sin cerrar`)
  if (enCodigo) throw new Error(`${archivo}: bloque de código sin cerrar`)
  volcar()
  return { segmentos, quiz }
}

const ENTIDADES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
export const textoPlano = (html) =>
  html
    .replace(/<button[\s\S]*?<\/button>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTIDADES[e])
    .replace(/\s+/g, ' ')
    .trim()

export function compilarLeccion(src, linea, archivo) {
  const { datos, cuerpo } = frontmatter(src, archivo)
  if (!datos.titulo || !datos.resumen) throw new Error(`${archivo}: faltan titulo o resumen`)
  const { segmentos, quiz } = segmentar(cuerpo, archivo)
  const html = segmentos.map((s) => (s.t === 'widget' ? '' : (s.titulo ? `<p>${s.titulo}</p>` : '') + s.html)).join('\n')
  const indice = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], t: textoPlano(m[2]) }))
  const palabras = textoPlano(html).split(' ').length
  return {
    id: basename(archivo, '.md').replace(/^\d+-/, ''),
    linea,
    titulo: datos.titulo,
    resumen: datos.resumen,
    minutos: Math.max(2, Math.round(palabras / 200)),
    segmentos,
    indice,
    quiz,
  }
}

export function secciones(leccion) {
  const trozos = []
  let actual = { s: '', t: leccion.titulo, x: leccion.resumen + ' ' }
  for (const seg of leccion.segmentos) {
    if (seg.t === 'widget') continue
    if (seg.t === 'caja') {
      actual.x += textoPlano(seg.titulo + ' ' + seg.html) + ' '
      continue
    }
    for (const parte of seg.html.split(/(?=<h2 )/)) {
      const m = /^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/.exec(parte)
      if (m) {
        trozos.push(actual)
        actual = { s: m[1], t: textoPlano(m[2]), x: textoPlano(parte.slice(m[0].length)) + ' ' }
      } else actual.x += textoPlano(parte) + ' '
    }
  }
  trozos.push(actual)
  return trozos.map((x) => ({ ...x, x: x.x.trim() }))
}

export function parseBanco(src, archivo) {
  const { datos, cuerpo } = frontmatter(src, archivo)
  const area = basename(archivo, '.md').replace(/^\d+-/, '')
  return cuerpo
    .split(/^## /m)
    .slice(1)
    .map((bloque) => {
      const lineas = bloque.split(/\r?\n/)
      const pregunta = lineas.shift().trim()
      const meta = {}
      while (lineas.length && !lineas[0].trim()) lineas.shift()
      if (lineas[0]?.startsWith('@ ')) {
        for (const par of lineas.shift().slice(2).split('|')) {
          const i = par.indexOf(':')
          meta[par.slice(0, i).trim()] = par.slice(i + 1).trim()
        }
      }
      const claves = []
      const cuerpoResp = []
      for (const l of lineas) {
        const c = /^- \[ \]\s+(.*)$/.exec(l)
        if (c) claves.push(enLinea(c[1]))
        else cuerpoResp.push(l)
      }
      if (!meta.nivel || claves.length < 2) throw new Error(`${archivo}: revisa «${pregunta}»`)
      return {
        id: `${area}/${slug(pregunta)}`,
        area,
        areaNombre: datos.titulo,
        q: pregunta,
        nivel: meta.nivel,
        leccion: meta.leccion || null,
        html: aHtml(cuerpoResp.join('\n').trim()),
        claves,
      }
    })
}

export function cargarContenido(raiz) {
  const base = join(raiz, 'content')
  const leer = (dir) =>
    existsSync(join(base, dir))
      ? readdirSync(join(base, dir))
          .filter((f) => f.endsWith('.md'))
          .sort()
          .map((f) => ({ archivo: join(base, dir, f), src: readFileSync(join(base, dir, f), 'utf8') }))
      : []
  const lecciones = lineas.flatMap((l) => leer(l.id).map((f) => compilarLeccion(f.src, l.id, f.archivo)))
  const banco = leer('banco').flatMap((f) => parseBanco(f.src, f.archivo))
  return { lecciones, banco }
}

/* Lo que el inicio cuenta del banco de preguntas. */
const muestra = (banco) => ({
  total: banco.length,
  areas: [...new Set(banco.map((b) => b.areaNombre))].map((n) => [n, banco.filter((b) => b.areaNombre === n).length]),
})

const VIRTUALES = {
  'virtual:ruta': ({ lecciones }) =>
    lecciones.map(({ id, linea, titulo, resumen, minutos, quiz }) => ({ id, linea, titulo, resumen, minutos, preguntas: quiz.length })),
  'virtual:busqueda': ({ lecciones }) =>
    lecciones.flatMap((l) => secciones(l).map((s) => ({ r: `${l.linea}/${l.id}`, l: l.titulo, ...s }))),
  'virtual:preguntas': ({ lecciones }) =>
    lecciones.flatMap((l) => l.quiz.map((p, i) => ({ id: `${l.linea}/${l.id}/${i}`, linea: l.linea, leccion: `${l.linea}/${l.id}`, ...p }))),
  'virtual:banco': ({ banco }) => banco,
  'virtual:muestra': ({ banco }) => muestra(banco),
}

export default function contenido() {
  let raiz
  return {
    name: 'ruta-contenido',
    configResolved(c) {
      raiz = c.root
    },
    resolveId(id) {
      if (id in VIRTUALES) return '\0' + id
    },
    load(id) {
      const nombre = id.startsWith('\0') ? id.slice(1) : null
      if (nombre && nombre in VIRTUALES) {
        return { code: `export default ${JSON.stringify(VIRTUALES[nombre](cargarContenido(raiz)))}`, moduleType: 'js' }
      }
    },
    transform: {
      filter: { id: /[\\/]content[\\/].*\.md$/ },
      handler(src, id) {
        const limpio = id.split('?')[0].replace(/\\/g, '/')
        const linea = limpio.split('/').at(-2)
        return { code: `export default ${JSON.stringify(compilarLeccion(src, linea, limpio))}`, map: null, moduleType: 'js' }
      },
    },
    handleHotUpdate({ file, server }) {
      if (!/[\\/]content[\\/].*\.md$/.test(file)) return
      for (const v of Object.keys(VIRTUALES)) {
        const m = server.moduleGraph.getModuleById('\0' + v)
        if (m) server.moduleGraph.invalidateModule(m)
      }
      server.ws.send({ type: 'full-reload' })
      return []
    },
  }
}
