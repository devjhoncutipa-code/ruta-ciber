import { Popover } from '@base-ui/react/popover'
import { Check, Palette } from 'lucide-react'
import { ACENTOS } from './acentos.js'
import { Pestanas } from './piezas.jsx'
import { usar, cambiar, aplicarTema } from './almacen.js'

const pon = (x) => { cambiar(x); aplicarTema() }
export function ElegirTema() {
  const tema = usar((e) => e.tema)
  return <Pestanas etiqueta="Tema" valor={tema} cambia={(t) => pon({ tema: t })} ops={[['sistema', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']]} />
}
export function ElegirAcento() {
  const acento = usar((e) => e.acento)
  return (
    <div className="acentos" role="group" aria-label="Color">
      {ACENTOS.map(([id, n]) => <button type="button" key={id} aria-pressed={acento === id} onClick={() => pon({ acento: id })}><i data-color={id}>{acento === id && <Check size={18} strokeWidth={3} aria-hidden="true" />}</i>{n}</button>)}
    </div>
  )
}
export function Apariencia() {
  return (
    <Popover.Root>
      <Popover.Trigger className="icono" aria-label="Tema y color" title="Tema y color"><Palette size={22} /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className="flota-p" sideOffset={8} align="end" collisionPadding={12}>
          <Popover.Popup className="flota">
            <Popover.Title className="flota-t">Tema</Popover.Title>
            <ElegirTema />
            <h3 className="flota-t">Color</h3>
            <ElegirAcento />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
