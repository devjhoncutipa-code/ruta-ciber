import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Llevar } from '../ui/llevar.jsx'
import { Pagina, Pestanas } from '../ui/piezas.jsx'
import { ElegirTema, ElegirAcento } from '../ui/apariencia.jsx'
import { usar, cambiar, obtener, reemplazar, aplicarTema, dia } from '../ui/almacen.js'

export default function Ajustes() {
  const { letra } = usar((e) => e)
  const [borra, ponB] = useState(false)
  const f = useRef(null)
  const exportar = () => {
    const u = URL.createObjectURL(new Blob([JSON.stringify(obtener(), null, 1)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: u, download: `ruta-ciber-${dia()}.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(u), 2000)
    toast.success('Archivo guardado en tus descargas.')
  }
  const importar = async (e) => {
    const x = e.target.files[0]
    e.target.value = ''
    if (!x) return
    try {
      const d = JSON.parse(await x.text())
      if (!d || d.v !== 1 || typeof d.leidas !== 'object') throw 0
      reemplazar(d)
      aplicarTema()
      toast.success('Progreso cargado.')
    } catch {
      toast.error('Ese archivo no es una copia de Ruta Ciber.')
    }
  }
  return (
    <Pagina titulo="Ajustes">
      <div className="ajustes">
      <section><h2>Tema</h2><ElegirTema /></section>
      <section><h2>Color de botones y detalles</h2><ElegirAcento /></section>
      <section><h2>Tamaño del texto</h2><Pestanas etiqueta="Tamaño" valor={letra} cambia={(l) => cambiar({ letra: l })} ops={[['normal', 'Normal'], ['grande', 'Grande'], ['mayor', 'Muy grande']]} /></section>
      <section><h2>Tu progreso</h2><p>Se guarda solo en este navegador. Expórtalo para llevarlo a otro dispositivo o por si borras los datos del navegador.</p>
        <div className="botones"><button type="button" className="boton" onClick={exportar}>Exportar</button><button type="button" className="boton suave" onClick={() => f.current.click()}>Importar</button><input ref={f} type="file" accept="application/json,.json" hidden onChange={importar} /></div>
        {borra ? <div className="botones"><span>Se perderán lecciones, tarjetas y resultados.</span><button type="button" className="boton peligro" onClick={() => { const { tema, letra, acento } = obtener(); reemplazar({ tema, letra, acento }); ponB(false); toast.success('Progreso borrado.') }}>Borrar todo</button><button type="button" className="boton suave" onClick={() => ponB(false)}>Cancelar</button></div> : <button type="button" className="enlace" onClick={() => ponB(true)}>Borrar mi progreso</button>}
        <p><a href="#/progreso">Ver tu progreso y borrar solo una parte</a></p>
      </section>
      <section><h2>Instalar como app</h2><Llevar /></section>
      <section><h2>Sobre los datos</h2><p>Empresas, personas, correos e indicadores son inventados y usan direcciones reservadas para documentación. Practica solo en equipos propios o con permiso por escrito.</p></section>
      </div>
    </Pagina>
  )
}
