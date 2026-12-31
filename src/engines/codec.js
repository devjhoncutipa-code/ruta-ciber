/* Decodificador: operaciones sobre texto, sin depender de APIs que exijan HTTPS. */

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

export function bytesABase64(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b, c] = [bytes[i], bytes[i + 1], bytes[i + 2]]
    s += B64[a >> 2] + B64[((a & 3) << 4) | ((b ?? 0) >> 4)]
    s += b === undefined ? '=' : B64[((b & 15) << 2) | ((c ?? 0) >> 6)]
    s += c === undefined ? '=' : B64[c & 63]
  }
  return s
}

export function base64ABytes(texto) {
  const t = texto.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  const raro = /[^A-Za-z0-9+/]/.exec(t)
  if (raro) throw new Error(`«${raro[0]}» no pertenece al alfabeto Base64`)
  if (t.length % 4 === 1) throw new Error('La longitud no es válida para Base64: quizá falta una parte')
  const salida = []
  let acum = 0
  let bits = 0
  for (const c of t) {
    acum = (acum << 6) | B64.indexOf(c)
    bits += 6
    if (bits >= 8) {
      bits -= 8
      salida.push((acum >> bits) & 255)
    }
  }
  return new Uint8Array(salida)
}

const utf8 = (s) => new TextEncoder().encode(s)
/* Lo que no es texto imprimible se muestra como un punto medio, igual que en un visor. */
const visible = (s) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '·')
const deUtf8 = (b) => visible(new TextDecoder('utf-8').decode(b))
const utf16 = (s) => {
  const b = new Uint8Array(s.length * 2)
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    b[i * 2] = c & 255
    b[i * 2 + 1] = c >> 8
  }
  return b
}
const deUtf16 = (b) => {
  let s = ''
  for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode(b[i] | (b[i + 1] << 8))
  return visible(s)
}

const hexABytes = (t) => {
  const limpio = t.replace(/0x|\\x|[\s,:%]/gi, '')
  if (/[^0-9a-f]/i.test(limpio)) throw new Error('Hay caracteres que no son hexadecimales (0-9, a-f)')
  if (limpio.length % 2) throw new Error('Falta un dígito: cada byte usa dos')
  return new Uint8Array(limpio.match(/../g)?.map((x) => parseInt(x, 16)) || [])
}

const rot13 = (t) => t.replace(/[a-z]/gi, (c) => String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() < 'n' ? 13 : -13)))

const K = (() => {
  const primos = []
  for (let n = 2; primos.length < 64; n++) if (primos.every((p) => n % p)) primos.push(n)
  const frac = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0
  return { k: primos.map((p) => frac(Math.cbrt(p))), h: primos.slice(0, 8).map((p) => frac(Math.sqrt(p))) }
})()

export function sha256(entrada) {
  const datos = typeof entrada === 'string' ? utf8(entrada) : entrada
  const largo = datos.length
  const total = ((largo + 8) >> 6) * 64 + 64
  const buf = new Uint8Array(total)
  buf.set(datos)
  buf[largo] = 0x80
  const vista = new DataView(buf.buffer)
  vista.setUint32(total - 4, largo << 3)
  vista.setUint32(total - 8, Math.floor(largo / 2 ** 29))
  const h = [...K.h]
  const w = new Int32Array(64)
  const rot = (x, n) => (x >>> n) | (x << (32 - n))
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = vista.getInt32(o + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, x] = h
    for (let i = 0; i < 64; i++) {
      const t1 = (x + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K.k[i] + w[i]) | 0
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      ;[x, g, f, e, d, c, b, a] = [g, f, e, (d + t1) | 0, c, b, a, (t1 + t2) | 0]
    }
    ;[a, b, c, d, e, f, g, x].forEach((v, i) => (h[i] = (h[i] + v) | 0))
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('')
}

export const neutralizar = (t) =>
  t
    .replace(/\bhttp(s?):\/\//gi, 'hxxp$1://')
    .replace(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})/g, '$1[.]$2[.]$3[.]$4')
    .replace(/([a-z0-9-])\.(?=[a-z]{2,}\b)/gi, '$1[.]')

export const reactivar = (t) => t.replace(/hxxp/gi, 'http').replace(/\[\.\]|\(\.\)|\[dot\]/gi, '.').replace(/\[:\]/g, ':').replace(/\[@\]/g, '@')

export function extraerIndicadores(t) {
  const x = reactivar(t)
  const unicos = (re) => [...new Set(x.match(re) || [])]
  const urls = unicos(/https?:\/\/[^\s"'<>)\]]+/gi)
  const correos = unicos(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)
  const ips = unicos(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g)
  const dominios = unicos(/\b(?:[a-z0-9-]+\.)+(?:example|com|net|org|pe|test|invalid|info|xyz|top)\b/gi).filter((d) => !correos.some((c) => c.endsWith('@' + d)))
  const hashes = unicos(/\b(?:[a-f0-9]{64}|[a-f0-9]{40}|[a-f0-9]{32})\b/gi)
  const grupos = [
    ['URL', urls],
    ['Dominios', dominios],
    ['IP', ips],
    ['Correos', correos],
    ['Hashes', hashes],
  ].filter(([, l]) => l.length)
  if (!grupos.length) throw new Error('No encontré URL, IP, dominios, correos ni hashes')
  return grupos.map(([n, l]) => `${n}:\n${l.map((v) => '  ' + v).join('\n')}`).join('\n')
}

const op = (id, n, g, f, ayuda) => ({ id, n, g, f, ayuda })

export const operaciones = [
  op('b64d', 'Desde Base64', 'Decodificar', (t) => deUtf8(base64ABytes(t)), 'Letras, números, + y /, a veces con = al final.'),
  op('b64d16', 'Desde Base64 de PowerShell', 'Decodificar', (t) => deUtf16(base64ABytes(t)), 'UTF-16LE: se reconoce por la cantidad de letras A.'),
  op('hexd', 'Desde hexadecimal', 'Decodificar', (t) => deUtf8(hexABytes(t)), 'Pares de 0-9 y a-f, a veces con \\x o 0x.'),
  op('urld', 'Desde URL', 'Decodificar', (t) => {
    try {
      return decodeURIComponent(t.replace(/\+/g, ' '))
    } catch {
      throw new Error('Hay un % que no va seguido de dos dígitos válidos')
    }
  }, 'Signos % seguidos de dos dígitos.'),
  op('decd', 'Desde códigos decimales', 'Decodificar', (t) => {
    const nums = t.match(/\d+/g)
    if (!nums) throw new Error('No hay números que convertir')
    return visible(String.fromCharCode(...nums.map(Number)))
  }, 'Números entre 32 y 126 separados por comas o espacios.'),
  op('bind', 'Desde binario', 'Decodificar', (t) => {
    const l = t.replace(/\s/g, '')
    if (/[^01]/.test(l) || l.length % 8) throw new Error('Se esperan grupos de ocho ceros y unos')
    return deUtf8(new Uint8Array(l.match(/.{8}/g).map((x) => parseInt(x, 2))))
  }, 'Grupos de ocho ceros y unos.'),
  op('rot13', 'ROT13', 'Decodificar', rot13, 'Desplaza cada letra 13 lugares. Aplicarlo dos veces deja el texto igual.'),
  op('inv', 'Invertir texto', 'Decodificar', (t) => [...t].reverse().join(''), 'Lee de derecha a izquierda.'),
  op('b64e', 'A Base64', 'Codificar', (t) => bytesABase64(utf8(t))),
  op('b64e16', 'A Base64 de PowerShell', 'Codificar', (t) => bytesABase64(utf16(t))),
  op('hexe', 'A hexadecimal', 'Codificar', (t) => [...utf8(t)].map((b) => b.toString(16).padStart(2, '0')).join(' ')),
  op('urle', 'A URL', 'Codificar', (t) => encodeURIComponent(t)),
  op('neu', 'Neutralizar indicadores', 'Indicadores', neutralizar, 'Convierte http en hxxp y los puntos en [.] para compartir sin riesgo de clic.'),
  op('rea', 'Reactivar indicadores', 'Indicadores', reactivar, 'Lo contrario: vuelve a la forma original.'),
  op('ext', 'Extraer indicadores', 'Indicadores', extraerIndicadores, 'Busca URL, dominios, IP, correos y hashes.'),
  op('sha', 'SHA-256', 'Indicadores', (t) => sha256(t), 'Huella del texto. No se puede revertir.'),
]

export const operacionPorId = Object.fromEntries(operaciones.map((o) => [o.id, o]))

/* Aplica una receta y devuelve el resultado de cada paso. Se detiene en el primer error. */
export function cocinar(texto, receta) {
  let actual = texto
  const pasos = []
  for (const id of receta) {
    try {
      actual = operacionPorId[id].f(actual)
      pasos.push({ id, salida: actual })
    } catch (err) {
      pasos.push({ id, error: err.message })
      return { salida: '', error: err.message, pasos }
    }
  }
  return { salida: actual, pasos }
}
