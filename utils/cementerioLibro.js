import { PAIS_ARGENTINA } from '~/config/cementerio'
import { MAX_MODIFICACION_ESPACIOS, TIPOS_MOVIMIENTO, TIPOS_UBICACION, UBICACION_CAMPOS, permiteModificarEspacios } from '~/config/cementerioLibro'
import { nombrePais } from '~/utils/cementerio'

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

// Día de hoy en Argentina (AAAA-MM-DD): tope de las fechas del libro.
export const hoyInputDate = () => toInputDate(new Date())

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

// Resumen de una entrada libre para el listado: qué se anotó y dónde.
export const describirEntradaLibre = (libre) => {
  if (!libre) return ''
  return [
    libre.movimiento,
    libre.ubicacionTipo,
    ...UBICACION_CAMPOS.filter((campo) => libre[campo.key]).map((campo) => `${campo.label} ${libre[campo.key]}`),
    libre.origenDestino,
  ].filter(Boolean).join(' · ')
}

// Filas del selector "Modificar espacios disponibles": { id, tipo, signo, cantidad }.
export const modificacionCompleta = (fila) => {
  const cantidad = Number(fila.cantidad)
  return Boolean(fila.tipo) && Number.isInteger(cantidad) && cantidad >= 1 && cantidad <= MAX_MODIFICACION_ESPACIOS
}

export const modificacionesToPayload = (filas) => (
  filas.map((fila) => ({ tipo: fila.tipo, delta: fila.signo * Number(fila.cantidad) }))
)

// Lo que se sumó o restó a mano. En los demás movimientos el efecto ya se entiende por las ubicaciones.
export const modificacionesDe = (movimiento) => (
  movimiento && permiteModificarEspacios(movimiento.tipo) ? movimiento.efectoEspacios || [] : []
)

export const nombreCompleto = (fallecido) => (
  [fallecido && fallecido.apellido, fallecido && fallecido.nombre].filter(Boolean).join(', ')
)

export const formatDocumento = (fallecido) => (
  [fallecido && fallecido.tipoDocumento, fallecido && fallecido.numeroDocumento].filter(Boolean).join(' ')
)

// "2026-12-10" -> "10/12/2026" (un día sin hora, para no correrlo por la zona horaria)
export const formatDia = (dia) => (dia ? dia.split('-').reverse().join('/') : '-')

export const nombreSepultura = (tipo) => (TIPOS_UBICACION.find((item) => item.value === tipo) || {}).text || tipo || ''

// Datos que la declaración de la funeraria completa en la inhumación.
export const declaracionToObito = ({ fallecido, responsable = {} }) => ({
  fallecido: {
    apellido: fallecido.apellido || '',
    nombre: fallecido.nombre || '',
    tipoDocumento: fallecido.tipoDocumento || '',
    numeroDocumento: fallecido.numeroDocumento || '',
  },
  fallecimiento: { fecha: fallecido.fechaFallecimiento || '' },
  familiarResponsable: {
    nombre: responsable.nombre || '',
    domicilio: [
      responsable.direccion,
      responsable.ciudad,
      responsable.provincia,
      responsable.pais && responsable.pais !== PAIS_ARGENTINA ? nombrePais(responsable.pais) : '',
    ].filter(Boolean).join(', '),
    telefono: responsable.telefono || '',
  },
})

export const emptyUbicacion = () => ({
  tipo: '',
  ...Object.fromEntries(UBICACION_CAMPOS.map((campo) => [campo.key, ''])),
})

export const emptyObito = () => ({
  numeroOrden: '',
  foja: '',
  libretaNumero: '',
  fallecido: { apellido: '', nombre: '', tipoDocumento: '', numeroDocumento: '', domicilio: '', nacionalidad: '', edad: '', estadoCivil: '' },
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
