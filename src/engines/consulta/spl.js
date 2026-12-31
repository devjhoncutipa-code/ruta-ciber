/* Intérprete de un subconjunto de SPL, con errores que enseñan. */
import { indices, filasSpl, AHORA } from './datos.js'
import { fallo, fecha, sugerir, comparar, esNumero, vacio, agrupar, percentil, desviacion, enCidr } from './util.js'

const UNIDAD = { s: 1e3, sec: 1e3, m: 6e4, min: 6e4, h: 36e5, hr: 36e5, d: 864e5, day: 864e5 }

/* Separa por un carácter fuera de comillas y paréntesis. */
function partir(texto, sep) {
  const salida = []
  let nivel = 0
  let comilla = ''
  let act = ''
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    if (comilla) {
      act += c
      if (c === '\\') act += texto[++i] ?? ''
      else if (c === comilla) comilla = ''
      continue
    }
    if (c === '"') comilla = c
    else if (c === '(') nivel++
    else if (c === ')') nivel--
    if (nivel < 0) fallo('Sobra un paréntesis de cierre.')
    if (c === sep && nivel === 0) {
      salida.push(act)
      act = ''
    } else act += c
  }
  if (comilla) fallo('Falta cerrar una comilla doble.')
  if (nivel) fallo('Falta cerrar un paréntesis.')
  salida.push(act)
  return salida
}

const quitar = (s) => s.trim().replace(/^"([\s\S]*)"$/, '$1')

/* ---------- Búsqueda (antes del primer |) ---------- */
function fichas(texto) {
  const re = /\s*("(?:\\.|[^"\\])*"|[(),]|!=|<=|>=|=|<|>|[^\s()=<>!,"]+|!)/gy
  const l = []
  let m
  while (re.lastIndex < texto.length && (m = re.exec(texto))) l.push(m[1])
  return l
}

const comodinARegex = (v) => new RegExp(`^${v.replace(/\\\\/g, '\\').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[\\s\\S]*')}$`, 'i')

function compilarBusqueda(texto) {
  const f = fichas(texto)
  let i = 0
  const rango = {}
  const campos = new Set()
  const usados = []
  const es = (x) => f[i]?.toUpperCase() === x && !f[i].startsWith('"')
  const o = () => {
    let a = y()
    while (es('OR')) {
      i++
      const b = y()
      const p = a
      a = (r) => p(r) || b(r)
    }
    return a
  }
  const y = () => {
    let a = no()
    while (i < f.length && f[i] !== ')' && !es('OR')) {
      if (es('AND')) i++
      if (i >= f.length) fallo('Después de AND falta una condición.')
      const b = no()
      const p = a
      a = (r) => p(r) && b(r)
    }
    return a
  }
  const no = () => {
    if (es('NOT')) {
      i++
      const a = no()
      return (r) => !a(r)
    }
    if (f[i] === '(') {
      i++
      const a = o()
      if (f[i] !== ')') fallo('Falta cerrar un paréntesis.')
      i++
      return a
    }
    return cond()
  }
  const cond = () => {
    const t = f[i++]
    if (t === undefined) fallo('Falta una condición.')
    if (['=', '!=', '<', '>', '<=', '>=', ',', '!'].includes(t)) fallo(`Hay un «${t}» suelto. La forma es campo=valor.`)
    const sig = f[i]
    if (sig && /^(!=|<=|>=|=|<|>)$/.test(sig) && !t.startsWith('"')) {
      i++
      if (f[i] === '=') fallo('En la búsqueda se usa un solo «=». El «==» es para where y eval.')
      const bruto = f[i++]
      if (bruto === undefined || bruto === ')') fallo(`Falta el valor de «${t}».`)
      const v = quitar(bruto)
      if (t === 'earliest' || t === 'latest') {
        rango[t] = momento(v)
        return () => true
      }
      if (t === 'index' && v !== '*' && !v.includes('*')) {
        if (!indices[v]) fallo(`No existe el índice «${v}».${sugerir(v, Object.keys(indices))} Disponibles: ${Object.keys(indices).join(', ')}.`)
        if (sig === '=') usados.push(v)
      }
      campos.add(t)
      if (sig === '=' || sig === '!=') {
        const re = comodinARegex(v)
        const num = esNumero(v) ? Number(v) : null
        const igual = (r) => !vacio(r[t]) && ((num !== null && esNumero(r[t]) && Number(r[t]) === num) || re.test(String(r[t])))
        return sig === '=' ? igual : (r) => !vacio(r[t]) && !igual(r)
      }
      return (r) => !vacio(r[t]) && { '<': (c) => c < 0, '>': (c) => c > 0, '<=': (c) => c <= 0, '>=': (c) => c >= 0 }[sig](comparar(r[t], v))
    }
    if (sig?.toUpperCase() === 'IN' && f[i + 1] === '(') {
      i += 2
      const vals = []
      while (f[i] !== ')') {
        if (i >= f.length) fallo('Falta cerrar el paréntesis de IN.')
        if (f[i] !== ',') vals.push(quitar(f[i]))
        i++
      }
      i++
      campos.add(t)
      const res = vals.map(comodinARegex)
      return (r) => !vacio(r[t]) && res.some((re) => re.test(String(r[t])))
    }
    const v = quitar(t)
    if (v === '*') return () => true
    const re = new RegExp(v.replace(/\\\\/g, '\\').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'), 'i')
    return (r) => re.test(r._raw)
  }
  if (!f.length) return { prueba: () => true, rango, campos, usados }
  const prueba = o()
  if (i < f.length) fallo(`No esperaba «${f[i]}» ahí.`)
  return { prueba, rango, campos, usados }
}

function momento(v) {
  if (v === 'now' || v === 'now()') return AHORA
  const m = /^-(\d+)([a-z]+)(@[a-z]+)?$/i.exec(v)
  if (m && UNIDAD[m[2]]) return AHORA - Number(m[1]) * UNIDAD[m[2]]
  const a = /^(\d+)\/(\d+)\/(\d{4})(?::(\d+):(\d+):(\d+))?$/.exec(v)
  if (a) return Date.UTC(+a[3], a[1] - 1, +a[2], +(a[4] || 0), +(a[5] || 0), +(a[6] || 0))
  fallo(`No entiendo el tiempo «${v}». Usa por ejemplo earliest=-22h o "12/14/2026:02:00:00".`)
}

/* ---------- Expresiones de eval y where ---------- */
const verdad = (v) => v === true
const num = (v) => (esNumero(v) ? Number(v) : null)
const texto = (v) => (vacio(v) ? null : Array.isArray(v) ? v.join(' ') : String(v))
const re = (p) => {
  try {
    return new RegExp(p.replace(/\(\?P</g, '(?<').replace(/^\(\?i\)/, ''), p.startsWith('(?i)') ? 'i' : '')
  } catch {
    return fallo(`La expresión regular «${p}» no es válida.`)
  }
}
const strftime = (ms, f) => {
  const s = fecha(ms)
  return f.replace(/%[YmdHMSFT]/g, (x) => ({ '%Y': s.slice(0, 4), '%m': s.slice(5, 7), '%d': s.slice(8, 10), '%H': s.slice(11, 13), '%M': s.slice(14, 16), '%S': s.slice(17), '%F': s.slice(0, 10), '%T': s.slice(11) })[x])
}
const FUN = {
  if: (c, a, b) => (verdad(c) ? a : b),
  case: (...a) => {
    for (let i = 0; i + 1 < a.length; i += 2) if (verdad(a[i])) return a[i + 1]
    return null
  },
  coalesce: (...a) => a.find((x) => !vacio(x)) ?? null,
  isnull: (a) => vacio(a),
  isnotnull: (a) => !vacio(a),
  len: (a) => (vacio(a) ? null : String(a).length),
  lower: (a) => texto(a)?.toLowerCase() ?? null,
  upper: (a) => texto(a)?.toUpperCase() ?? null,
  round: (a, d = 0) => (num(a) === null ? null : Math.round(num(a) * 10 ** d + Number.EPSILON) / 10 ** d),
  floor: (a) => (num(a) === null ? null : Math.floor(num(a))),
  ceil: (a) => (num(a) === null ? null : Math.ceil(num(a))),
  abs: (a) => (num(a) === null ? null : Math.abs(num(a))),
  min: (...a) => Math.min(...a.map(Number)),
  max: (...a) => Math.max(...a.map(Number)),
  like: (a, p) => !vacio(a) && new RegExp(`^${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '.')}$`).test(String(a)),
  match: (a, p) => !vacio(a) && re(p).test(String(a)),
  replace: (a, p, b) => (vacio(a) ? null : String(a).replace(new RegExp(re(p), 'g'), b.replace(/\\(\d)/g, '$$$1'))),
  substr: (a, i, n) => (vacio(a) ? null : String(a).substr(i > 0 ? i - 1 : i, n)),
  tonumber: num,
  tostring: texto,
  split: (a, s) => (vacio(a) ? null : String(a).split(s)),
  mvindex: (a, i) => [a].flat().at(i) ?? null,
  mvcount: (a) => (vacio(a) ? null : [a].flat().length),
  cidrmatch: (c, a) => !vacio(a) && enCidr(String(a), c),
  strftime: (a, f) => (vacio(a) ? null : strftime(Number(a), f)),
  now: () => AHORA,
  in: (a, ...l) => l.some((x) => comparar(a, x) === 0),
}

function compilarExpr(txt) {
  const rx = /\s*("(?:\\.|[^"\\])*"|'[^']*'|\d+(?:\.\d+)?(?![\w.])|[A-Za-z_][\w.]*|==|!=|<=|>=|[-+*/%=<>().,])/gy
  const f = []
  let m
  while (rx.lastIndex < txt.length && txt.slice(rx.lastIndex).trim()) {
    const donde = rx.lastIndex
    if (!(m = rx.exec(txt))) fallo(`No entiendo «${txt.slice(donde).trim().slice(0, 12)}» en la expresión.`)
    f.push(m[1])
  }
  let i = 0
  const es = (x) => f[i]?.toUpperCase() === x
  const bin = (sub, tabla) => () => {
    let a = sub()
    while (f[i] !== undefined && tabla[f[i].toUpperCase()]) {
      const op = tabla[f[i++].toUpperCase()]
      const x = a
      const b = sub()
      a = (r) => op(x(r), b(r))
    }
    return a
  }
  const ar = (g) => (a, b) => (num(a) === null || num(b) === null ? null : g(num(a), num(b)))
  const cmp = (g) => (a, b) => !vacio(a) && !vacio(b) && g(comparar(a, b))
  const prim = () => {
    const t = f[i++]
    if (t === undefined) fallo('La expresión está incompleta.')
    if (t === '(') {
      const a = expr()
      if (f[i++] !== ')') fallo('Falta cerrar un paréntesis.')
      return a
    }
    if (t === '-') {
      const a = prim()
      return (r) => (num(a(r)) === null ? null : -num(a(r)))
    }
    if (t[0] === '"') {
      const v = t.slice(1, -1).replace(/\\(["\\])/g, '$1')
      return () => v
    }
    if (t[0] === "'") return (r) => r[t.slice(1, -1)]
    if (/^\d/.test(t)) return () => Number(t)
    if (f[i] === '(') {
      const n = t.toLowerCase()
      const fn = FUN[n]
      if (!fn) fallo(`La función «${t}» no existe aquí.${sugerir(t, Object.keys(FUN))}`)
      i++
      const args = []
      while (f[i] !== ')') {
        if (i >= f.length) fallo(`Falta cerrar el paréntesis de ${t}.`)
        args.push(expr())
        if (f[i] === ',') i++
      }
      i++
      return (r) => fn(...args.map((a) => a(r)))
    }
    if (/^(true|false)$/i.test(t)) return () => t.toLowerCase() === 'true'
    if (/^[=<>!,.)*/%+]/.test(t)) fallo(`No esperaba «${t}» en la expresión.`)
    return (r) => r[t]
  }
  const mul = bin(prim, { '*': ar((a, b) => a * b), '/': ar((a, b) => (b ? a / b : null)), '%': ar((a, b) => a % b) })
  const suma = bin(mul, { '+': (a, b) => (num(a) !== null && num(b) !== null ? num(a) + num(b) : vacio(a) || vacio(b) ? null : `${a}${b}`), '-': ar((a, b) => a - b), '.': (a, b) => (vacio(a) || vacio(b) ? null : `${a}${b}`) })
  const comp = () => {
    const a = suma()
    if (es('IN') && f[i + 1] === '(') {
      i += 2
      const l = []
      while (f[i] !== ')') {
        if (i >= f.length) fallo('Falta cerrar el paréntesis de IN.')
        l.push(expr())
        if (f[i] === ',') i++
      }
      i++
      return (r) => l.some((x) => comparar(a(r), x(r)) === 0)
    }
    if (es('LIKE')) {
      i++
      const b = suma()
      return (r) => FUN.like(a(r), b(r))
    }
    const op = { '=': cmp((c) => c === 0), '==': cmp((c) => c === 0), '!=': cmp((c) => c !== 0), '<': cmp((c) => c < 0), '>': cmp((c) => c > 0), '<=': cmp((c) => c <= 0), '>=': cmp((c) => c >= 0) }[f[i]]
    if (!op) return a
    i++
    const b = suma()
    return (r) => op(a(r), b(r))
  }
  const no = () => {
    if (!es('NOT')) return comp()
    i++
    const a = no()
    return (r) => !verdad(a(r))
  }
  const y = bin(no, { AND: (a, b) => verdad(a) && verdad(b) })
  const expr = bin(y, { OR: (a, b) => verdad(a) || verdad(b) })
  const e = expr()
  if (i < f.length) fallo(`No esperaba «${f[i]}» en la expresión.`)
  return e
}

/* ---------- stats y compañía ---------- */
const AGG = {
  count: (v) => v.length,
  dc: (v) => new Set(v.map(String)).size,
  values: (v) => [...new Set(v.map(String))].sort((a, b) => comparar(a, b)),
  list: (v) => v.slice(0, 100).map(String),
  sum: (v) => v.reduce((a, b) => a + (num(b) ?? 0), 0),
  avg: (v) => (v.length ? v.reduce((a, b) => a + (num(b) ?? 0), 0) / v.length : null),
  min: (v) => v.reduce((a, b) => (a === null || comparar(b, a) < 0 ? b : a), null),
  max: (v) => v.reduce((a, b) => (a === null || comparar(b, a) > 0 ? b : a), null),
  range: (v) => Math.max(...v.map(Number)) - Math.min(...v.map(Number)),
  first: (v) => v[0] ?? null,
  last: (v) => v.at(-1) ?? null,
  median: (v) => percentil(v.map(Number), 50),
  stdev: (v) => desviacion(v.map(Number)),
  mode: (v) => [...agrupar(v, String)].sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? null,
}
const ALIAS = { c: 'count', distinct_count: 'dc', estdc: 'dc', mean: 'avg', earliest: 'last', latest: 'first' }

function leerAgregados(txt, cmd) {
  const m = /^([\s\S]*?)(?:\s+by\s+([\s\S]+))?$/i.exec(txt.trim())
  let resto = m[1].trim()
  const por = m[2] ? m[2].split(/[\s,]+/).filter(Boolean).map(quitar) : []
  const aggs = []
  while (resto) {
    const a = /^([a-z_]+\d*)\s*/i.exec(resto)
    if (!a) fallo(`No entiendo «${resto.slice(0, 15)}» en ${cmd}.`)
    let pos = a[0].length
    let arg = null
    if (resto[pos] === '(') {
      let n = 0
      let j = pos
      for (; j < resto.length; j++) {
        if (resto[j] === '(') n++
        if (resto[j] === ')' && --n === 0) break
      }
      arg = resto.slice(pos + 1, j).trim()
      pos = j + 1
    }
    const base = a[1].toLowerCase()
    const perc = /^(?:p|perc)(\d+)$/.exec(base)
    const fn = perc ? (v) => percentil(v.map(Number), Number(perc[1])) : AGG[ALIAS[base] || base]
    if (!fn) fallo(`«${a[1]}» no es una función de ${cmd}.${sugerir(a[1], [...Object.keys(AGG), ...Object.keys(ALIAS)])}`)
    if (!arg && base !== 'count' && base !== 'c') fallo(`${a[1]} necesita un campo entre paréntesis, como ${a[1]}(user).`)
    resto = resto.slice(pos)
    let nombre = arg ? `${a[1]}(${arg})` : 'count'
    const como = /^\s*as\s+("[^"]+"|[^\s,]+)/i.exec(resto)
    if (como) {
      nombre = quitar(como[1])
      resto = resto.slice(como[0].length)
    }
    resto = resto.replace(/^[\s,]+/, '')
    const ev = arg && /^eval\(([\s\S]*)\)$/i.exec(arg)
    const sacar = ev ? compilarExpr(ev[1]) : null
    aggs.push({
      nombre,
      campo: ev ? null : arg,
      calc: (filas) => fn(!arg ? filas : ev ? filas.map(sacar).filter((v) => v !== false && !vacio(v)) : filas.flatMap((r) => r[arg]).filter((v) => !vacio(v))),
    })
  }
  if (!aggs.length) fallo(`A ${cmd} le falta qué calcular. Prueba con: ${cmd} count by campo`)
  return { aggs, por }
}

const clave = (por) => (r) => (por.some((p) => vacio(r[p])) ? null : por.map((p) => String(r[p])).join('\u0001'))
const nuevo = (filas, cols, x = {}) => ({ filas, cols, tipo: 'tabla', ...x })

const COMANDOS = {
  stats(e, a) {
    const { aggs, por } = leerAgregados(a, 'stats')
    e.exige([...por, ...aggs.map((x) => x.campo).filter(Boolean)])
    const cols = [...por, ...aggs.map((x) => x.nombre)]
    const hacer = (g) => Object.fromEntries([...por.map((p) => [p, g[0]?.[p]]), ...aggs.map((x) => [x.nombre, x.calc(g)])])
    if (!por.length) return nuevo([hacer(e.filas)], cols)
    const filas = [...agrupar(e.filas, clave(por)).values()].map(hacer)
    filas.sort((x, y) => por.reduce((c, p) => c || comparar(x[p], y[p]), 0))
    return nuevo(filas, cols)
  },
  eventstats(e, a) {
    const { aggs, por } = leerAgregados(a, 'eventstats')
    const grupos = por.length ? agrupar(e.filas, clave(por)) : new Map([['', e.filas]])
    const calc = new Map([...grupos].map(([k, g]) => [k, Object.fromEntries(aggs.map((x) => [x.nombre, x.calc(g)]))]))
    const k = por.length ? clave(por) : () => ''
    return { ...e, filas: e.filas.map((r) => ({ ...r, ...calc.get(k(r)) })), cols: [...new Set([...e.cols, ...aggs.map((x) => x.nombre)])] }
  },
  timechart(e, a) {
    let span = 36e5
    const limpio = a.replace(/\b(span|limit|useother)\s*=\s*(\S+)/gi, (_, k, v) => {
      if (k.toLowerCase() === 'span') span = lapso(v)
      return ''
    })
    const { aggs, por } = leerAgregados(limpio, 'timechart')
    e.exige(por)
    const ini = e.rango.earliest ?? AHORA - 864e5
    const fin = e.rango.latest ?? AHORA
    const g = agrupar(e.filas, (r) => Math.floor(r._time / span) * span)
    let series = null
    if (por.length) {
      const c = [...agrupar(e.filas, (r) => (vacio(r[por[0]]) ? null : String(r[por[0]])))].sort((x, y) => y[1].length - x[1].length)
      series = c.slice(0, 8).map((x) => x[0])
    }
    const cols = ['_time', ...(series || aggs.map((x) => x.nombre))]
    const filas = []
    for (let t = Math.floor(ini / span) * span; t < fin && filas.length < 3000; t += span) {
      const f = g.get(t) || []
      const o = { _time: t }
      if (series) for (const s of series) o[s] = aggs[0].calc(f.filter((r) => String(r[por[0]]) === s))
      else for (const x of aggs) o[x.nombre] = x.calc(f)
      filas.push(o)
    }
    return nuevo(filas, cols, { tipo: 'serie' })
  },
  chart(e, a) {
    const m = /^([\s\S]+?)\s+(?:over\s+(\S+)\s+by\s+(\S+)|by\s+(\S+?)[\s,]+(\S+))$/i.exec(a.trim())
    if (!m) return COMANDOS.stats(e, a)
    const [fx, cx] = [m[2] || m[4], m[3] || m[5]]
    const { aggs } = leerAgregados(m[1], 'chart')
    e.exige([fx, cx])
    const cols = [...new Set(e.filas.map((r) => r[cx]).filter((v) => !vacio(v)).map(String))].sort(comparar).slice(0, 12)
    const filas = [...agrupar(e.filas, clave([fx]))].map(([, g]) => ({ [fx]: g[0][fx], ...Object.fromEntries(cols.map((c) => [c, aggs[0].calc(g.filter((r) => String(r[cx]) === c))])) }))
    return nuevo(filas.sort((x, y) => comparar(x[fx], y[fx])), [fx, ...cols])
  },
  top: (e, a) => frecuencia(e, a, 'top'),
  rare: (e, a) => frecuencia(e, a, 'rare'),
  where(e, a) {
    if (!a.trim()) fallo('A where le falta la condición.')
    const x = compilarExpr(a)
    return { ...e, filas: e.filas.filter((r) => verdad(x(r))) }
  },
  search(e, a) {
    const { prueba } = compilarBusqueda(a)
    return { ...e, filas: e.filas.filter((r) => prueba(r._raw ? r : { ...r, _raw: Object.values(r).join(' ') })) }
  },
  eval(e, a) {
    let filas = e.filas
    const cols = [...e.cols]
    for (const p of partir(a, ',')) {
      const m = /^\s*("[^"]+"|'[^']+'|[\w.]+)\s*=(?!=)([\s\S]+)$/.exec(p)
      if (!m) fallo('La forma es: eval campo_nuevo = expresión')
      const n = m[1].replace(/["']/g, '')
      const x = compilarExpr(m[2])
      filas = filas.map((r) => ({ ...r, [n]: x(r) }))
      if (!cols.includes(n)) cols.push(n)
    }
    return { ...e, filas, cols }
  },
  table(e, a) {
    const cols = a.split(/[\s,]+/).filter(Boolean).map(quitar)
    if (!cols.length) fallo('A table le faltan los campos que quieres ver.')
    e.exige(cols.filter((c) => !c.includes('*')))
    return { ...e, tipo: 'tabla', cols: cols.flatMap((c) => (c.includes('*') ? e.campos().filter((x) => comodinARegex(c).test(x)) : c)) }
  },
  fields(e, a) {
    const m = /^\s*([-+])?\s*([\s\S]*)$/.exec(a)
    const l = m[2].split(/[\s,]+/).filter(Boolean).map(quitar)
    if (m[1] === '-') return { ...e, cols: e.cols.filter((c) => !l.includes(c)), filas: e.filas.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !l.includes(k)))) }
    return COMANDOS.table(e, l.join(' '))
  },
  sort(e, a) {
    const m = /^\s*(\d+)?\s*([\s\S]+)$/.exec(a)
    if (!m) fallo('A sort le falta el campo. Ejemplo: sort - count')
    const claves = m[2]
      .split(',')
      .flatMap((x) => x.trim().match(/[-+]?\s*(?:"[^"]+"|[^\s]+)/g) || [])
      .map((x) => ({ d: x.startsWith('-') ? -1 : 1, c: quitar(x.replace(/^[-+]\s*/, '')) }))
    e.exige(claves.map((c) => c.c))
    const filas = [...e.filas].sort((x, y) => claves.reduce((r, k) => r || k.d * comparar(x[k.c], y[k.c]), 0))
    return { ...e, filas: m[1] ? filas.slice(0, Number(m[1])) : filas }
  },
  head: (e, a) => ({ ...e, filas: e.filas.slice(0, Number(a.trim() || 10)) }),
  tail: (e, a) => ({ ...e, filas: e.filas.slice(-Number(a.trim() || 10)).reverse() }),
  reverse: (e) => ({ ...e, filas: [...e.filas].reverse() }),
  dedup(e, a) {
    const p = a.split(/[\s,]+/).filter(Boolean)
    const n = /^\d+$/.test(p[0]) ? Number(p.shift()) : 1
    if (!p.length) fallo('A dedup le falta el campo.')
    e.exige(p)
    const v = new Map()
    return {
      ...e,
      filas: e.filas.filter((r) => {
        const k = clave(p)(r)
        if (k === null) return false
        v.set(k, (v.get(k) || 0) + 1)
        return v.get(k) <= n
      }),
    }
  },
  rename(e, a) {
    let { filas, cols } = e
    const pares = [...a.matchAll(/("[^"]+"|[^\s,]+)\s+as\s+("[^"]+"|[^\s,]+)/gi)]
    if (!pares.length) fallo('La forma es: rename campo as nombre')
    for (const [, x, y] of pares) {
      const [de, por] = [quitar(x), quitar(y)]
      filas = filas.map((r) => {
        const { [de]: v, ...o } = r
        return { ...o, [por]: v }
      })
      cols = cols.map((c) => (c === de ? por : c))
    }
    return { ...e, filas, cols }
  },
  rex(e, a) {
    const campo = /field\s*=\s*(\S+)/.exec(a)?.[1] || '_raw'
    if (/mode\s*=\s*sed/.test(a)) fallo('El modo sed de rex no está en este laboratorio.')
    const p = /"((?:\\.|[^"\\])*)"/.exec(a)
    if (!p) fallo('rex necesita una expresión entre comillas, por ejemplo rex "from (?<ip>[\\d.]+)"')
    const x = re(p[1].replace(/\\"/g, '"'))
    const nombres = [...p[1].matchAll(/\(\?P?<([A-Za-z_]\w*)>/g)].map((m) => m[1])
    if (!nombres.length) fallo('Falta un grupo con nombre: (?<campo>...)')
    return { ...e, filas: e.filas.map((r) => ({ ...r, ...x.exec(String(r[campo] ?? ''))?.groups })), cols: [...new Set([...e.cols, ...nombres])] }
  },
  bin(e, a) {
    const s = /span\s*=\s*(\S+)/.exec(a)
    const c = a.replace(/span\s*=\s*\S+/, '').trim().split(/\s+/)[0]
    if (!s || !c) fallo('La forma es: bin span=5m _time')
    const t = /^\d+$/.test(s[1]) && c !== '_time' ? Number(s[1]) : lapso(s[1])
    return { ...e, filas: e.filas.map((r) => ({ ...r, [c]: vacio(r[c]) ? r[c] : Math.floor(Number(r[c]) / t) * t })) }
  },
  fillnull(e, a) {
    const v = quitar(/value\s*=\s*("[^"]*"|\S+)/.exec(a)?.[1] || '0')
    const l = a.replace(/value\s*=\s*("[^"]*"|\S+)/, '').split(/[\s,]+/).filter(Boolean)
    return { ...e, filas: e.filas.map((r) => ({ ...r, ...Object.fromEntries((l.length ? l : e.cols).filter((c) => vacio(r[c])).map((c) => [c, v])) })) }
  },
}
COMANDOS.bucket = COMANDOS.bin
export const comandosSpl = Object.keys(COMANDOS)

const lapso = (v) => {
  const m = /^(\d+)\s*([a-z]+)$/i.exec(v)
  if (!m || !UNIDAD[m[2]]) fallo(`No entiendo el intervalo «${v}». Usa 5m, 1h o 1d.`)
  return Number(m[1]) * UNIDAD[m[2]]
}

function frecuencia(e, a, cual) {
  let lim = 10
  const t = a.replace(/limit\s*=\s*(\d+)/i, (_, n) => ((lim = Number(n)), '')).trim()
  const m = /^(?:(\d+)\s+)?([\s\S]*?)(?:\s+by\s+([\s\S]+))?$/i.exec(t)
  if (m[1]) lim = Number(m[1])
  const campos = m[2].split(/[\s,]+/).filter(Boolean)
  const por = m[3] ? m[3].split(/[\s,]+/).filter(Boolean) : []
  if (!campos.length) fallo(`A ${cual} le falta el campo.`)
  e.exige([...campos, ...por])
  const filas = []
  for (const g of por.length ? agrupar(e.filas, clave(por)).values() : [e.filas]) {
    const c = [...agrupar(g, clave(campos)).values()].map((x) => ({ ...Object.fromEntries([...por, ...campos].map((k) => [k, x[0][k]])), count: x.length }))
    const total = c.reduce((s, x) => s + x.count, 0)
    c.sort((x, y) => (cual === 'top' ? y.count - x.count : x.count - y.count))
    filas.push(...c.slice(0, lim || undefined).map((x) => ({ ...x, percent: Math.round((x.count / total) * 1e4) / 100 })))
  }
  return nuevo(filas, [...por, ...campos, 'count', 'percent'])
}

const NO_ESTA = {
  transaction: 'Suele poder resolverse con stats min(_time) max(_time) by campo.',
  tstats: 'En Splunk real acelera búsquedas sobre modelos de datos. Aquí usa index=… | stats.',
  join: 'Prueba buscando ambos índices a la vez y agrupando con stats.',
  lookup: 'Aquí puedes escribir los valores con IN (…).',
  streamstats: 'Prueba con eventstats o timechart.',
  iplocation: 'El índice entra ya trae el campo country.',
}

export function ejecutarSpl(consulta) {
  const partes = partir(consulta.replace(/```[\s\S]*?```/g, ' ').trim(), '|')
  if (!partes[0].trim()) fallo(partes.length > 1 ? 'Empieza por los datos, por ejemplo: index=windows EventCode=4625' : 'Escribe una consulta para empezar.')
  if (partes.some((p, i) => i && !p.trim())) fallo('Hay un | sin comando.')
  if (/\[/.test(partes[0]) && !/"[^"]*\[/.test(partes[0])) fallo('Las subbúsquedas entre corchetes no están en este laboratorio.')
  const { prueba, rango, campos, usados } = compilarBusqueda(partes[0].trim().replace(/^search\s+/i, ''))
  const datos = filasSpl()
  const cuales = usados.length ? [...new Set(usados)] : Object.keys(datos)
  const avisos = []
  if (!usados.length) avisos.push('Buscaste en todos los índices. En producción indica siempre index= y un rango de tiempo.')
  const origen = cuales.flatMap((i) => datos[i])
  const conocidos = new Set(origen.flatMap((r) => Object.keys(r)))
  const existe = (c, extra = []) => {
    if (conocidos.has(c) || extra.includes(c)) return
    const m = `El campo «${c}» no existe en ${cuales.map((x) => `index=${x}`).join(', ')}.${sugerir(c, [...conocidos, ...extra])}`
    if (!avisos.includes(m)) avisos.push(m)
  }
  campos.forEach((c) => existe(c))
  const filas = origen
    .filter((r) => (rango.earliest === undefined || r._time >= rango.earliest) && (rango.latest === undefined || r._time < rango.latest) && prueba(r))
    .sort((a, b) => b._time - a._time)
  let e = { filas, cols: cuales.length === 1 ? indices[cuales[0]].cols : ['_time', 'index', 'host', '_raw'], tipo: 'eventos', rango }
  const encontrados = filas.length
  for (const p of partes.slice(1)) {
    const m = /^\s*(\S+)\s*([\s\S]*)$/.exec(p)
    const c = m[1].toLowerCase()
    if (!COMANDOS[c]) fallo(NO_ESTA[c] ? `«${c}» no está en este laboratorio. ${NO_ESTA[c]}` : `No conozco el comando «${m[1]}».${sugerir(m[1], comandosSpl)}`)
    const act = e
    act.campos = () => [...new Set([...act.cols, ...(act.filas[0] ? Object.keys(act.filas[0]) : [])])]
    act.exige = (l) => l.forEach((x) => {
      if (act.filas.length && !act.filas.some((r) => x in r)) {
        const msj = `El campo «${x}» no existe en este punto de la consulta.${sugerir(x, act.campos())}`
        if (!avisos.includes(msj)) avisos.push(msj)
      }
    })
    e = { rango, ...COMANDOS[c](act, m[2]) }
  }
  return { columnas: e.cols, filas: e.filas, tipo: e.tipo, encontrados, avisos }
}
