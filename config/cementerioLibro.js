// Mantener en sync con Redeterminacion/config/cementerioLibro.js.
import { TIPOS_SEPULTURA } from '~/config/cementerio'

export const TIPOS_MOVIMIENTO = [
  { value: 'INHUMACION', text: 'Inhumación', variant: 'success', icon: 'bi-box-arrow-in-down' },
  { value: 'TRASLADO', text: 'Traslado', variant: 'primary', icon: 'bi-arrow-left-right' },
  { value: 'EXHUMACION', text: 'Exhumación', variant: 'warning', icon: 'bi-box-arrow-up' },
  { value: 'OBSERVACION', text: 'Observación', variant: 'secondary', icon: 'bi-chat-left-text' },
]

// La ubicación usa los mismos tipos que las sepulturas con precio y cupos (la fila va dentro del tipo).
export const TIPOS_UBICACION = TIPOS_SEPULTURA.map(({ value, text }) => ({ value, text }))

export const ESTADOS_OBITO = {
  INHUMADO: { text: 'Inhumado', variant: 'success' },
  EXHUMADO: { text: 'Exhumado', variant: 'warning' },
  TRASLADADO_EXTERNO: { text: 'Trasladado fuera del cementerio', variant: 'info' },
}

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
