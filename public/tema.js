/* Aplica el tema antes de pintar para que no parpadee. */
try {
  var d = document.documentElement, e = {}
  try { e = JSON.parse(localStorage.getItem('ruta-ciber') || '{}') || {} } catch (x) {}
  if (e.tema === 'oscuro' || (e.tema !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches)) {
    d.classList.add('dark')
    document.querySelector('meta[name="theme-color"]').content = '#111113'
  }
  d.dataset.acento = e.acento || 'dorado'
} catch (e) {}
