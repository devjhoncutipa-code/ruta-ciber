import { Download } from 'lucide-react'
import { usarInstalar } from './instalar.js'

/* Instalar como app: con un botón si el navegador lo permite; si no, con los pasos de cada teléfono. */
export function Llevar() {
  const { puede, ios, puesta, instala } = usarInstalar()
  if (puesta) return <p>Ya la tienes instalada. Funciona también sin conexión.</p>
  if (puede) return <><p>Ocupa poco, abre a pantalla completa y funciona sin conexión.</p><button type="button" className="boton grande" onClick={instala}><Download size={20} aria-hidden="true" />Instalar Ruta Ciber</button></>
  return (
    <dl className="pasos-app">
      {!ios && <div><dt>Android, con Chrome</dt><dd>Abre el menú ⋮ y toca «Agregar a la pantalla principal».</dd></div>}
      <div><dt>iPhone, con Safari</dt><dd>Toca Compartir y luego «Agregar a inicio».</dd></div>
      {!ios && <div><dt>PC, con Chrome o Edge</dt><dd>Toca el icono de instalar, al final de la barra de direcciones.</dd></div>}
    </dl>
  )
}
