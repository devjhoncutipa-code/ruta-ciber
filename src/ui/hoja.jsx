import { Drawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'

/* Panel que sube desde abajo en el celular (se cierra deslizando) y queda centrado en pantallas grandes. */
export function Hoja({ abierta, cambia, titulo, children }) {
  return (
    <Drawer.Root open={abierta} onOpenChange={cambia} swipeDirection="down">
      <Drawer.Portal>
        <Drawer.Backdrop className="hoja-fondo" />
        <Drawer.Viewport className="hoja-marco">
          <Drawer.Popup className="hoja">
            <div className="hoja-asa" aria-hidden="true" />
            <div className="hoja-cab"><Drawer.Title>{titulo}</Drawer.Title><Drawer.Close className="icono" aria-label="Cerrar"><X size={22} /></Drawer.Close></div>
            <Drawer.Content className="hoja-c">{children}</Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
