// Mantener en sync con Redeterminacion/config/cementerioLibro.js.
import { TIPOS_SEPULTURA } from '~/config/cementerio'

export const TIPOS_MOVIMIENTO = [
  { value: 'INHUMACION', text: 'Inhumación', variant: 'success', icon: 'bi-box-arrow-in-down' },
  { value: 'TRASLADO', text: 'Traslado', variant: 'primary', icon: 'bi-arrow-left-right' },
  { value: 'EXHUMACION', text: 'Exhumación', variant: 'warning', icon: 'bi-box-arrow-up' },
  { value: 'OBSERVACION', text: 'Observación', variant: 'secondary', icon: 'bi-chat-left-text' },
  { value: 'LIBRE', text: 'Entrada libre', variant: 'dark', icon: 'bi-journal-plus' },
]

// La entrada libre está a prueba, para ver cómo la usa el personal. Con `false` se saca el botón
// y las que ya se cargaron se siguen viendo en el libro.
export const ENTRADA_LIBRE_HABILITADA = true

// Las observaciones no generan constancia.
export const generaConstancia = (tipo) => tipo !== 'OBSERVACION'

// Movimientos en los que quien carga puede sumar o restar espacios a mano.
export const permiteModificarEspacios = (tipo) => ['OBSERVACION', 'LIBRE'].includes(tipo)
export const MAX_MODIFICACION_ESPACIOS = 999

// Tope del valor que se puede fijar por tipo desde "Actualizar espacios" (igual que en el backend).
export const MAX_ESPACIOS_POR_TIPO = 120

// La ubicación usa los mismos tipos que las sepulturas con precio y cupos (la fila va dentro del tipo).
export const TIPOS_UBICACION = TIPOS_SEPULTURA.map(({ value, text }) => ({ value, text }))

export const ESTADOS_OBITO = {
  INHUMADO: { text: 'Inhumado', variant: 'success' },
  EXHUMADO: { text: 'Exhumado', variant: 'warning' },
  TRASLADADO_EXTERNO: { text: 'Trasladado fuera del cementerio', variant: 'info' },
}

export const TIPOS_DOCUMENTO_FALLECIDO = ['DNI', 'Pasaporte', 'Otro']

export const ESTADOS_CIVILES = [
  { value: 'soltero', text: 'Soltero/a' },
  { value: 'casado', text: 'Casado/a' },
  { value: 'viudo', text: 'Viudo/a' },
  { value: 'divorciado', text: 'Divorciado/a' },
  { value: 'union_convivencial', text: 'Unión convivencial' },
  { value: 'no_consta', text: 'No consta' },
]

// Campos catastrales de la ubicación, además del tipo.
export const UBICACION_CAMPOS = [
  { key: 'clase', label: 'Clase' },
  { key: 'numero', label: 'Número' },
  { key: 'manzana', label: 'Manzana' },
  { key: 'lote', label: 'Lote' },
  { key: 'cuadra', label: 'Cuadra' },
  { key: 'letra', label: 'Letra' },
  { key: 'seccion', label: 'Sección' },
  { key: 'sector', label: 'Sector' },
  { key: 'placa', label: 'Placa Nº' },
  { key: 'ataud', label: 'Ataúd' },
  { key: 'catreTablon', label: 'Nº de catre o tablón' },
]

// Formulario de la entrada libre: todos los campos son texto y ninguno es obligatorio.
export const ENTRADA_LIBRE_GRUPOS = [
  {
    titulo: 'Registro',
    campos: [
      { key: 'movimiento', label: 'Movimiento', md: 6, placeholder: 'Qué se está anotando' },
      { key: 'fecha', label: 'Fecha', md: 6, placeholder: 'Ej: 16/12/2026' },
      { key: 'numeroOrden', label: 'Nº de orden', md: 4 },
      { key: 'foja', label: 'Foja', md: 4 },
      { key: 'libretaNumero', label: 'Libreta de cementerio Nº', md: 4 },
    ],
  },
  {
    titulo: 'Fallecido',
    campos: [
      { key: 'apellido', label: 'Apellido', md: 4 },
      { key: 'nombre', label: 'Nombre', md: 4 },
      { key: 'documento', label: 'Documento', md: 4 },
      { key: 'domicilio', label: 'Domicilio', md: 6 },
      { key: 'nacionalidad', label: 'Nacionalidad', md: 2 },
      { key: 'edad', label: 'Edad', md: 2 },
      { key: 'estadoCivil', label: 'Estado civil', md: 2 },
      { key: 'fechaFallecimiento', label: 'Fecha de fallecimiento', md: 3 },
      { key: 'registroCivilActa', label: 'Registro Civil, acta Nº', md: 3 },
      { key: 'causa', label: 'Causa del fallecimiento', md: 3 },
      { key: 'facultativo', label: 'Facultativo', md: 3 },
    ],
  },
  {
    titulo: 'Familiar responsable',
    campos: [
      { key: 'familiarNombre', label: 'Apellido y nombre', md: 4 },
      { key: 'familiarDomicilio', label: 'Domicilio', md: 5 },
      { key: 'familiarTelefono', label: 'Teléfono', md: 3 },
    ],
  },
  {
    titulo: 'Ubicación',
    campos: [
      { key: 'ubicacionTipo', label: 'Tipo', md: 3, placeholder: 'Ej: nicho, fosa, urna' },
      ...UBICACION_CAMPOS.map((campo) => ({ ...campo, md: 3 })),
      { key: 'origenDestino', label: 'De dónde viene o a dónde va', md: 12, placeholder: 'Si hubo un traslado' },
    ],
  },
]
