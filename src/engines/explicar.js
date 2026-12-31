/* Explica una línea de comandos parte por parte, sin ejecutarla. No depende de React. */
import { diccionario, signos, comparadores, NOMBRE } from '../data/diccionario.js'
import { equivalencias } from '../data/equivalencias.js'

export { NOMBRE }
export const SISTEMAS = ['linux', 'cmd', 'powershell']
export const plano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/* Separa la línea en comandos y signos. Respeta comillas, llaves y paréntesis. */
export function partir(linea) {
  const tramos = [{ antes: null, p: [], va: [] }]
  let [w, comilla, hondo] = ['', '', 0]
  let desvio = null
  const cierra = () => {
    if (!w) return
    const t = tramos.at(-1)
    if (desvio) { t.va.push({ k: `${desvio} ${w}`, d: signos[desvio] }); desvio = null } else t.p.push(w)
    w = ''
  }
  for (let i = 0; i < linea.length; i++) {
    const x = linea[i]
    if (comilla) { w += x; if (x === comilla) comilla = ''; continue }
    if (x === '"' || x === "'") { comilla = x; w += x; continue }
    if ('({['.includes(x)) hondo++
    if (')}]'.includes(x)) hondo = Math.max(0, hondo - 1)
    if (hondo) { w += x; continue }
    if (linea.startsWith('\\;', i)) { w += '\\;'; i++; continue }
    const s = !w && ['2>/dev/null', '2>&1', '2>'].find((k) => linea.startsWith(k, i)) || ['||', '&&', '>>', '|', ';', '&', '>', '<'].find((k) => linea.startsWith(k, i))
    if (s) {
      cierra()
      i += s.length - 1
      if (s === '2>/dev/null' || s === '2>&1') tramos.at(-1).va.push({ k: s, d: signos[s] })
      else if (/[<>]/.test(s)) desvio = s
      else tramos.push({ antes: s, p: [], va: [] })
    } else if (/\s/.test(x)) cierra()
    else w += x
  }
  cierra()
  if (desvio) tramos.at(-1).va.push({ k: desvio, d: signos[desvio] })
  return tramos.filter((t, i) => t.p.length || t.va.length || (i && tramos.length > 1 && i < tramos.length - 1))
}

const nombre = (w) => plano(w).replace(/^.*[/\\](?=.)/, '').replace(/\.exe$/, '')
/* Busca primero en el sistema elegido y luego en los demás. */
export function ficha(w, sh = 'linux') {
  if (!w) return null
  const x = nombre(w)
  for (const s of [sh, ...SISTEMAS.filter((k) => k !== sh)]) {
    const e = diccionario.find((k) => k.s === s && k.n.some((n) => n.toLowerCase() === x))
    if (e) return e
  }
  return null
}
export const equivale = (e) => equivalencias.find((q) => plano(q[e.s]).split(/\s+/)[0] === e.n[0].toLowerCase())

/* '-n N' se guarda como opción '-n' que lleva un valor. */
const claves = (e) => Object.entries(e.o).map(([k, d]) => { const [f, v] = k.split(' '); return { f, v: !!v, d } })
const AYUDA = { '--help': 'muestra la ayuda del comando', '/?': 'muestra la ayuda del comando', '--version': 'muestra la versión' }

function partes(e, tokens) {
  const ks = claves(e)
  const igual = e.s === 'linux' ? (a, b) => a === b : (a, b) => a.toLowerCase() === b.toLowerCase()
  const salen = []
  let suelto = 0
  const t = [...tokens]
  if (e.n[0] === 'tar' && /^[a-z]{2,}$/.test(t[0] || '')) t[0] = '-' + t[0]
  for (let i = 0; i < t.length; i++) {
    let x = t[i]
    while (x.endsWith(',') && t[i + 1]) x += ' ' + t[++i]
    const pon = (k, v) => {
      if (k.f === '-exec') { const fin = t.findIndex((y, j) => j > i && /^(\\;|\+)$/.test(y)); const a = t.slice(i + 1, fin < 0 ? undefined : fin).join(' '); i = fin < 0 ? t.length : fin; return salen.push({ k: `-exec ${a}`, d: k.d }) }
      if (k.v && v === undefined && t[i + 1] !== undefined) v = t[++i]
      salen.push({ k: k.v && v !== undefined ? `${k.f} ${v}` : k.f, d: k.d })
      if (/^(\d|\+x)/.test(k.f)) suelto++
    }
    const k = ks.find((y) => igual(y.f, x))
    if (k) { pon(k); continue }
    if (AYUDA[x]) { salen.push({ k: x, d: AYUDA[x] }); continue }
    if (e.s === 'powershell' && comparadores[x.toLowerCase()]) { salen.push({ k: x, d: comparadores[x.toLowerCase()] }); continue }
    const op = x[0] === '-' && x.length > 1 || (e.s === 'cmd' && /^\/\w/.test(x))
    if (op) {
      const m = /^(.+?)[=:](.*)$/.exec(x)
      const b = m && ks.find((y) => igual(y.f.split(/[=:]/)[0], m[1]))
      if (b) { salen.push({ k: x, d: b.d }); continue }
      if (e.s === 'powershell') {
        const c = ks.filter((y) => y.f.toLowerCase().startsWith(x.toLowerCase()))
        if (c.length === 1) { pon(c[0]); continue }
      } else {
        const l = /^-[a-zA-Z]{2,}$/.test(x) && [...x.slice(1)].map((c) => ks.find((y) => y.f === '-' + c))
        if (l && l.every(Boolean)) { l.forEach((y, j) => (y.v && j < l.length - 1 ? salen.push({ k: y.f, d: y.d }) : pon(y))); continue }
        const v = ks.find((y) => y.v && y.f.length === 2 && x.startsWith(y.f))
        if (v) { pon(v, x.slice(2)); continue }
        if (l && l.some(Boolean)) { l.forEach((y, j) => (y ? salen.push({ k: y.f, d: y.d }) : salen.push({ k: '-' + x[j + 1], d: 'opción que no está en esta ficha', falta: true }))); continue }
      }
      if (/^-\d+$/.test(x) && ['head', 'tail'].includes(e.n[0])) { salen.push({ k: x, d: `muestra ${x.slice(1)} líneas` }); continue }
      salen.push({ k: x, d: 'opción que no está en esta ficha', falta: true })
      continue
    }
    if (x === '{}' || x === '\\;') continue
    if (x.startsWith('{')) { salen.push({ k: x, d: 'condición o acción; $_ es cada elemento que llega' }); continue }
    if (x.startsWith('@{')) { salen.push({ k: x, d: 'filtro con varias condiciones' }); continue }
    salen.push({ k: x, d: e.a[Math.min(suelto, e.a.length - 1)] || 'dato que recibe el comando' })
    suelto++
  }
  return salen
}

/* Con un sistema dado. Devuelve [{ antes, w, e, partes }]; sin ficha, e es null. */
function leer(tramos, sh) {
  const r = []
  for (const t of tramos) {
    let p = t.p
    let antes = t.antes
    /* (Get-Process).Count: se explica lo de dentro. */
    if (/^\(.+\)/.test(p[0] || '')) p = partir(p[0].slice(1, p[0].lastIndexOf(')')))[0]?.p || p
    if (nombre(p[0] || '') === 'sudo' && p[1] && p[1][0] !== '-') {
      r.push({ antes, w: 'sudo', e: ficha('sudo'), partes: [] })
      antes = null
      p = p.slice(1)
    }
    const e = ficha(p[0], sh)
    r.push({ antes, w: p[0] || '', e, partes: [...(e ? partes(e, p.slice(1)) : []), ...t.va.map((x) => ({ ...x }))] })
  }
  return r
}
/* Muchos nombres existen en varios sistemas: gana el que mejor explica la línea completa; si empatan, el elegido. */
export function explicar(linea, sh = 'linux') {
  const tramos = partir(linea.trim())
  const nota = (l, s) => l.reduce((n, x) => n + (x.e?.s === s ? 3 : 0) - x.partes.filter((p) => p.falta).length, 0)
  return [sh, ...SISTEMAS.filter((s) => s !== sh)].map((s) => { const l = leer(tramos, s); return [l, nota(l, s)] }).sort((a, b) => b[1] - a[1])[0][0]
}
