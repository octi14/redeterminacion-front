// Modo mantenimiento (Configuraciones generales). Con el modo prendido el backend responde 503 a
// casi todo, asi que las pantallas que piden o envian datos se reemplazan por un aviso
// (components/MantenimientoPuerta.vue). Las paginas de esta lista son solo informativas
// (no dependen del backend) y se siguen mostrando. Una pagina nueva queda bloqueada por
// defecto: agregarla aca solo si es de texto o enlaces.
const RUTAS_INFORMATIVAS = [
  '/',
  '/about',
  '/buscar',
  '/comercio',
  '/comercio/tramites',
  '/compras',
  '/compras/proveedores',
  '/modernizacion',
  '/modernizacion/tutoriales',
  '/modernizacion/tutoriales/gde',
  '/modernizacion/tutoriales/mail-institucional',
  '/modernizacion/tutoriales/otros',
  '/normativa',
  '/presupuesto-2027',
  '/tasas',
  '/tasas/pagos_dobles',
]

// Tienen que seguir usandose en mantenimiento: ingresar y apagarlo.
const RUTAS_EXENTAS = ['/login', '/admin/configuraciones']

function normalizar(path) {
  const limpio = String(path || '/').split('?')[0].replace(/\/+$/, '')
  return limpio || '/'
}

export function rutaDisponibleEnMantenimiento(path) {
  const ruta = normalizar(path)
  return RUTAS_INFORMATIVAS.includes(ruta) || RUTAS_EXENTAS.includes(ruta)
}

// Pedidos que el backend responde aunque este en mantenimiento (app/index.js del backend):
// que salgan bien no dice nada sobre si el mantenimiento termino.
const PEDIDOS_PERMITIDOS = ['/config/general', '/config/estado', '/api/mailer/templates', '/users/authenticate', '/users/me', '/users/verify']

export function pedidoPermitidoEnMantenimiento(url) {
  const ruta = String(url || '').split('?')[0]
  return PEDIDOS_PERMITIDOS.some((permitido) => ruta.startsWith(permitido) || ruta.includes(permitido))
}
