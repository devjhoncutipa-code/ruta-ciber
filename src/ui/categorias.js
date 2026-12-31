/* Iconos y relaciones entre categorías, lecciones, simuladores y mazos. */
import {
  Network, ShieldCheck, MonitorCog, Radar, Wrench, MessagesSquare,
  Router, Layers, Package, ArrowLeftRight, MapPin, Calculator, Globe, Cable, Waypoints, BookOpen, Lock, DoorOpen, KeyRound, Wifi, Stethoscope,
  Scale, FileKey, Fingerprint, Bug, MailWarning, Asterisk, Unplug, Globe2, Shield, ScanLine, Cloud, Gavel,
  Terminal, ScrollText, AppWindow, ListTree, Eye, Building2,
  Users, ListFilter, DatabaseZap, Search, FileSearch, BellRing, Bot, Grid3x3, Siren, ClipboardList, Telescope, Microscope, NotebookPen,
  Map as Mapa, Activity, Crosshair, Boxes, ShieldAlert, BrickWall, Server, FlaskConical,
  Briefcase, Route, FileUser, Mic, Puzzle, Award, HelpCircle, CalendarCheck,
  Hash, CaseSensitive, Lightbulb,
} from 'lucide-react'

export const iconoLinea = { redes: Network, fundamentos: ShieldCheck, sistemas: MonitorCog, soc: Radar, herramientas: Wrench, entrevista: MessagesSquare }
export const cortoLinea = { redes: 'Redes', fundamentos: 'Seguridad', sistemas: 'Sistemas', soc: 'SOC y SIEM', herramientas: 'Herramientas', entrevista: 'Entrevista' }

export const iconoLeccion = {
  'redes/que-es-una-red': Router, 'redes/modelo-osi': Layers, 'redes/tcp-ip': Package, 'redes/tcp-udp': ArrowLeftRight, 'redes/ipv4': MapPin, 'redes/subredes': Calculator, 'redes/ipv6': Globe, 'redes/switching': Cable, 'redes/enrutamiento-nat': Waypoints, 'redes/dns-dhcp': BookOpen, 'redes/http-tls': Lock, 'redes/puertos': DoorOpen, 'redes/vpn': KeyRound, 'redes/wifi': Wifi, 'redes/diagnostico': Stethoscope,
  'fundamentos/cia-riesgo': Scale, 'fundamentos/criptografia': FileKey, 'fundamentos/identidad': Fingerprint, 'fundamentos/malware': Bug, 'fundamentos/ingenieria-social': MailWarning, 'fundamentos/ataques-contrasenas': Asterisk, 'fundamentos/ataques-red': Unplug, 'fundamentos/ataques-web': Globe2, 'fundamentos/defensa': Shield, 'fundamentos/vulnerabilidades': ScanLine, 'fundamentos/nube': Cloud, 'fundamentos/normas': Gavel,
  'sistemas/linux-base': Terminal, 'sistemas/linux-registros': ScrollText, 'sistemas/windows-base': AppWindow, 'sistemas/windows-eventos': ListTree, 'sistemas/sysmon-powershell': Eye, 'sistemas/active-directory': Building2,
  'soc/que-es-un-soc': Users, 'soc/triaje': ListFilter, 'soc/siem': DatabaseZap, 'soc/spl': Search, 'soc/kql': FileSearch, 'soc/reglas': BellRing, 'soc/edr-soar': Bot, 'soc/mitre-attack': Grid3x3, 'soc/respuesta-incidentes': Siren, 'soc/playbooks': ClipboardList, 'soc/inteligencia-osint': Telescope, 'soc/forense': Microscope, 'soc/documentar': NotebookPen,
  'herramientas/mapa': Mapa, 'herramientas/wireshark': Activity, 'herramientas/nmap': Crosshair, 'herramientas/productos-siem': Boxes, 'herramientas/ids-suricata-zeek': ShieldAlert, 'herramientas/fortigate': BrickWall, 'herramientas/cisco': Server, 'herramientas/laboratorio': FlaskConical,
  'entrevista/que-piden': Briefcase, 'entrevista/proceso': Route, 'entrevista/cv-portafolio': FileUser, 'entrevista/presentarte': Mic, 'entrevista/casos-tecnicos': Puzzle, 'entrevista/certificaciones': Award, 'entrevista/preguntas-para-ellos': HelpCircle, 'entrevista/plan-final': CalendarCheck,
}
export const iconoMazo = { puertos: DoorOpen, eventos: ListTree, siglas: CaseSensitive, osi: Layers, attack: Grid3x3, http: Hash, conceptos: Lightbulb }
export const lineaMazo = { puertos: 'redes', eventos: 'sistemas', siglas: 'fundamentos', osi: 'redes', attack: 'soc', http: 'redes', conceptos: 'entrevista' }

export const simsDeLinea = {
  redes: ['subredes', 'viaje', 'paquetes', 'cisco'],
  fundamentos: ['phishing', 'ataques', 'decodificador', 'firewall'],
  sistemas: ['terminal', 'siem', 'soc'],
  soc: ['soc', 'siem', 'incidente', 'phishing', 'ataques'],
  herramientas: ['paquetes', 'firewall', 'cisco', 'siem', 'terminal', 'decodificador'],
  entrevista: ['entrevista', 'examen', 'sprint'],
}
/* El simulador que mejor practica cada lección. Sin entrada, no se sugiere ninguno. */
export const simDeLeccion = {
  'redes/modelo-osi': 'sprint', 'redes/tcp-ip': 'viaje', 'redes/tcp-udp': 'paquetes', 'redes/ipv4': 'subredes', 'redes/subredes': 'subredes', 'redes/switching': 'cisco', 'redes/enrutamiento-nat': 'viaje', 'redes/dns-dhcp': 'paquetes', 'redes/http-tls': 'paquetes', 'redes/puertos': 'sprint', 'redes/diagnostico': 'viaje',
  'fundamentos/criptografia': 'decodificador', 'fundamentos/malware': 'ataques', 'fundamentos/ingenieria-social': 'phishing', 'fundamentos/ataques-contrasenas': 'ataques', 'fundamentos/ataques-red': 'ataques', 'fundamentos/ataques-web': 'ataques', 'fundamentos/defensa': 'firewall',
  'sistemas/linux-base': 'terminal', 'sistemas/linux-registros': 'terminal', 'sistemas/windows-eventos': 'siem', 'sistemas/sysmon-powershell': 'siem', 'sistemas/active-directory': 'soc',
  'soc/que-es-un-soc': 'soc', 'soc/triaje': 'soc', 'soc/siem': 'siem', 'soc/spl': 'siem', 'soc/kql': 'siem', 'soc/reglas': 'siem', 'soc/mitre-attack': 'ataques', 'soc/respuesta-incidentes': 'incidente', 'soc/playbooks': 'incidente', 'soc/inteligencia-osint': 'decodificador', 'soc/forense': 'terminal', 'soc/documentar': 'soc',
  'herramientas/wireshark': 'paquetes', 'herramientas/productos-siem': 'siem', 'herramientas/ids-suricata-zeek': 'ataques', 'herramientas/fortigate': 'firewall', 'herramientas/cisco': 'cisco',
  'entrevista/proceso': 'entrevista', 'entrevista/presentarte': 'entrevista', 'entrevista/casos-tecnicos': 'soc', 'entrevista/plan-final': 'examen',
}
export const lineaSim = { soc: 'soc', siem: 'soc', incidente: 'soc', phishing: 'fundamentos', ataques: 'fundamentos', terminal: 'sistemas', paquetes: 'herramientas', cisco: 'herramientas', firewall: 'herramientas', decodificador: 'herramientas', subredes: 'redes', viaje: 'redes', sprint: 'entrevista', examen: 'entrevista', entrevista: 'entrevista' }
