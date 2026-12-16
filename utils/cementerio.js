import { PAISES_CODIGOS, PAIS_ARGENTINA } from '~/config/cementerio'

export const unwrapData =response => response && response.data !== undefined ? response.data : response

export const formatCurrency = value => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
}).format(Number(value || 0))

export const formatPeriodLabel = period => {
  if (!period) return ''
  if (period.nombre) return period.nombre

  const year = period.anio || new Date(period.fechaInicio).getFullYear()
  const month = period.mes || new Date(period.fechaInicio).getMonth() + 1
  const date = new Date(year, month - 1, 1)
  return date.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

// Agrega a cada columna con título el `data-label` que usa la tabla apilada en mobile (`stacked="md"`).
export const camposApilables = campos => campos.map(campo => (
  campo.label ? { ...campo, tdAttr: { 'data-label': campo.label } } : campo
))

// Etiqueta legible de un estado de período o de revisión (una sola fuente para todas las pantallas).
export const getStatusLabel = status => ({
  ABIERTO: 'Abierto',
  PENDIENTE_CONFIRMACION: 'Pendiente de confirmación',
  EN_PROCESO: 'En proceso',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
  PENDIENTE: 'Pendiente',
}[status] || String(status || '').replaceAll('_', ' '))

export const getStatusVariant = status => ({
  ABIERTO: 'success',
  PENDIENTE_CONFIRMACION: 'warning',
  EN_PROCESO: 'primary',
  APROBADO: 'success',
  RECHAZADO: 'danger',
  PENDIENTE: 'warning',
}[status] || 'secondary')

// El mensaje de error de ofetch es genérico ("[POST] url: 409 Conflict"); el motivo real viene en el cuerpo.
export const getErrorMessage = (error, fallback = 'No se pudo completar la acción.') => {
  const fromBody = error?.data?.message || error?.response?.data?.message
  if (fromBody) return fromBody
  if (error?.name === 'FetchError' || error?.statusCode || error?.response) return fallback
  return error?.message || fallback
}

export const CAMPOS_FUNERARIA = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'cuit', label: 'CUIT' },
  { key: 'responsable', label: 'Responsable' },
  { key: 'telefono', label: 'Teléfono' },
  { key: 'mail', label: 'Mail' },
]

const nombresPaises = typeof Intl !== 'undefined' && Intl.DisplayNames
  ? new Intl.DisplayNames(['es'], { type: 'region', fallback: 'code' })
  : null

// Nombre en español de un país a partir de su código ISO (si no se puede resolver, devuelve el código).
export const nombrePais = (codigo) => (codigo && nombresPaises ? nombresPaises.of(codigo) : codigo) || ''

// Opciones del dropdown de países: Argentina primero y el resto ordenado alfabéticamente.
export const opcionesPaises = () => [
  { value: PAIS_ARGENTINA, text: nombrePais(PAIS_ARGENTINA) },
  ...PAISES_CODIGOS
    .filter((codigo) => codigo !== PAIS_ARGENTINA)
    .map((codigo) => ({ value: codigo, text: nombrePais(codigo) }))
    .sort((a, b) => a.text.localeCompare(b.text, 'es')),
]

// Datos de la funeraria que faltan completar (deben estar todos antes de cargar fallecidos).
export const funerariaFaltantes = (funeraria) => (
  CAMPOS_FUNERARIA.filter((campo) => !String((funeraria && funeraria[campo.key]) || '').trim())
)
