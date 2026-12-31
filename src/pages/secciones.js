import { DoorOpen, ListTree, SquareTerminal, BookA, Grid3x3, Calculator, Eye, Hash, Wrench, Languages } from 'lucide-react'
const s = (id, n, d, icono, linea) => ({ id, n, d, icono, linea })
export const SECCIONES = [
  s('puertos', 'Puertos', 'Número, servicio y riesgo', DoorOpen, 'redes'),
  s('eventos', 'Eventos', 'Los ID de Windows que importan', ListTree, 'sistemas'),
  s('explicar', 'Qué hace un comando', 'Linux, CMD y PowerShell, con sus opciones', Languages, 'fundamentos'),
  s('comandos', 'Comandos', 'Listos para copiar', SquareTerminal, 'sistemas'),
  s('glosario', 'Glosario', 'Siglas y conceptos', BookA, 'fundamentos'),
  s('attack', 'ATT&CK', 'Tácticas y dónde mirar', Grid3x3, 'soc'),
  s('subred', 'Subredes', 'Calculadora paso a paso', Calculator, 'redes'),
  s('sysmon', 'Sysmon', 'Eventos y para qué sirven', Eye, 'sistemas'),
  s('http', 'HTTP', 'Códigos en una investigación', Hash, 'redes'),
  s('herramientas', 'Herramientas', 'Qué hace cada una', Wrench, 'herramientas'),
]
