/* Marca lo que el dedo roza, desde el primer contacto. El :active del navegador llega tarde
   en el celular, y en iPhone a veces no llega. El estilo está en movil.css. */
export function iniciarToque() {
  let el = null
  let t = 0
  const quita = () => { el?.removeAttribute('data-toque'); el = null }
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return
    clearTimeout(t)
    quita()
    el = e.target.closest?.('a, button:not(:disabled), summary')
    el?.setAttribute('data-toque', '')
  }, { passive: true })
  /* Un toque muy corto también debe verse. */
  const suelta = () => { clearTimeout(t); t = setTimeout(quita, 140) }
  for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, suelta, { passive: true })
}
