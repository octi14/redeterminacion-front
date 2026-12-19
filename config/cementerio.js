export const DIA_CIERRE_PERIODO = 1

export const TIPOS_SEPULTURA = [
  { value: 'urna', text: 'Urna', precio: 3000 },
  { value: 'nicho_fila_1', text: 'Nicho Fila 1', precio: 23900 },
  { value: 'nicho_fila_2', text: 'Nicho Fila 2', precio: 31750 },
  { value: 'nicho_fila_3', text: 'Nicho Fila 3', precio: 23900 },
  { value: 'nicho_fila_4', text: 'Nicho Fila 4', precio: 13000 },
  { value: 'fosa', text: 'Fosa', precio: 23300 },
]

// Deben mantenerse en sync con Redeterminacion/config/cementerioResponsable.js.
export const TIPOS_DOCUMENTO_RESPONSABLE = ['DNI', 'CUIT/CUIL', 'Pasaporte']

export const REGLAS_DOCUMENTO_RESPONSABLE = {
  DNI: { regex: /^\d{7,8}$/, mensaje: 'Introduce un DNI válido: 7 u 8 dígitos, sin puntos.', placeholder: 'Ej: 30123456' },
  'CUIT/CUIL': { regex: /^\d{11}$/, mensaje: 'Introduce un CUIT/CUIL válido: 11 dígitos, sin guiones.', placeholder: 'Ej: 20301234567' },
  Pasaporte: { regex: /^[A-Za-z0-9]{6,15}$/, mensaje: 'Introduce un pasaporte válido: entre 6 y 15 letras o números.', placeholder: 'Ej: AAB123456' },
}

// Documento del fallecido. Sync con TIPOS_DOCUMENTO_OBITO y REGLAS_DOCUMENTO_OBITO del backend (config/cementerioResponsable.js).
export const TIPOS_DOCUMENTO_OBITO = ['DNI', 'Pasaporte', 'Otro']

export const REGLAS_DOCUMENTO_OBITO = {
  DNI: REGLAS_DOCUMENTO_RESPONSABLE.DNI,
  Pasaporte: REGLAS_DOCUMENTO_RESPONSABLE.Pasaporte,
  Otro: { regex: /^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/, mensaje: 'Introduce un documento válido: entre 2 y 20 letras, números, espacios, puntos o guiones.', placeholder: '' },
}

// Países como códigos ISO 3166-1 alpha-2; el nombre se resuelve con nombrePais() (utils/cementerio.js).
export const PAIS_ARGENTINA = 'AR'
// Sin FK, GS ni AQ: Malvinas, Georgias del Sur y la Antártida no se ofrecen como países aparte.
export const PAISES_CODIGOS = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ '
  + 'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FM FO FR '
  + 'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP '
  + 'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ '
  + 'NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW '
  + 'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ '
  + 'UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ')

// El código postal argentino es estricto; el del resto de los países es libre dentro de límites razonables.
export const REGLAS_CODIGO_POSTAL = {
  AR: { regex: /^[A-Za-z0-9]{4,8}$/, mensaje: 'Introduce un código postal válido (4 a 8 letras o números).', placeholder: 'Ej: 7165' },
  EXTERIOR: { regex: /^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$/, mensaje: 'Introduce un código postal válido (2 a 12 letras, números, espacios o guiones).', placeholder: '' },
}

export const PROVINCIAS = [
  'Buenos Aires',
  'Ciudad Autónoma de Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
]

export const ESTADOS_PERIODO = {
  ABIERTO: 'ABIERTO',
  PENDIENTE_CONFIRMACION: 'PENDIENTE_CONFIRMACION',
  EN_PROCESO: 'EN_PROCESO',
  APROBADO: 'APROBADO',
  RECHAZADO: 'RECHAZADO',
}

export const ESTADOS_REVISION_PAGO = {
  PENDIENTE: 'PENDIENTE',
  APROBADO: 'APROBADO',
  RECHAZADO: 'RECHAZADO',
}

export const CONDICIONES_PAGO = {
  PAGO: 'PAGO',
  EXENTO: 'EXENTO',
}
