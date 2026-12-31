import { useMemo, useState } from 'react'
import { fragmentos } from '../data/casos/fragmentos.js'
import { tecnicas } from '../data/attack.js'
import { guardarMarca } from '../ui/almacen.js'
import { Serie, Resultado, Pregunta } from '../ui/piezas.jsx'
import { barajar } from '../engines/azar.js'

export default function Ataques() {
  const [v, pon] = useState(0)
  const l = useMemo(() => barajar(fragmentos).slice(0, 10).map((f) => ({ ...f, q: '¿Qué está pasando?', ex: `${f.ex} (${f.tec} ${tecnicas[f.tec]})` })), [v])
  return <Serie key={v} preguntas={l} alTerminar={(r) => guardarMarca('ataques', (r.filter(Boolean).length / r.length) * 100)}
    dibuja={(f, listo) => <div className="angosta"><p className="tenue">{f.src}</p><pre className="registro" tabIndex={0}>{f.log}</pre><Pregunta p={f} alResponder={listo} /></div>}
    final={(r) => <Resultado ok={r.filter(Boolean).length} n={r.length} otra={() => pon(v + 1)}>{r.includes(false) && <><p>Para repasar:</p><ul>{l.filter((_, i) => !r[i]).map((f) => <li key={f.id}><strong>{f.op[0]}.</strong> {f.ex}</li>)}</ul></>}</Resultado>} />
}
