// Tutoriales guiados del circuito de cementerio (ver plugins/tutorial.client.js).
// Cada paso: `elemento` (valor del `data-tour` en la pantalla; sin elemento el globo va centrado), `titulo`, `texto`
// (HTML simple, o una función que recibe `{ can }` para variar según permisos), `textoSiFalta` (se usa, con el globo
// centrado, cuando el elemento no está en pantalla; sin él, el paso se saltea), `permiso` y `lado` (top/right/bottom/left).
// Al final de cada recorrido el plugin agrega solo el paso que muestra el botón «Ver tutorial».

const administra = (can) => can('cementerio.admin')

export const TUTORIALES_CEMENTERIO = {
  // pages/cementerio/certificado_defuncion/index.vue
  'cementerio-declaracion': {
    pasos: [
      {
        titulo: 'Declaración jurada de fallecidos',
        texto: 'Desde esta pantalla se cargan los fallecidos de cada mes y se presenta la declaración jurada mensual ante Recaudaciones. Te mostramos cómo funciona en unos pocos pasos.',
      },
      {
        elemento: 'declaracion-funeraria',
        titulo: 'Funeraria',
        texto: ({ can }) => (administra(can)
          ? 'Como administrás el cementerio, elegí acá la funeraria con la que querés trabajar. Todo lo que aparece debajo corresponde a la funeraria elegida.'
          : 'Esta es la funeraria asociada a tu usuario. Todo lo que cargues queda registrado a su nombre.'),
      },
      {
        elemento: 'declaracion-datos',
        titulo: 'Datos de la funeraria',
        texto: ({ can }) => `Nombre, CUIT, responsable, teléfono y mail tienen que estar completos <strong>antes de cargar fallecidos</strong>. ${
          can('cementerio.update') && !administra(can)
            ? 'Si falta alguno, completalo con el botón de esta sección.'
            : 'Se completan desde «Administrar funerarias».'}`,
      },
      {
        elemento: 'declaracion-nuevo',
        titulo: 'Cargar un fallecido',
        texto: 'Con «Nuevo fallecido» cargás un óbito en el período abierto: datos del responsable, datos del fallecido, tipo de sepultura y documentación. Si el botón está deshabilitado es porque faltan datos de la funeraria.',
      },
      {
        elemento: 'declaracion-periodo',
        titulo: 'Período actual',
        texto: 'Cada mes es un período. Mientras está <strong>Abierto</strong> podés cargar fallecidos y corregirlos. Cuando termina el mes, el período se cierra solo y se abre el del mes siguiente.',
      },
      {
        elemento: 'declaracion-resumen',
        titulo: 'Resumen del período',
        texto: 'Cantidad de fallecidos, exentos y total a abonar, con el detalle por tipo de sepultura. Los exentos no suman al total.',
      },
      {
        elemento: 'declaracion-fallecidos',
        titulo: 'Fallecidos del período',
        texto: 'Los fallecidos que cargaste este mes, con su sepultura y su importe. Podés buscarlos, filtrarlos y, mientras el período siga abierto, corregir sus datos con el lápiz o eliminarlos con el tacho.',
      },
      {
        elemento: 'declaracion-avisos',
        titulo: 'Confirmar la declaración',
        texto: 'Los avisos sobre tus declaraciones aparecen acá. Cuando un período se cierra, con «Revisar y confirmar» controlás el resumen, adjuntás el comprobante del pago mensual y enviás la declaración a Recaudaciones. Si Recaudaciones la devuelve, desde el aviso reemplazás los comprobantes rechazados y la reenviás.',
        textoSiFalta: 'Cuando termina el mes, arriba del período actual aparece un aviso para <strong>revisar y confirmar</strong> la declaración: controlás el resumen, adjuntás el comprobante del pago mensual y la enviás a Recaudaciones. Si Recaudaciones rechaza algún comprobante, otro aviso te permite reemplazarlo y reenviarla.',
      },
      {
        elemento: 'declaracion-anteriores',
        titulo: 'Declaraciones anteriores',
        texto: 'Los meses ya cerrados, con su estado: <strong>Pendiente de confirmación</strong> (falta confirmarla), <strong>En proceso</strong> (la está revisando Recaudaciones), <strong>Aprobado</strong> o <strong>Rechazado</strong> (hay comprobantes para corregir). Con el ojo ves el detalle de cada una.',
      },
    ],
  },

  // pages/cementerio/certificado_defuncion/form.vue
  'cementerio-fallecido': {
    pasos: [
      {
        titulo: 'Datos del fallecido',
        texto: 'El formulario tiene cuatro secciones. Los campos marcados con (*) son obligatorios.',
      },
      {
        elemento: 'fallecido-responsable',
        titulo: 'Responsable del óbito',
        texto: 'Son los datos de la persona responsable del óbito (el familiar o quien contrata el servicio), <strong>no los de la funeraria</strong>. El número de documento se valida según el tipo elegido, y la provincia solo se pide para domicilios en Argentina.',
      },
      {
        elemento: 'fallecido-obito',
        titulo: 'Datos del óbito',
        texto: 'Los datos del fallecido, tal como figuran en el certificado de defunción.',
      },
      {
        elemento: 'fallecido-sepultura',
        titulo: 'Sepultura',
        texto: 'Elegí el tipo de sepultura: de eso depende el importe de la tasa. Los tipos sin cupo disponible aparecen deshabilitados.',
      },
      {
        elemento: 'fallecido-documentacion',
        titulo: 'Documentación',
        texto: 'Al cargar un fallecido adjuntás el certificado de defunción y el comprobante de pago de la tasa (imagen o PDF, hasta 15 MB). Si corresponde exención, tildá «Exento del pago de tasa» y adjuntá el comprobante de la exención. Una vez cargados, los documentos no se pueden reemplazar desde esta pantalla.',
      },
      {
        elemento: 'fallecido-acciones',
        titulo: 'Guardar',
        texto: 'Al enviar, el fallecido queda registrado en el período abierto y lo ves en la declaración jurada. Si falta algún dato, te llevamos al primer campo con error.',
      },
    ],
  },

  // pages/cementerio/solicitudes/index.vue
  'cementerio-solicitudes': {
    pasos: [
      {
        titulo: 'Declaraciones para revisar',
        texto: 'Acá llegan las declaraciones juradas que las funerarias confirmaron, para que Recaudaciones controle los comprobantes de pago.',
      },
      {
        elemento: 'solicitudes-filtros',
        titulo: 'Filtros',
        texto: 'Al entrar ves las que están <strong>En proceso</strong>, es decir, las que esperan revisión. Cambiá el estado para ver las aprobadas o las rechazadas, o buscá por funeraria, CUIT o período.',
      },
      {
        elemento: 'solicitudes-tabla',
        titulo: 'Declaraciones',
        texto: 'Cada renglón es la declaración de una funeraria para un mes, con la cantidad de fallecidos y el total declarado. Con el ojo ves un resumen rápido y con «Revisar» entrás a controlar los comprobantes uno por uno.',
      },
    ],
  },

  // pages/cementerio/solicitudes/[id].vue
  'cementerio-revision': {
    pasos: [
      {
        elemento: 'revision-encabezado',
        titulo: 'Qué se está revisando',
        texto: 'La funeraria, el período y el resumen de lo declarado: fallecidos, exentos y total a abonar, con el detalle por tipo de sepultura.',
      },
      {
        elemento: 'revision-mensual',
        titulo: 'Comprobante mensual',
        texto: 'El comprobante del pago mensual que adjuntó la funeraria al confirmar. Miralo o descargalo, y después aprobalo o rechazalo. Al rechazar tenés que indicar el motivo: la funeraria lo va a ver.',
      },
      {
        elemento: 'revision-individuales',
        titulo: 'Comprobantes por fallecido',
        texto: 'Un renglón por fallecido, con su comprobante de pago o de exención. Abrí el archivo, revisá los datos con el ojo y aprobá o rechazá cada uno. Los filtros te ayudan a encontrar los que faltan revisar o los que la funeraria corrigió.',
      },
      {
        elemento: 'revision-resolver',
        titulo: 'Cerrar la revisión',
        texto: 'Para <strong>aprobar el período</strong> tienen que estar aprobados todos los comprobantes individuales y el mensual. Si rechazaste alguno, usá <strong>Devolver a la funeraria</strong>: va a poder reemplazar solo los rechazados y reenviar la declaración; lo aprobado queda como está. Estos botones aparecen mientras la declaración está En proceso.',
      },
    ],
  },

  // pages/cementerio/libro/index.vue
  'cementerio-libro': {
    pasos: [
      {
        titulo: 'Libro de cementerio',
        texto: 'Es el registro digital de los movimientos de óbitos del cementerio: inhumaciones, traslados, exhumaciones y observaciones.',
      },
      {
        elemento: 'libro-registrar',
        titulo: 'Registrar un movimiento',
        texto: 'La <strong>inhumación</strong> parte de lo que declaró la funeraria: elegís la declaración y completás lo que falta. El <strong>traslado</strong> (dentro o fuera del cementerio), la <strong>exhumación</strong> y la <strong>observación</strong> se hacen sobre un óbito que buscás en el libro; si todavía no está registrado, lo das de alta en el momento. La <strong>entrada libre</strong> es un registro de texto libre.',
      },
      {
        elemento: 'libro-espacios',
        titulo: 'Espacios disponibles',
        texto: ({ can }) => `Los lugares libres por tipo de sepultura. Las inhumaciones y los traslados los descuentan o los devuelven solos, y un tipo sin espacios se marca en rojo. ${
          can('cementerio.libro.espacios')
            ? 'Con «Actualizar espacios» corregís los valores (por ejemplo, después de un conteo físico) indicando el motivo.'
            : 'Con «Historial de ajustes» ves las correcciones que se hicieron.'}`,
      },
      {
        elemento: 'libro-filtros',
        titulo: 'Buscar en el libro',
        texto: 'Buscá por apellido, nombre, documento o Nº de orden, y filtrá por tipo de movimiento o por fechas. «Imprimir constancias de esta página» arma juntas las constancias de los movimientos listados.',
      },
      {
        elemento: 'libro-tabla',
        titulo: 'Movimientos',
        texto: ({ can }) => `Cada renglón es un movimiento. Con el ojo abrís la ficha del óbito, con sus datos y todo su historial${
          can('cementerio.libro.write') ? ' (desde ahí también podés registrarle un traslado, una exhumación o una observación)' : ''
        }. «Constancia» abre el comprobante del movimiento para imprimirlo o guardarlo como PDF.`,
      },
    ],
  },

  // pages/cementerio/funerarias.vue
  'cementerio-funerarias': {
    pasos: [
      {
        titulo: 'Administrar funerarias',
        texto: 'Desde acá das de alta las funerarias y definís qué usuarios operan cada una.',
      },
      {
        elemento: 'funerarias-toolbar',
        titulo: 'Buscar y crear',
        texto: 'Buscá una funeraria por nombre, CUIT o responsable, o empezá un alta con «Nueva funeraria».',
      },
      {
        elemento: 'funerarias-tabla',
        titulo: 'Funerarias',
        texto: 'El listado con el estado de cada funeraria y la cantidad de usuarios asociados. «Editar» carga sus datos en el panel de alta y edición.',
      },
      {
        elemento: 'funerarias-form',
        titulo: 'Alta y edición',
        texto: 'El nombre y el CUIT los define el municipio. Responsable, teléfono y mail puede completarlos después la propia funeraria, pero tienen que estar todos antes de que cargue fallecidos.',
      },
      {
        elemento: 'funerarias-asignar',
        titulo: 'Asociar usuarios',
        texto: 'Elegí una funeraria y un usuario para asociarlos: ese usuario va a operar solo la declaración jurada de esa funeraria. Una funeraria puede tener varios usuarios.',
      },
    ],
  },
}
