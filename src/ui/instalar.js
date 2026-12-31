/* Instalación como app. El navegador ofrece el evento solo con HTTPS y si aún no está instalada. */
import { useSyncExternalStore } from 'react'

let evento = null
const oyentes = new Set()
const avisa = () => oyentes.forEach((f) => f())
if (typeof addEventListener === 'function') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); evento = e; avisa() })
  addEventListener('appinstalled', () => { evento = null; avisa() })
}
export const usarInstalar = () => {
  const e = useSyncExternalStore((f) => (oyentes.add(f), () => oyentes.delete(f)), () => evento)
  return {
    puede: !!e,
    puesta: navigator.standalone === true || matchMedia('(display-mode: standalone)').matches,
    /* navigator.standalone solo existe en iPhone y iPad. */
    ios: navigator.standalone === false,
    instala: async () => { const x = evento; evento = null; avisa(); await x?.prompt() },
  }
}
