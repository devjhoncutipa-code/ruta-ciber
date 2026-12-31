/* Cálculo de subredes IPv4, explicación paso a paso y generador de ejercicios. */

export const ipANumero = (ip) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0)
export const numeroAIp = (n) => [24, 16, 8, 0].map((d) => Math.floor(n / 2 ** d) % 256).join('.')

export const ipValida = (ip) => /^(\d{1,3})(\.\d{1,3}){3}$/.test(ip) && ip.split('.').every((o) => Number(o) <= 255 && String(Number(o)) === o)

export const prefijoAMascara = (p) => numeroAIp(p === 0 ? 0 : 2 ** 32 - 2 ** (32 - p))
export const comodin = (p) => numeroAIp(2 ** (32 - p) - 1)

export function mascaraAPrefijo(m) {
  if (!ipValida(m)) return null
  const bits = ipANumero(m).toString(2).padStart(32, '0')
  return /^1*0*$/.test(bits) ? bits.lastIndexOf('1') + 1 : null
}

export const equiposUtiles = (p) => (p === 32 ? 1 : p === 31 ? 2 : 2 ** (32 - p) - 2)

const RANGOS = [
  ['0.0.0.0', 8, 'Reservada', 'Significa «esta red» o ninguna dirección.'],
  ['10.0.0.0', 8, 'Privada', 'Uso interno. Sale a internet con NAT.'],
  ['100.64.0.0', 10, 'Compartida del operador', 'NAT del proveedor de internet (CGNAT).'],
  ['127.0.0.0', 8, 'Local', 'El propio equipo.'],
  ['169.254.0.0', 16, 'Autoasignada', 'El equipo no recibió respuesta de DHCP.'],
  ['172.16.0.0', 12, 'Privada', 'Uso interno. Llega hasta 172.31.255.255.'],
  ['192.0.2.0', 24, 'Documentación', 'Reservada para ejemplos.'],
  ['192.168.0.0', 16, 'Privada', 'Uso interno. La más común en casas y oficinas.'],
  ['198.51.100.0', 24, 'Documentación', 'Reservada para ejemplos.'],
  ['203.0.113.0', 24, 'Documentación', 'Reservada para ejemplos.'],
  ['224.0.0.0', 4, 'Multidifusión', 'Un origen hacia un grupo de equipos.'],
  ['240.0.0.0', 4, 'Reservada', 'Sin uso asignado. 255.255.255.255 es la difusión local.'],
]

const tamano = (p) => 2 ** (32 - p)
const redDe = (n, p) => Math.floor(n / tamano(p)) * tamano(p)

export function tipoDeIp(ip) {
  const n = ipANumero(ip)
  const r = RANGOS.find(([base, p]) => redDe(n, p) === ipANumero(base))
  return r ? { tipo: r[2], nota: r[3] } : { tipo: 'Pública', nota: 'Se puede alcanzar desde internet.' }
}

export function analizar(ip, p) {
  const n = ipANumero(ip)
  const red = redDe(n, p)
  const difusion = red + tamano(p) - 1
  const octeto = p === 0 ? 0 : Math.ceil(p / 8) - 1
  return {
    ip,
    prefijo: p,
    mascara: prefijoAMascara(p),
    comodin: comodin(p),
    red: numeroAIp(red),
    difusion: numeroAIp(difusion),
    primera: numeroAIp(p >= 31 ? red : red + 1),
    ultima: numeroAIp(p >= 31 ? difusion : difusion - 1),
    total: tamano(p),
    utiles: equiposUtiles(p),
    octeto,
    salto: 2 ** ((8 - (p % 8)) % 8),
    ...tipoDeIp(ip),
  }
}

/* Acepta 10.0.0.1/24, 10.0.0.1 255.255.255.0 y 10.0.0.1 (supone /24). */
export function leerCidr(texto) {
  const t = texto.trim().replace(/\s*\/\s*/, '/').replace(/\s+/g, ' ')
  if (!t) return { error: 'Escribe una dirección, por ejemplo 192.168.10.70/26' }
  const [ip, resto] = t.split(/[/ ]/)
  if (!ipValida(ip)) {
    const mayor = ip.split('.').find((o) => Number(o) > 255)
    if (mayor) return { error: `${mayor} no es válido: cada número va de 0 a 255` }
    return { error: 'Una IPv4 son cuatro números separados por puntos' }
  }
  if (resto === undefined || resto === '') return { ip, prefijo: 24, supuesto: true }
  if (resto.includes('.')) {
    const p = mascaraAPrefijo(resto)
    return p === null ? { error: `${resto} no es una máscara válida: los unos deben ir seguidos` } : { ip, prefijo: p }
  }
  const p = Number(resto)
  if (!/^\d+$/.test(resto) || p > 32) return { error: 'El prefijo va de /0 a /32' }
  return { ip, prefijo: p }
}

export const mismaRed = (a, b, p) => redDe(ipANumero(a), p) === redDe(ipANumero(b), p)

export function dividir(ip, p, nuevo, max = 64) {
  if (nuevo < p) return []
  const base = redDe(ipANumero(ip), p)
  const cuantas = 2 ** (nuevo - p)
  return Array.from({ length: Math.min(cuantas, max) }, (_, i) => analizar(numeroAIp(base + i * tamano(nuevo)), nuevo))
}

export const prefijoPara = (equipos) => {
  let p = 30
  while (p > 0 && equiposUtiles(p) < equipos) p--
  return p
}

/* VLSM: reparte de mayor a menor. */
export function vlsm(ip, p, necesidades) {
  let cursor = redDe(ipANumero(ip), p)
  const fin = cursor + tamano(p)
  const salida = []
  for (const x of [...necesidades].sort((a, b) => b.equipos - a.equipos)) {
    const pf = prefijoPara(x.equipos)
    if (cursor + tamano(pf) > fin) return { error: `No queda espacio para ${x.nombre}`, salida }
    salida.push({ ...x, ...analizar(numeroAIp(cursor), pf) })
    cursor += tamano(pf)
  }
  return { salida, libres: fin - cursor }
}

const ORDINAL = ['primer', 'segundo', 'tercer', 'cuarto']

/* Los pasos que haría una persona con papel y lápiz. */
export function explicar(ip, p) {
  const a = analizar(ip, p)
  if (p === 32) return ['Un /32 es una sola dirección: no hay nada que calcular.']
  const bits = 32 - p
  const pasos = []
  if (p % 8 === 0) {
    const fijos = p / 8
    pasos.push(`/${p} termina justo en el límite de un octeto: los primeros ${fijos} son de red y el resto, de equipos.`)
    pasos.push(`Red: pon en 0 los octetos de equipo → ${a.red}`)
    pasos.push(`Difusión: ponlos en 255 → ${a.difusion}`)
  } else {
    const oct = Number(ip.split('.')[a.octeto])
    const inicio = Math.floor(oct / a.salto) * a.salto
    const valorMascara = 256 - a.salto
    pasos.push(`/${p} es la máscara ${a.mascara}. El ${ORDINAL[a.octeto]} octeto es el que se parte.`)
    pasos.push(`Salto: 256 − ${valorMascara} = ${a.salto}. Las redes empiezan en múltiplos de ${a.salto}.`)
    pasos.push(`El octeto vale ${oct}. El múltiplo de ${a.salto} más cercano sin pasarse es ${inicio} → red ${a.red}`)
    pasos.push(`La siguiente red empieza en ${inicio + a.salto}, así que la difusión es la dirección anterior → ${a.difusion}`)
  }
  pasos.push(
    p === 31
      ? 'Un /31 tiene 2 direcciones y ambas se usan en enlaces punto a punto.'
      : `Equipos: 2^${bits} − 2 = ${a.utiles.toLocaleString('es-PE')}. Se restan la red y la difusión.`,
  )
  return pasos
}

const ipAzar = (azar) => {
  const f = azar.entero(0, 2)
  if (f === 0) return `10.${azar.entero(0, 254)}.${azar.entero(0, 254)}.${azar.entero(1, 254)}`
  if (f === 1) return `172.${azar.entero(16, 31)}.${azar.entero(0, 254)}.${azar.entero(1, 254)}`
  return `192.168.${azar.entero(0, 254)}.${azar.entero(1, 254)}`
}

const PREFIJOS = { 1: [24, 30], 2: [17, 30], 3: [9, 30] }

const FORMAS = {
  red(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    const ip = ipAzar(az)
    return { q: `¿Cuál es la dirección de red de ${ip}/${p}?`, r: analizar(ip, p).red, forma: 'ip', pasos: explicar(ip, p) }
  },
  difusion(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    const ip = ipAzar(az)
    return { q: `¿Cuál es la dirección de difusión de ${ip}/${p}?`, r: analizar(ip, p).difusion, forma: 'ip', pasos: explicar(ip, p) }
  },
  ultima(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    const ip = ipAzar(az)
    const a = analizar(ip, p)
    return { q: `¿Cuál es la última dirección utilizable en la red de ${ip}/${p}?`, r: a.ultima, forma: 'ip', pasos: [...explicar(ip, p), `Última utilizable: una menos que la difusión → ${a.ultima}`] }
  },
  equipos(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    return { q: `¿Cuántos equipos caben en una red /${p}?`, r: String(equiposUtiles(p)), forma: 'numero', pasos: [`Quedan 32 − ${p} = ${32 - p} bits para equipos.`, `2^${32 - p} = ${2 ** (32 - p)}. Menos red y difusión: ${equiposUtiles(p)}.`] }
  },
  mascara(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    const llenos = Math.floor(p / 8)
    const resto = p % 8
    return {
      q: `Escribe la máscara de /${p}`,
      r: prefijoAMascara(p),
      forma: 'ip',
      pasos: [
        `/${p} son ${p} unos seguidos: ${llenos} octeto${llenos === 1 ? '' : 's'} completo${llenos === 1 ? '' : 's'} (255)${resto ? ` y ${resto} bit${resto === 1 ? "" : "s"} más.` : '.'}`,
        ...(resto ? [`${resto === 1 ? "1 bit encendido desde la izquierda suma" : resto + " bits encendidos desde la izquierda suman"} ${256 - 2 ** (8 - resto)}.`] : []),
        `Resultado: ${prefijoAMascara(p)}`,
      ],
    }
  },
  prefijo(az, niv) {
    const n = niv === 1 ? az.entero(3, 120) : niv === 2 ? az.entero(20, 900) : az.entero(200, 9000)
    const p = prefijoPara(n)
    return {
      q: `Necesitas una red para ${n} equipos. ¿Cuál es el prefijo más ajustado?`,
      r: `/${p}`,
      forma: 'prefijo',
      pasos: [`Busca la potencia de 2 que cubra ${n} + 2: es ${2 ** (32 - p)}, o sea 2^${32 - p}.`, `32 − ${32 - p} = /${p}, con ${equiposUtiles(p)} equipos.`, `Un /${p + 1} solo da ${equiposUtiles(p + 1)} y no alcanza.`],
    }
  },
  comodin(az, niv) {
    const p = az.entero(...PREFIJOS[niv])
    return { q: `Para una ACL de Cisco: ¿cuál es la wildcard de /${p}?`, r: comodin(p), forma: 'ip', pasos: [`La máscara de /${p} es ${prefijoAMascara(p)}.`, `Resta cada octeto de 255 → ${comodin(p)}`] }
  },
  misma(az, niv) {
    const p = az.entero(...(niv === 1 ? [25, 29] : PREFIJOS[niv]))
    const a = ipAzar(az)
    const base = ipANumero(analizar(a, p).red)
    const dentro = az.probable(0.5)
    const lejos = dentro ? base + az.entero(1, Math.max(1, tamano(p) - 2)) : base + tamano(p) + az.entero(1, Math.max(1, tamano(p) - 2))
    const b = numeroAIp(Math.min(lejos, 2 ** 32 - 2))
    const si = mismaRed(a, b, p)
    const x = analizar(a, p)
    return {
      q: `Con máscara /${p}, ¿${a} y ${b} están en la misma red?`,
      r: si ? 'Sí' : 'No',
      forma: 'sino',
      pasos: [`La red de ${a} va de ${x.red} a ${x.difusion}.`, si ? `${b} está dentro: se comunican sin router.` : `${b} queda fuera: necesitan pasar por un router.`],
    }
  },
  caben(az, niv) {
    const p = az.entero(niv === 1 ? 24 : 16, 26)
    const d = az.entero(1, Math.min(4, 30 - p))
    return { q: `¿Cuántas redes /${p + d} salen de una /${p}?`, r: String(2 ** d), forma: 'numero', pasos: [`Tomas prestados ${p + d} − ${p} = ${d} bit${d === 1 ? '' : 's'}.`, `2^${d} = ${2 ** d} redes, cada una con ${equiposUtiles(p + d)} equipos.`] }
  },
}

export const formasSubred = Object.keys(FORMAS)

export function ejercicio(azar, nivel = 1, forma) {
  const cual = forma || azar.elegir(formasSubred)
  return { id: cual, nivel, ...FORMAS[cual](azar, nivel) }
}

/* Tolera espacios, la barra del prefijo y separadores de miles. */
export function corregir(ej, texto) {
  const limpio = String(texto).trim().toLowerCase()
  if (ej.forma === 'numero') return limpio.replace(/[\s.,]/g, '') === ej.r
  if (ej.forma === 'prefijo') return `/${limpio.replace(/^\//, '')}` === ej.r
  if (ej.forma === 'sino') return limpio.normalize('NFD').replace(/[\u0300-\u036f]/g, '') === ej.r.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return limpio.replace(/\s/g, '') === ej.r
}

export function retoVlsm(azar) {
  const base = `10.${azar.entero(1, 200)}.${azar.entero(0, 254)}.0`
  const nombres = azar.barajar(['Usuarios', 'Servidores', 'Cámaras', 'Invitados', 'Gestión'])
  const equipos = [azar.entero(61, 118), azar.entero(27, 58), azar.entero(11, 26), 2]
  const necesidades = [...equipos.slice(0, 3).map((e, i) => ({ nombre: nombres[i], equipos: e })), { nombre: 'Enlace WAN', equipos: 2 }]
  return { base, prefijo: 24, necesidades: azar.barajar(necesidades), solucion: vlsm(base, 24, necesidades).salida }
}
