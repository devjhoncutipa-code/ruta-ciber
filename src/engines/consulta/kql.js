/* Intérprete de un subconjunto de KQL (Kusto), con errores que enseñan. */
import { tablas, filasKql, columnasKql, AHORA } from './datos.js'
import { fallo, fecha, sugerir, comparar, esNumero, vacio, agrupar, percentil, desviacion, enCidr } from './util.js'

const MS = { ms: 1, s: 1e3, m: 6e4, h: 36e5, d: 864e5 }
export class Lapso {
  constructor(ms) {
    this.ms = ms
  }
  valueOf() {
    return this.ms
  }
  toString() {
    const s = Math.floor(Math.abs(this.ms) / 1000)
    const z = (n) => String(n).padStart(2, '0')
    const d = Math.floor(s / 86400)
    return `${this.ms < 0 ? '-' : ''}${d ? d + '.' : ''}${z(Math.floor(s / 3600) % 24)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`
  }
}

function fichas(t) {
  const re = /\s+|\/\/[^\n]*|(@?"(?:\\.|[^"\\])*"|@?'(?:\\.|[^'\\])*')|(\d+(?:\.\d+)?(?:ms|[smhd])(?!\w))|(\d+(?:\.\d+)?)|([$A-Za-z_][\w]*~?)|(!(?:in~?|has|contains|startswith|endswith|between)(?!\w))|(==|=~|!=|!~|<=|>=|\.\.|[-+*/%<>=()[\],|;.])/gy
  const l = []
  let pos = 0
  while (pos < t.length) {
    const fch = /^datetime\(\s*([\d][^)"']*)\)/.exec(t.slice(pos))
    if (fch) {
      const d = aFecha(fch[1])
      if (!d) fallo(`No entiendo la fecha «${fch[1]}». Usa datetime(2026-12-14 02:00).`)
      l.push({ k: 'fecha', v: d })
      pos += fch[0].length
      continue
    }
    re.lastIndex = pos
    const m = re.exec(t)
    if (!m) fallo(/["']/.test(t[pos]) ? 'Falta cerrar una comilla.' : `No entiendo «${t[pos]}».`)
    pos = re.lastIndex
    if (m[1]) {
      const literal = m[1][0] === '@'
      const s = m[1].slice(literal ? 2 : 1, -1)
      l.push({ k: 'txt', v: literal ? s : s.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' })[c] ?? c) })
    } else if (m[2]) {
      const x = /^([\d.]+)(\w+)$/.exec(m[2])
      l.push({ k: 'lapso', v: Number(x[1]) * MS[x[2]] })
    } else if (m[3]) l.push({ k: 'num', v: Number(m[3]) })
    else if (m[4]) l.push({ k: 'id', v: m[4], ini: pos - m[4].length, fin: pos })
    else if (m[5]) l.push({ k: 'op', v: m[5] })
    else if (m[6]) l.push({ k: 'op', v: m[6], ini: pos - 1, fin: pos })
  }
  return l
}

const T = (v) => (vacio(v) ? '' : v instanceof Date ? fecha(+v) : Array.isArray(v) ? JSON.stringify(v) : String(v))
const N = (v) => (v instanceof Date || v instanceof Lapso ? +v : typeof v === 'number' ? v : typeof v === 'boolean' ? Number(v) : esNumero(v) ? Number(v) : null)
const alfa = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c)
function has(a, b) {
  const x = T(a).toLowerCase()
  const y = T(b).toLowerCase()
  if (!y) return true
  for (let i = x.indexOf(y); i >= 0; i = x.indexOf(y, i + 1)) {
    if (!(alfa(y[0]) && alfa(x[i - 1])) && !(alfa(y.at(-1)) && alfa(x[i + y.length]))) return true
  }
  return false
}
const min = (a) => T(a).toLowerCase()
const igual = (a, b) => (typeof a === 'string' && typeof b === 'string' ? a === b : N(a) !== null && N(b) !== null ? N(a) === N(b) : T(a) === T(b))
const TEXTO = {
  has,
  contains: (a, b) => min(a).includes(min(b)),
  contains_cs: (a, b) => T(a).includes(T(b)),
  has_cs: (a, b) => has(a, b) && T(a).includes(T(b)),
  startswith: (a, b) => min(a).startsWith(min(b)),
  endswith: (a, b) => min(a).endsWith(min(b)),
}
const regex = (p) => {
  try {
    return new RegExp(p.replace(/^\(\?i\)/, ''), p.startsWith('(?i)') ? 'i' : '')
  } catch {
    return fallo(`La expresión regular «${p}» no es válida.`)
  }
}
const aFecha = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?Z?$/.exec(String(s).trim())
  return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0))) : null
}
const b64 = (t) => {
  try {
    return atob(t).replace(/[\u0000-\u0008\u000e-\u001f]/g, '')
  } catch {
    return ''
  }
}
const cubo = (v, t) => (vacio(v) ? null : v instanceof Date ? new Date(Math.floor(+v / +t) * +t) : Math.floor(N(v) / +t) * +t)

const FUN = {
  ago: (x) => new Date(AHORA - +x),
  now: () => new Date(AHORA),
  bin: cubo,
  floor: cubo,
  tostring: T,
  toint: (a) => (N(a) === null ? null : Math.trunc(N(a))),
  tolong: (a) => (N(a) === null ? null : Math.trunc(N(a))),
  todouble: N,
  toreal: N,
  todatetime: aFecha,
  datetime: aFecha,
  tolower: min,
  toupper: (a) => T(a).toUpperCase(),
  strlen: (a) => T(a).length,
  strcat: (...a) => a.map(T).join(''),
  substring: (a, i, n) => T(a).substr(i, n),
  split: (a, s, i) => (i === undefined ? T(a).split(s) : [T(a).split(s)[i]]),
  extract: (p, g, a) => regex(p).exec(T(a))?.[g] ?? '',
  replace_string: (a, x, y) => T(a).split(x).join(y),
  trim: (p, a) => T(a).replace(new RegExp(`^(?:${p})|(?:${p})$`, 'g'), ''),
  indexof: (a, b) => T(a).indexOf(T(b)),
  countof: (a, b) => T(a).split(T(b)).length - 1,
  iff: (c, a, b) => (c === true ? a : b),
  case: (...a) => {
    for (let i = 0; i + 1 < a.length; i += 2) if (a[i] === true) return a[i + 1]
    return a.at(-1)
  },
  coalesce: (...a) => a.find((x) => !vacio(x)) ?? null,
  isempty: vacio,
  isnotempty: (a) => !vacio(a),
  isnull: vacio,
  isnotnull: (a) => !vacio(a),
  not: (a) => a !== true,
  round: (a, d = 0) => (N(a) === null ? null : Math.round(N(a) * 10 ** d) / 10 ** d),
  abs: (a) => Math.abs(N(a)),
  array_length: (a) => (Array.isArray(a) ? a.length : null),
  hourofday: (a) => a.getUTCHours(),
  format_datetime: (a, f) => {
    const s = fecha(+a)
    return f.replace(/yyyy|MM|dd|HH|mm|ss/g, (x) => ({ yyyy: s.slice(0, 4), MM: s.slice(5, 7), dd: s.slice(8, 10), HH: s.slice(11, 13), mm: s.slice(14, 16), ss: s.slice(17) })[x])
  },
  datetime_diff: (u, a, b) => Math.trunc((a - b) / { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5 }[u]),
  ipv4_is_in_range: (a, c) => enCidr(T(a), c),
  ipv4_is_private: (a) => ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some((c) => enCidr(T(a), c)),
  base64_decode_tostring: b64,
}
FUN.iif = FUN.iff

const nums = (v) => v.map(N).filter((x) => x !== null)
const AGG = {
  count: (g) => g.length,
  countif: (g, [c]) => g.filter((r) => c(r) === true).length,
  dcount: (g, [a]) => new Set(g.map(a).filter((v) => !vacio(v)).map(T)).size,
  dcountif: (g, [a, c]) => new Set(g.filter((r) => c(r) === true).map(a).map(T)).size,
  make_set: (g, [a, n]) => [...new Set(g.map(a).filter((v) => !vacio(v)).map(T))].slice(0, n ? n(g[0]) : undefined),
  make_list: (g, [a, n]) => g.map(a).filter((v) => !vacio(v)).map(T).slice(0, n ? n(g[0]) : undefined),
  sum: (g, [a]) => nums(g.map(a)).reduce((x, y) => x + y, 0),
  sumif: (g, [a, c]) => nums(g.filter((r) => c(r) === true).map(a)).reduce((x, y) => x + y, 0),
  avg: (g, [a]) => {
    const v = nums(g.map(a))
    return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null
  },
  min: (g, [a]) => g.map(a).filter((v) => !vacio(v)).reduce((x, y) => (x === null || comparar(y, x) < 0 ? y : x), null),
  max: (g, [a]) => g.map(a).filter((v) => !vacio(v)).reduce((x, y) => (x === null || comparar(y, x) > 0 ? y : x), null),
  percentile: (g, [a, p]) => percentil(nums(g.map(a)), p(g[0])),
  stdev: (g, [a]) => desviacion(nums(g.map(a))),
  take_any: (g, [a]) => a(g[0]),
  arg_max: null,
  arg_min: null,
}
const PREFIJO = { count: 'count_', countif: 'countif_', dcount: 'dcount_', dcountif: 'dcountif_', make_set: 'set_', make_list: 'list_', sum: 'sum_', sumif: 'sumif_', avg: 'avg_', min: 'min_', max: 'max_', percentile: 'percentile_', stdev: 'stdev_', take_any: '' }

/* Analizador: compila cada expresión a una función fila → valor. */
class Analizador {
  constructor(f, lets) {
    this.f = f
    this.i = 0
    this.lets = lets
    this.avisos = []
    this.grafico = null
  }
  ve(v, d = 0) {
    const x = this.f[this.i + d]
    return x && x.k !== 'txt' && x.v === v
  }
  come(v) {
    if (!this.ve(v)) return false
    this.i++
    return true
  }
  pide(v, m) {
    if (!this.come(v)) fallo(m || `Esperaba «${v}»${this.f[this.i] ? ` y encontré «${this.f[this.i].v}»` : ' al final de la consulta'}.`)
  }
  id(que = 'un nombre') {
    const x = this.f[this.i]
    if (x?.k !== 'id') fallo(`Esperaba ${que}${x ? ` y encontré «${x.v}»` : ''}.`)
    this.i++
    return x.v
  }

  /* ---- expresiones ---- */
  expr(c) {
    let a = this.y(c)
    while (this.come('or')) {
      const x = a
      const b = this.y(c)
      a = Object.assign((r) => x(r) === true || b(r) === true, {})
    }
    return a
  }
  y(c) {
    let a = this.comp(c)
    while (this.come('and')) {
      const x = a
      const b = this.comp(c)
      a = (r) => x(r) === true && b(r) === true
    }
    return a
  }
  lista(c) {
    this.pide('(', 'Después de in va una lista entre paréntesis: in ("a", "b")')
    const l = []
    while (!this.come(')')) {
      if (this.i >= this.f.length) fallo('Falta cerrar un paréntesis.')
      const x = this.f[this.i]
      if (x?.k === 'id' && (this.lets[x.v]?.tabla || (tablas[x.v] && !c.cols.includes(x.v)))) {
        const t = this.tuberia()
        l.push(...t.filas.map((f) => () => f[t.cols[0]]))
      } else if (this.ve('(')) {
        const g = this.i
        this.i++
        if (this.f[this.i]?.k === 'id' && (this.lets[this.f[this.i].v]?.tabla || tablas[this.f[this.i].v])) {
          const t = this.tuberia()
          this.pide(')')
          l.push(...t.filas.map((f) => () => f[t.cols[0]]))
        } else {
          this.i = g
          l.push(this.expr(c))
        }
      } else l.push(this.expr(c))
      this.come(',')
    }
    return (r) => l.flatMap((e) => e(r))
  }
  comp(c) {
    const a = this.suma(c)
    const x = this.f[this.i]
    if (!x || x.k === 'txt') return a
    const niega = x.v[0] === '!' && x.v.length > 2 ? x.v.slice(1) : null
    const op = niega || x.v
    const fin = (g) => (niega ? (r) => !g(r) : g)
    const simple = {
      '==': igual,
      '!=': (p, q) => !igual(p, q),
      '=~': (p, q) => min(p) === min(q),
      '!~': (p, q) => min(p) !== min(q),
      '<': (p, q) => !vacio(p) && comparar(N(p) ?? p, N(q) ?? q) < 0,
      '>': (p, q) => !vacio(p) && comparar(N(p) ?? p, N(q) ?? q) > 0,
      '<=': (p, q) => !vacio(p) && comparar(N(p) ?? p, N(q) ?? q) <= 0,
      '>=': (p, q) => !vacio(p) && comparar(N(p) ?? p, N(q) ?? q) >= 0,
      ...TEXTO,
    }[op]
    if (simple) {
      this.i++
      const b = this.suma(c)
      return fin((r) => simple(a(r), b(r)))
    }
    if (op === '=') fallo('Para comparar se usa «==» (o «=~» si no importan las mayúsculas). Un solo «=» asigna.')
    if (op === 'in' || op === 'in~') {
      this.i++
      const l = this.lista(c)
      const eq = op === 'in' ? igual : (p, q) => min(p) === min(q)
      return fin((r) => l(r).some((v) => eq(a(r), v)))
    }
    if (op === 'has_any' || op === 'has_all') {
      this.i++
      const l = this.lista(c)
      return (r) => l(r)[op === 'has_any' ? 'some' : 'every']((v) => has(a(r), v))
    }
    if (op === 'matches') {
      this.i++
      this.pide('regex', 'La forma es: columna matches regex "patrón"')
      const b = this.suma(c)
      return (r) => regex(b(r)).test(T(a(r)))
    }
    if (op === 'between') {
      this.i++
      this.pide('(')
      const d = this.suma(c)
      this.pide('..', 'La forma es: between (inicio .. fin)')
      const h = this.suma(c)
      this.pide(')')
      return fin((r) => {
        const v = N(a(r))
        const ini = d(r)
        const f = h(r)
        return v !== null && v >= N(ini) && v <= (f instanceof Lapso && ini instanceof Date ? +ini + +f : N(f))
      })
    }
    return a
  }
  suma(c) {
    let a = this.mul(c)
    while (this.ve('+') || this.ve('-')) {
      const s = this.f[this.i++].v === '+' ? 1 : -1
      const x = a
      const b = this.mul(c)
      a = (r) => {
        const [p, q] = [x(r), b(r)]
        if (N(p) === null || N(q) === null) return null
        const v = N(p) + s * N(q)
        if (p instanceof Date) return q instanceof Date ? new Lapso(v) : new Date(v)
        return p instanceof Lapso ? new Lapso(v) : v
      }
    }
    return a
  }
  mul(c) {
    let a = this.prim(c)
    while (this.ve('*') || this.ve('/') || this.ve('%')) {
      const o = this.f[this.i++].v
      const x = a
      const b = this.prim(c)
      a = (r) => {
        const [p, q] = [N(x(r)), N(b(r))]
        if (p === null || q === null || (o !== '*' && !q)) return null
        if (o === '*') return p * q
        if (o === '%') return p % q
        return Number.isInteger(p) && Number.isInteger(q) && !(x(r) instanceof Lapso) ? Math.trunc(p / q) : p / q
      }
    }
    return a
  }
  prim(c) {
    const x = this.f[this.i++]
    if (!x) fallo('La expresión está incompleta.')
    if (x.k === 'txt' || x.k === 'num' || x.k === 'fecha') return () => x.v
    if (x.k === 'lapso') {
      const l = new Lapso(x.v)
      return () => l
    }
    if (x.v === '(') {
      const a = this.expr(c)
      this.pide(')', 'Falta cerrar un paréntesis.')
      return a
    }
    if (x.v === '-') {
      const a = this.prim(c)
      return (r) => -N(a(r))
    }
    if (x.k !== 'id') fallo(`No esperaba «${x.v}» ahí.`)
    if (x.v === 'true' || x.v === 'false') return () => x.v === 'true'
    if (this.ve('(')) return this.llamada(x.v, c)
    if (c.cols.includes(x.v)) return Object.assign((r) => r[x.v], { col: x.v })
    if (c.alias?.[x.v]) return Object.assign((r) => r[c.alias[x.v]], { col: x.v })
    const l = this.lets[x.v]
    if (l && !l.tabla) return () => l.v
    return fallo(`No existe la columna «${x.v}».${sugerir(x.v, c.cols)} En KQL las mayúsculas cuentan.`)
  }
  llamada(n, c) {
    if (n === 'dynamic') {
      this.pide('(')
      this.pide('[', 'Usa dynamic(["a", "b"])')
      const l = []
      while (!this.come(']')) {
        if (this.i >= this.f.length) fallo('Falta cerrar el corchete.')
        l.push(this.expr(c))
        this.come(',')
      }
      this.pide(')')
      const v = l.map((e) => e({}))
      return () => v
    }
    const agg = n in AGG
    if (agg && !c.agrega) fallo(`${n}() solo se usa dentro de summarize.`)
    if (!agg && !FUN[n]) fallo(`La función «${n}» no existe aquí.${sugerir(n, [...Object.keys(FUN), ...Object.keys(AGG)])}`)
    this.pide('(')
    const args = []
    const dentro = agg ? { ...c, agrega: false } : c
    while (!this.come(')')) {
      if (this.i >= this.f.length) fallo(`Falta cerrar el paréntesis de ${n}.`)
      if (this.ve('*') && agg) {
        this.i++
        args.push('*')
      } else args.push(this.expr(dentro))
      if (!this.come(',') && !this.ve(')')) fallo(`Falta una coma o un paréntesis en ${n}().`)
    }
    if (agg) {
      if (n === 'arg_max' || n === 'arg_min') return Object.assign(() => null, { arg: n, args, cols: args.slice(1).flatMap((a) => (a === '*' ? c.cols.filter((k) => k !== args[0].col) : [a.col])) })
      if (!args.length && !['count'].includes(n)) fallo(`${n}() necesita una columna.`)
      return Object.assign((g) => AGG[n](g, args), { nombre: PREFIJO[n] + (n === 'count' || n === 'countif' ? '' : (args[0]?.col ?? '')) })
    }
    const g = (r) => FUN[n](...args.map((a) => a(r)))
    return Object.assign(g, { col: args.find((a) => a.col)?.col && (n === 'bin' || n === 'floor') ? args[0].col : undefined, nombre: args.length ? `Column_${n}` : undefined })
  }

  /* [Nombre =] expresión, … */
  asignaciones(c, sueltas = true) {
    const l = []
    do {
      let n = null
      if (this.f[this.i]?.k === 'id' && this.ve('=', 1)) {
        n = this.id()
        this.i++
      }
      const e = this.expr(c)
      if (!n && !sueltas && !e.col) fallo('Ponle nombre a la columna: extend Nombre = expresión')
      l.push({ n: n || e.col || e.nombre || `Column${l.length + 1}`, e, dado: !!n })
    } while (this.come(','))
    return l
  }

  /* ---- operadores ---- */
  tuberia() {
    let t = this.fuente()
    while (this.come('|')) t = this.operador(t)
    return t
  }
  fuente() {
    if (this.come('(')) {
      const t = this.tuberia()
      this.pide(')', 'Falta cerrar un paréntesis.')
      return t
    }
    const n = this.id('el nombre de una tabla')
    if (n === 'print') {
      const l = this.asignaciones({ cols: [] })
      return { cols: l.map((x) => (x.dado ? x.n : 'print_0')), filas: [Object.fromEntries(l.map((x) => [x.dado ? x.n : 'print_0', x.e({})]))] }
    }
    if (n === 'union') return this.union(null)
    if (n === 'search') {
      const x = this.f[this.i++]
      if (x?.k !== 'txt') fallo('La forma es: search "texto"')
      this.avisos.push('search recorre todas las tablas. En producción es lento: elige la tabla en cuanto puedas.')
      const filas = Object.keys(tablas).flatMap((k) => filasKql(k).filter((r) => Object.values(r).some((v) => has(v, x.v))).map((r) => ({ $table: k, TimeGenerated: r.TimeGenerated, Detalle: Object.entries(r).slice(1).filter(([, v]) => !vacio(v)).map(([a, v]) => `${a}=${T(v)}`).join('  ') })))
      return { cols: ['$table', 'TimeGenerated', 'Detalle'], filas }
    }
    if (this.lets[n]?.tabla) return this.lets[n].v
    if (!tablas[n]) fallo(`No existe la tabla «${n}».${sugerir(n, Object.keys(tablas))} Los nombres distinguen mayúsculas.`)
    this.tabla ??= n
    return { cols: columnasKql(n), filas: filasKql(n), alias: { Timestamp: 'TimeGenerated' } }
  }
  union(previo) {
    const l = previo ? [previo] : []
    do l.push(this.fuente())
    while (this.come(','))
    return { cols: [...new Set(l.flatMap((t) => t.cols))], filas: l.flatMap((t) => t.filas), alias: l[0].alias }
  }
  operador(t) {
    let n = this.id('un operador')
    if (this.ve('-') && n === 'project') {
      this.i++
      n += `-${this.id()}`
    }
    const c = { cols: t.cols, alias: t.alias }
    const con = (x) => ({ ...t, ...x })
    if (n === 'where' || n === 'filter') {
      const e = this.expr(c)
      return con({ filas: t.filas.filter((r) => e(r) === true) })
    }
    if (n === 'project' || n === 'distinct') {
      if (n === 'distinct' && this.come('*')) return con({ filas: [...agrupar(t.filas, (r) => t.cols.map((k) => T(r[k])).join('\u0001')).values()].map((g) => g[0]) })
      const l = this.asignaciones(c)
      const filas = t.filas.map((r) => Object.fromEntries(l.map((x) => [x.n, x.e(r)])))
      const cols = l.map((x) => x.n)
      return { cols, filas: n === 'project' ? filas : [...agrupar(filas, (r) => cols.map((k) => T(r[k])).join('\u0001')).values()].map((g) => g[0]) }
    }
    if (n === 'project-away') {
      const l = []
      do l.push(this.columna(c))
      while (this.come(','))
      return con({ cols: t.cols.filter((k) => !l.includes(k)) })
    }
    if (n === 'project-rename') {
      const l = this.asignaciones(c)
      const m = Object.fromEntries(l.map((x) => [x.e.col, x.n]))
      return { cols: t.cols.map((k) => m[k] || k), filas: t.filas.map((r) => Object.fromEntries(t.cols.map((k) => [m[k] || k, r[k]]))) }
    }
    if (n === 'extend') {
      const l = this.asignaciones(c, false)
      return con({ cols: [...new Set([...t.cols, ...l.map((x) => x.n)])], filas: t.filas.map((r) => ({ ...r, ...Object.fromEntries(l.map((x) => [x.n, x.e(r)])) })) })
    }
    if (n === 'summarize') return this.resumen(t, c)
    if (n === 'count') return { cols: ['Count'], filas: [{ Count: t.filas.length }] }
    if (n === 'take' || n === 'limit') return con({ filas: t.filas.slice(0, this.numero(n)) })
    if (n === 'order' || n === 'sort') {
      this.pide('by', `La forma es: ${n} by Columna desc`)
      return con({ filas: this.ordenar(t, c) })
    }
    if (n === 'top') {
      const k = this.numero('top')
      this.pide('by', 'La forma es: top 10 by Columna')
      return con({ filas: this.ordenar(t, c).slice(0, k) })
    }
    if (n === 'union') return this.union(t)
    if (n === 'join') return this.join(t)
    if (n === 'getschema') return { cols: ['ColumnName', 'DataType'], filas: t.cols.map((k) => ({ ColumnName: k, DataType: { number: 'long', string: 'string', object: 'datetime' }[typeof t.filas[0]?.[k]] || 'string' })) }
    if (n === 'render') {
      this.grafico = this.id('el tipo de gráfico')
      while (this.f[this.i] && !this.ve('|') && !this.ve(';') && !this.ve(')')) this.i++
      return t
    }
    return fallo(`El operador «${n}» no está en este laboratorio.${sugerir(n, operadoresKql)}`)
  }
  numero(de) {
    const x = this.f[this.i++]
    if (x?.k !== 'num') fallo(`${de} necesita un número: ${de} 10`)
    return x.v
  }
  columna(c) {
    const n = this.id('una columna')
    if (!c.cols.includes(n)) fallo(`No existe la columna «${n}».${sugerir(n, c.cols)} En KQL las mayúsculas cuentan.`)
    return n
  }
  ordenar(t, c) {
    const l = []
    do {
      const e = this.expr(c)
      const d = this.come('asc') ? 1 : (this.come('desc'), -1)
      if (this.come('nulls')) this.i++
      l.push([e, d])
    } while (this.come(','))
    return [...t.filas].sort((a, b) => l.reduce((r, [e, d]) => r || d * comparar(e(a), e(b)), 0))
  }
  resumen(t, c) {
    const agg = this.ve('by') ? [] : this.asignaciones({ ...c, agrega: true })
    const por = this.come('by') ? this.asignaciones(c) : []
    for (const x of agg) if (x.e.col && !x.e.arg) fallo(`«${x.e.col}» debe ir dentro de una función como count() o después de by.`)
    const grupos = por.length ? [...agrupar(t.filas, (r) => por.map((x) => T(x.e(r))).join('\u0001')).values()] : [t.filas]
    const filas = grupos.map((g) => {
      const o = Object.fromEntries(por.map((x) => [x.n, x.e(g[0])]))
      for (const x of agg) {
        if (!x.e.arg) {
          o[x.n] = x.e(g)
          continue
        }
        const s = x.e.arg === 'arg_max' ? 1 : -1
        const [clave, ...otras] = x.e.args
        const f = g.reduce((m, r) => (s * comparar(clave(r), clave(m)) > 0 ? r : m), g[0])
        o[x.dado ? x.n : clave.col] = clave(f)
        if (otras.length) for (const k of x.e.cols) if (!(k in o)) o[k] = f?.[k]
      }
      return o
    })
    const cols = [...por.map((x) => x.n), ...agg.flatMap((x) => (x.e.arg ? [x.dado ? x.n : x.e.args[0].col, ...x.e.cols] : [x.n]))]
    return { cols: [...new Set(cols)], filas }
  }
  join(t) {
    let tipo = 'innerunique'
    if (this.come('kind')) {
      this.pide('=')
      tipo = this.id()
    }
    if (!['innerunique', 'inner', 'leftouter', 'leftanti', 'leftsemi'].includes(tipo)) fallo(`Este laboratorio admite join inner, innerunique, leftouter, leftanti y leftsemi, no «${tipo}».`)
    const d = this.fuente()
    this.pide('on', 'A join le falta «on Columna».')
    const pares = []
    do {
      if (this.ve('$left')) {
        this.i += 2
        const a = this.columna(t)
        this.pide('==')
        this.i += 2
        pares.push([a, this.columna(d)])
      } else {
        const a = this.columna(t)
        if (!d.cols.includes(a)) fallo(`La segunda tabla no tiene «${a}». Usa on $left.A == $right.B`)
        pares.push([a, a])
      }
    } while (this.come(','))
    const k = (lado) => (r) => pares.map((p) => T(r[p[lado]])).join('\u0001')
    const der = agrupar(d.filas, k(1))
    if (tipo === 'leftanti' || tipo === 'leftsemi') return { ...t, filas: t.filas.filter((r) => der.has(k(0)(r)) === (tipo === 'leftsemi')) }
    const nombre = Object.fromEntries(d.cols.map((x) => [x, t.cols.includes(x) ? `${x}1` : x]))
    const izq = tipo === 'innerunique' ? [...agrupar(t.filas, k(0)).values()].map((g) => g[0]) : t.filas
    const filas = []
    for (const r of izq) {
      const m = der.get(k(0)(r)) || (tipo === 'leftouter' ? [{}] : [])
      for (const x of m) {
        filas.push({ ...r, ...Object.fromEntries(d.cols.map((y) => [nombre[y], x[y] ?? null])) })
        if (filas.length > 50_000) fallo('El join produce demasiadas filas. Filtra o resume antes de unir.')
      }
    }
    return { cols: [...t.cols, ...d.cols.map((x) => nombre[x])], filas }
  }
}

export const operadoresKql = ['where', 'project', 'project-away', 'project-rename', 'extend', 'summarize', 'order', 'sort', 'top', 'take', 'limit', 'count', 'distinct', 'join', 'union', 'render', 'getschema']

export function ejecutarKql(consulta) {
  const f = fichas(consulta)
  if (!f.length) fallo('Escribe una consulta para empezar.')
  if (f[0].v === '|') fallo('Una consulta KQL empieza por el nombre de una tabla, por ejemplo SecurityEvent.')
  const lets = {}
  const a = new Analizador(f, lets)
  let t = null
  while (a.i < f.length) {
    if (a.come(';')) continue
    if (a.come('let')) {
      const n = a.id()
      a.pide('=', 'La forma es: let nombre = valor;')
      const x = f[a.i]
      if (x?.k === 'id' && (tablas[x.v] || lets[x.v]?.tabla)) lets[n] = { tabla: true, v: a.tuberia() }
      else lets[n] = { v: a.expr({ cols: [] })({}) }
      if (a.i < f.length) a.pide(';', 'Cada let termina con punto y coma.')
      continue
    }
    if (t) fallo(`No esperaba «${f[a.i].v}». ¿Falta un «|»?`)
    t = a.tuberia()
  }
  if (!t) fallo('Definiste variables, pero falta la consulta que las use.')
  const serie = a.grafico && t.filas[0]
  return { columnas: t.cols, filas: t.filas, tipo: serie ? 'serie' : 'tabla', encontrados: t.filas.length, avisos: a.avisos }
}
