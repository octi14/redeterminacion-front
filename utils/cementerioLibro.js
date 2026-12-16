import { TIPOS_UBICACION, UBICACION_CAMPOS, TIPOS_MOVIMIENTO } from '~/config/cementerioLibro'

const ZONA = 'America/Argentina/Buenos_Aires'

export const formatFechaLibro = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('es-AR', { timeZone: ZONA })
}

export const formatFechaHoraLibro = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleString('es-AR', { timeZone: ZONA, dateStyle: 'short', timeStyle: 'short' })
}

// "2016-04-01T15:00:00.000Z" -> "2016-04-01" (formato de <input type="date">)
export const toInputDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-CA', { timeZone: ZONA })
}

export const tipoMovimientoInfo = (value) => TIPOS_MOVIMIENTO.find((item) => item.value === value) || { text: value, variant: 'secondary' }

export const formatUbicacion = (ubicacion) => {
  if (!ubicacion || !ubicacion.tipo) return ''
  const tipo = (TIPOS_UBICACION.find((item) => item.value === ubicacion.tipo) || {}).text || ubicacion.tipo
  const detalle = UBICACION_CAMPOS
    .filter((campo) => ubicacion[campo.key])
    .map((campo) => `${campo.label} ${ubicacion[campo.key]}`)
  return [tipo, ...detalle].join(' · ')
}

// Datos de una ubicación como lista etiqueta/valor (solo los que tienen valor), con el tipo de sepultura primero.
export const camposUbicacion = (ubicacion) => {
  if (!ubicacion || !ubicacion.tipo) return []
  const tipo = (TIPOS_UBICACION.find((item) => item.value === ubicacion.tipo) || {}).text || ubicacion.tipo
  return [
    { label: 'Tipo de sepultura', value: tipo },
    ...UBICACION_CAMPOS.filter((campo) => ubicacion[campo.key]).map((campo) => ({ label: campo.label, value: ubicacion[campo.key] })),
  ]
}

export const nombreCompleto = (fallecido) => (
  [fallecido && fallecido.apellido, fallecido && fallecido.nombre].filter(Boolean).join(', ')
)

export const emptyUbicacion = () => ({
  tipo: '',
  ...Object.fromEntries(UBICACION_CAMPOS.map((campo) => [campo.key, ''])),
})

export const emptyObito = () => ({
  numeroOrden: '',
  foja: '',
  libretaNumero: '',
  fallecido: { apellido: '', nombre: '', domicilio: '', nacionalidad: '', edad: '', estadoCivil: '' },
  fallecimiento: { fecha: '', causa: '', registroCivilActa: '', facultativo: '' },
  familiarResponsable: { nombre: '', domicilio: '', telefono: '' },
  observaciones: '',
})

// Convierte un óbito del backend al formato de formulario (todos los campos presentes y fechas de input).
export const obitoToForm = (obito) => {
  const base = emptyObito()
  if (!obito) return base
  const pick = (source, template) => Object.fromEntries(
    Object.keys(template).map((key) => [key, source && source[key] !== undefined && source[key] !== null ? source[key] : '']),
  )
  return {
    numeroOrden: obito.numeroOrden ?? '',
    foja: obito.foja ?? '',
    libretaNumero: obito.libretaNumero || '',
    fallecido: pick(obito.fallecido, base.fallecido),
    fallecimiento: { ...pick(obito.fallecimiento, base.fallecimiento), fecha: toInputDate(obito.fallecimiento && obito.fallecimiento.fecha) },
    familiarResponsable: pick(obito.familiarResponsable, base.familiarResponsable),
    observaciones: obito.observaciones || '',
  }
}

export const ubicacionToForm = (ubicacion) => ({ ...emptyUbicacion(), ...(ubicacion || {}) })
