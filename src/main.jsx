import { createRoot } from 'react-dom/client'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/atkinson-hyperlegible-mono'
import './styles/tema.css'
import './styles/base.css'
import './styles/sims.css'
import './styles/biblioteca.css'
import './styles/inicio.css'
import './styles/buscador.css'
import './styles/ancho.css'
import './styles/orden.css'
import './styles/movil.css'
import './styles/taller.css'
import './styles/bloques.css'
import './ui/instalar.js'
import { iniciarToque } from './ui/toque.js'
import App from './App.jsx'
import { aplicarTema } from './ui/almacen.js'

aplicarTema()
createRoot(document.getElementById('root')).render(<App />)
iniciarToque()
