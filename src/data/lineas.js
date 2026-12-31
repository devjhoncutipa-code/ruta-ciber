/* Las seis categorías de la biblioteca. El orden es el recomendado de estudio. */
export const lineas = [
  {
    id: 'redes',
    letra: 'R',
    nombre: 'Redes',
    resumen: 'Cómo viaja un dato: OSI, TCP/IP, subredes, puertos y protocolos.',
  },
  {
    id: 'fundamentos',
    letra: 'F',
    nombre: 'Fundamentos de seguridad',
    resumen: 'Riesgo, criptografía, malware, ataques web y de red, defensa y normas.',
  },
  {
    id: 'sistemas',
    letra: 'S',
    nombre: 'Sistemas',
    resumen: 'Linux, Windows, sus registros y Active Directory.',
  },
  {
    id: 'soc',
    letra: 'C',
    nombre: 'SOC y SIEM',
    resumen: 'SOC, SIEM, consultas, reglas, MITRE ATT&CK y respuesta a incidentes.',
  },
  {
    id: 'herramientas',
    letra: 'H',
    nombre: 'Herramientas',
    resumen: 'Wireshark, Nmap, SIEM, IDS, FortiGate, Cisco y análisis de indicadores.',
  },
  {
    id: 'entrevista',
    letra: 'E',
    nombre: 'Entrevista',
    resumen: 'Qué piden, cómo responder y cómo demostrar lo que sabes.',
  },
]

export const lineaPorId = Object.fromEntries(lineas.map((l) => [l.id, l]))
