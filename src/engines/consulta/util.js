export class ErrorConsulta extends Error {}
export const fallo = (m) => {
  throw new ErrorConsulta(m)
}

const dos = (n) => String(n).padStart(2, '0')
export const fecha = (ms) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())} ${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}:${dos(d.getUTCSeconds())}`
}

function distancia(a, b) {
  const f = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = f[0]
    f[0] = i
    for (let j = 1; j <= b.length; j++) {
      const t = f[j]
      f[j] = Math.min(f[j] + 1, f[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = t
    }
  }
  return f[b.length]
}

const plano = (s) => s.toLowerCase().replace(/[_\s]/g, '')
export function parecido(nombre, lista) {
  const n = plano(nombre)
  const orden = lista.map((x) => [x, plano(x) === n ? 0 : distancia(n, plano(x))]).sort((a, b) => a[1] - b[1])
  return orden[0] && orden[0][1] <= Math.max(1, Math.floor(n.length / 3)) ? orden[0][0] : null
}
export const sugerir = (nombre, lista) => {
  const s = parecido(nombre, lista)
  return s ? ` ¿Quisiste decir «${s}»?` : ''
}

export const esNumero = (v) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)))
export const vacio = (v) => v === null || v === undefined || v === ''

export function comparar(a, b) {
  if (vacio(a) || vacio(b)) return vacio(a) ? (vacio(b) ? 0 : -1) : 1
  if (esNumero(a) && esNumero(b)) return Number(a) - Number(b)
  if (a instanceof Date && b instanceof Date) return a - b
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0
}

export const agrupar = (filas, clave) => {
  const m = new Map()
  for (const f of filas) {
    const k = clave(f)
    if (k === null) continue
    const g = m.get(k)
    if (g) g.push(f)
    else m.set(k, [f])
  }
  return m
}

export const percentil = (nums, p) => {
  const x = [...nums].sort((a, b) => a - b)
  return x.length ? x[Math.min(x.length - 1, Math.max(0, Math.ceil((p / 100) * x.length) - 1))] : null
}
export const desviacion = (n) => {
  if (n.length < 2) return 0
  const m = n.reduce((a, b) => a + b, 0) / n.length
  return Math.sqrt(n.reduce((a, b) => a + (b - m) ** 2, 0) / (n.length - 1))
}

export const enCidr = (ip, cidr) => {
  const num = (x) => x.split('.').reduce((n, o) => n * 256 + Number(o), 0)
  const [b, p = 32] = cidr.split('/')
  const t = 2 ** (32 - Number(p))
  return /^\d+(\.\d+){3}$/.test(ip) && Math.floor(num(ip) / t) === Math.floor(num(b) / t)
}
