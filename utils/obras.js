// Fechas de obra (fecha de contrato, acta de inicio): se cargan con <input type="date"> y se guardan
// como medianoche UTC. Hay que leerlas en UTC; en hora local (UTC-3) se corren al día anterior.

export const fechaObra = (valor) => {
  if (!valor) return ''
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? '' : fecha.toLocaleDateString('es-AR', { timeZone: 'UTC' })
}

// Valor AAAA-MM-DD para precargar un <input type="date">.
export const fechaObraParaInput = (valor) => {
  if (!valor) return null
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString().slice(0, 10)
}
