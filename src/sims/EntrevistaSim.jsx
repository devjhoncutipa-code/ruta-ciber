import { useEffect, useRef, useState } from 'react'
import { Mic, Square, ArrowRight } from 'lucide-react'
import banco from 'virtual:banco'
import { cambiar, guardarMarca, obtener } from '../ui/almacen.js'
import { leccionPorClave } from '../ui/contenido.js'
import { Html, Avance } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'

const TIPOS = [
  ['mixta', 'Mixta', 'Como una entrevista real: de todo un poco.', () => true],
  ['tecnica', 'Técnica', 'Redes, seguridad, sistemas y SOC.', (b) => b.area !== 'conductual'],
  ['personal', 'Personal', 'Motivación, trabajo en equipo y situaciones.', (b) => b.area === 'conductual'],
  ['repasar', 'Lo que me falta', 'Solo las que marcaste por repasar.', (b, m) => m[b.id] === 'repasar'],
]
function armar(tipo, n) {
  const f = TIPOS.find((t) => t[0] === tipo)[3]
  const l = banco.filter((b) => f(b, obtener().banco))
  if (tipo !== 'mixta') return barajar(l).slice(0, n)
  /* Reparte por áreas, empieza con una personal y sube de dificultad. */
  const por = barajar([...new Set(l.map((b) => b.area))]).map((a) => barajar(l.filter((b) => b.area === a)))
  const r = []
  for (let i = 0; r.length < n; i++) for (const p of por) if (p[i] && r.length < n) r.push(p[i])
  const o = { basico: 0, medio: 1, avanzado: 2 }
  return r.sort((a, b) => (b.area === 'conductual') - (a.area === 'conductual') || o[a.nivel] - o[b.nivel])
}
const reloj = (s) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`

/* La grabación se queda en memoria y se descarta al pasar de pregunta. */
function usarGrabadora() {
  const [estado, pon] = useState('no')
  const [url, ponU] = useState(null)
  const g = useRef(null)
  const vivo = useRef(true)
  const suelta = () => { g.current?.stream.getTracks().forEach((t) => t.stop()) }
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; suelta() } }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return {
    estado, url,
    hay: typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia,
    async empieza() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!vivo.current) return s.getTracks().forEach((t) => t.stop())
        const m = new MediaRecorder(s)
        const partes = []
        m.ondataavailable = (e) => partes.push(e.data)
        m.onstop = () => { suelta(); if (vivo.current) { ponU(URL.createObjectURL(new Blob(partes, { type: m.mimeType }))); pon('lista') } }
        g.current = m
        m.start()
        pon('graba')
      } catch {
        pon('negado')
      }
    },
    para() { if (g.current?.state === 'recording') g.current.stop() },
  }
}

function Turno({ b, seg, num, n, sigue }) {
  const [fase, pon] = useState('piensa')
  const [t, ponT] = useState(seg)
  const [notas, ponN] = useState('')
  const [mar, ponM] = useState([])
  const g = usarGrabadora()
  useEffect(() => {
    if (fase !== 'habla') return
    const f = Date.now() + seg * 1000
    const i = setInterval(() => ponT(Math.ceil((f - Date.now()) / 1000)), 250)
    return () => clearInterval(i)
  }, [fase])
  const acaba = () => { g.para(); pon('compara'); scrollTo(0, 0) }
  return (
    <div className="angosta">
      <div className="serie-cab"><Avance v={num - (fase === 'compara' ? 0 : 1)} de={n} /><span>{num} de {n}</span></div>
      <p className="tenue">{b.areaNombre}</p>
      <h2 className="consigna grande">{b.q}</h2>
      {fase === 'piensa' && <><p>Ordena tu idea y responde en voz alta, como si tuvieras a la persona enfrente. Tienes {reloj(seg)}.</p>
        <div className="botones"><button type="button" className="boton grande" onClick={() => pon('habla')}>Responder</button>{g.hay && <button type="button" className="boton suave grande" onClick={async () => { await g.empieza(); pon('habla') }}><Mic size={18} aria-hidden="true" />Responder y grabarme</button>}</div>
        <p className="tenue">El audio no sale de tu dispositivo y se descarta al pasar de pregunta.</p></>}
      {fase === 'habla' && <><p className="cuenta-atras" role="timer" data-tarde={t < 0 || undefined}>{t < 0 ? `+${reloj(t)}` : reloj(t)}</p>
        {t < 0 && <p>Te pasaste del tiempo. Cierra la idea.</p>}
        {g.estado === 'graba' && <p className="grabando"><Mic size={18} aria-hidden="true" />Grabando</p>}{g.estado === 'negado' && <p className="aviso">Sin permiso para el micrófono. Sigue sin grabar.</p>}
        <label className="rotulo">Notas (opcional)<textarea className="campo" rows={4} value={notas} onChange={(e) => ponN(e.target.value)} /></label>
        <button type="button" className="boton grande" onClick={acaba}><Square size={16} aria-hidden="true" />Terminé</button></>}
      {fase === 'compara' && <>
        {g.url && <audio controls src={g.url} aria-label="Tu respuesta" />}
        {notas && <div className="tus-notas"><h3>Tus notas</h3><p>{notas}</p></div>}
        <fieldset className="grupo"><legend>¿Qué mencionaste?</legend>{b.claves.map((c, i) => <label key={i} className="radio"><input type="checkbox" checked={mar.includes(i)} onChange={() => ponM(mar.includes(i) ? mar.filter((x) => x !== i) : [...mar, i])} /><Html como="span" de={c} /></label>)}</fieldset>
        <h3>Una buena respuesta</h3><Html className="prosa chica" de={b.html} />
        <button type="button" className="boton grande" onClick={() => sigue(mar.length / b.claves.length)}>{num === n ? 'Ver resultado' : 'Siguiente pregunta'}<ArrowRight size={18} aria-hidden="true" /></button>
      </>}
    </div>
  )
}
export default function EntrevistaSim() {
  const [tipo, ponT] = useState('mixta')
  const [n, ponN] = useState(5)
  const [seg, ponS] = useState(90)
  const [q, pon] = useState(null)
  const [r, ponR] = useState([])
  const posibles = banco.filter((b) => TIPOS.find((t) => t[0] === tipo)[3](b, obtener().banco)).length
  if (q && r.length < q.length) {
    const b = q[r.length]
    return <Turno key={b.id} b={b} seg={seg} num={r.length + 1} n={q.length} sigue={(v) => {
      const l = [...r, v]
      ponR(l)
      cambiar((e) => ({ banco: { ...e.banco, [b.id]: v >= 0.75 ? 'bien' : 'repasar' } }))
      if (l.length === q.length) guardarMarca('entrevista', (l.reduce((a, x) => a + x, 0) / l.length) * 100)
      scrollTo(0, 0)
    }} />
  }
  if (q) {
    const m = Math.round((r.reduce((a, x) => a + x, 0) / r.length) * 100)
    const flojas = q.filter((_, i) => r[i] < 0.75)
    return <section className="resultado angosta"><p className="resultado-n"><strong>{m} %</strong> de las ideas clave</p><p>{m >= 70 ? 'Respondes con sustancia. Ahora cuida el orden y la brevedad.' : 'Conoces parte del tema. Relee, y vuelve a decirlo con tus palabras.'}</p>
      {flojas.length > 0 && <><h2>Vuelve a practicar</h2><ul>{flojas.map((b) => <li key={b.id}>{b.q}{b.leccion && <> <a href={`#/tema/${b.leccion}`}>{leccionPorClave[b.leccion].titulo}</a></>}</li>)}</ul></>}
      <button type="button" className="boton" onClick={() => { pon(null); ponR([]) }}>Otra entrevista</button></section>
  }
  return (
    <div className="angosta">
      <fieldset className="grupo"><legend>Tipo</legend>{TIPOS.map(([id, t, d]) => <label key={id} className="radio"><input type="radio" name="tipo" checked={tipo === id} onChange={() => ponT(id)} /><span>{t}<small>{d}</small></span></label>)}</fieldset>
      <fieldset className="grupo"><legend>Preguntas</legend><div className="chips">{[3, 5, 8, 12].map((x) => <button type="button" key={x} aria-pressed={n === x} onClick={() => ponN(x)}>{x}</button>)}</div></fieldset>
      <fieldset className="grupo"><legend>Tiempo por respuesta</legend><div className="chips">{[60, 90, 120].map((x) => <button type="button" key={x} aria-pressed={seg === x} onClick={() => ponS(x)}>{reloj(x)}</button>)}</div></fieldset>
      <button type="button" className="boton grande" disabled={!posibles} onClick={() => { pon(armar(tipo, n)); ponR([]); scrollTo(0, 0) }}>{posibles ? 'Empezar' : 'Aún no marcaste preguntas por repasar'}</button>
    </div>
  )
}
