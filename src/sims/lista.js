import { Siren, DatabaseZap, Mail, GitBranch, SquareTerminal, Network, Radar, BrickWall, Binary, Calculator, Route, Timer, ScanSearch, Mic, ClipboardCheck } from 'lucide-react'
const s = (id, n, d, icono, total) => ({ id, n, d, icono, total })
export const sims = [
  s('soc', 'Consola SOC', '14 alertas: lee la evidencia, decide y recibe tu evaluación de turno.', Siren),
  s('siem', 'Laboratorio SIEM', '24 búsquedas sobre un día de registros, en SPL o KQL.', DatabaseZap, 24),
  s('incidente', 'Incidentes', '3 casos en los que cada decisión cambia lo que sigue.', GitBranch, 3),
  s('phishing', 'Correo sospechoso', '8 correos con cabeceras completas: ¿reales o trampa?', Mail),
  s('ataques', '¿Qué ataque es?', '20 fragmentos de registro para reconocer de un vistazo.', ScanSearch),
  s('terminal', 'Terminal Linux', 'Investiga un servidor comprometido con comandos reales.', SquareTerminal, 14),
  s('paquetes', 'Análisis de paquetes', '6 capturas con filtros como los de Wireshark.', Radar, 6),
  s('cisco', 'Switch Cisco', 'Configura VLAN, SSH, puertos y ACL en una consola IOS.', Network, 7),
  s('firewall', 'Políticas de firewall', '5 casos de FortiGate: ordena, corrige y prueba el tráfico.', BrickWall, 5),
  s('decodificador', 'Decodificador', '8 retos con Base64, hexadecimal, URL y más.', Binary, 8),
  s('subredes', 'Subredes', 'Ejercicios sin fin con la solución paso a paso, y VLSM.', Calculator),
  s('viaje', 'Viaje de un paquete', '3 recorridos: mira qué cabecera cambia en cada salto.', Route, 3),
  s('sprint', 'Sprint', '60 segundos de puertos, eventos, siglas o capas OSI.', Timer),
  s('examen', 'Examen', 'Preguntas mezcladas de las categorías que elijas.', ClipboardCheck),
  s('entrevista', 'Entrevista simulada', 'Responde en voz alta contra el reloj y compárate.', Mic),
]
export const simPorId = Object.fromEntries(sims.map((x) => [x.id, x]))
export const gruposSims = [
  { n: 'Trabaja como analista', corto: 'Analista', d: 'Alertas, registros y correos, como en un turno de SOC.', ids: ['soc', 'siem', 'incidente', 'phishing', 'ataques'] },
  { n: 'Manos a la consola', corto: 'Consola', d: 'Escribe comandos, filtra tráfico y corrige configuraciones.', ids: ['terminal', 'paquetes', 'cisco', 'firewall', 'decodificador'] },
  { n: 'Redes', corto: 'Redes', d: 'Calcula subredes y sigue un paquete salto a salto.', ids: ['subredes', 'viaje'] },
  { n: 'Ponte a prueba', corto: 'Pruebas', d: 'Mide cuánto recuerdas, con tiempo o en voz alta.', ids: ['sprint', 'examen', 'entrevista'] },
]
