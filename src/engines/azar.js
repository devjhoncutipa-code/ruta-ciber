/* Azar con semilla: los simuladores generan siempre los mismos datos si la semilla no cambia. */
export function crearAzar(semilla = 1) {
  let a = typeof semilla === 'string' ? [...semilla].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) : semilla | 0
  const real = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const entero = (min, max) => Math.floor(real() * (max - min + 1)) + min
  const elegir = (lista) => lista[Math.floor(real() * lista.length)]
  const barajar = (lista) => {
    const x = [...lista]
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(real() * (i + 1))
      ;[x[i], x[j]] = [x[j], x[i]]
    }
    return x
  }
  return { real, entero, elegir, barajar, probable: (p) => real() < p }
}

export const azarDelMomento = () => crearAzar((Date.now() ^ (Math.random() * 0x7fffffff)) | 0)

export const barajar = (lista) => azarDelMomento().barajar(lista)

/* Baraja las opciones de una pregunta { op, ok } y devuelve la nueva posición correcta. */
export function barajarOpciones(pregunta, azar = azarDelMomento()) {
  const orden = azar.barajar(pregunta.op.map((_, i) => i))
  return { ...pregunta, op: orden.map((i) => pregunta.op[i]), ok: orden.indexOf(pregunta.ok) }
}
