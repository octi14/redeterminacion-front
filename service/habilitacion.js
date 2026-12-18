const FINALIZACION_PATTERNS = [
  /Se finaliza(?: la solicitud)?(?: el)?(?: trámite)?(?: [^0-9]*)?(\d{1,2}\/\d{1,2}\/\d{2,4})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?))?/gi,
  /Finalización[^0-9]*(\d{1,2}\/\d{1,2}\/\d{2,4})/gi,
  /Renovación finalizada[^0-9]*(\d{1,2}\/\d{1,2}\/\d{2,4})/gi,
  /Reempadronamiento finalizado[^0-9]*(\d{1,2}\/\d{1,2}\/\d{2,4})/gi
]

const normalizarAnio = (anio) => {
  if (anio >= 1000) return anio
  if (anio >= 50) return 1900 + anio
  return 2000 + anio
}

const construirFecha = (fechaStr, horaStr) => {
  if (!fechaStr) return null

  const partesFecha = fechaStr.split('/').map(parte => parte.trim())
  if (partesFecha.length !== 3) return null

  const [diaStr, mesStr, anioStr] = partesFecha
  const dia = parseInt(diaStr, 10)
  const mes = parseInt(mesStr, 10)
  let anio = parseInt(anioStr, 10)

  if (Number.isNaN(dia) || Number.isNaN(mes) || Number.isNaN(anio)) return null

  anio = normalizarAnio(anio)

  let horas = 0
  let minutos = 0
  let segundos = 0

  if (horaStr) {
    const partesHora = horaStr.split(':').map(parte => parseInt(parte, 10))
    if (partesHora.length >= 1 && !Number.isNaN(partesHora[0])) horas = partesHora[0]
    if (partesHora.length >= 2 && !Number.isNaN(partesHora[1])) minutos = partesHora[1]
    if (partesHora.length >= 3 && !Number.isNaN(partesHora[2])) segundos = partesHora[2]
  }

  const fecha = new Date(anio, mes - 1, dia, horas, minutos, segundos)
  return Number.isNaN(fecha.getTime()) ? null : fecha
}

const extraerFechaFinalizacion = (observaciones) => {
  if (!observaciones || typeof observaciones !== 'string') {
    return { finalizadaAt: null, finalizadaAtISO: null }
  }

  let fechaEncontrada = null

  for (const pattern of FINALIZACION_PATTERNS) {
    const coincidencias = [...observaciones.matchAll(pattern)]
    if (coincidencias.length > 0) {
      const ultimaCoincidencia = coincidencias[coincidencias.length - 1]
      const [, fechaStr, horaStr] = ultimaCoincidencia
      const fecha = construirFecha(fechaStr, horaStr)
      if (fecha) {
        fechaEncontrada = fecha
      }
    }
  }

  if (!fechaEncontrada) {
    return { finalizadaAt: null, finalizadaAtISO: null }
  }

  return {
    finalizadaAt: fechaEncontrada.toLocaleDateString('es-AR'),
    finalizadaAtISO: fechaEncontrada.toISOString()
  }
}

const construirFechasFinalizacion = (fileResponse) => {
  const { finalizadaAt, finalizadaAtISO } = extraerFechaFinalizacion(fileResponse.observaciones)
  if (finalizadaAtISO) {
    return { finalizadaAt, finalizadaAtISO }
  }

  if (fileResponse.status === 'Finalizada' && fileResponse.updatedAt) {
    const fecha = new Date(fileResponse.updatedAt)
    if (!Number.isNaN(fecha.getTime())) {
      return {
        finalizadaAt: fecha.toLocaleDateString('es-AR'),
        finalizadaAtISO: fecha.toISOString()
      }
    }
  }

  return { finalizadaAt: null, finalizadaAtISO: null }
}

const formatFile = (FileResponse) => {
  const { finalizadaAt, finalizadaAtISO } = construirFechasFinalizacion(FileResponse)

  return {
  id: FileResponse._id,
  tipoSolicitud: FileResponse.solicitante.tipoSolicitud,
  dni: FileResponse.solicitante.dni,
  cuit: FileResponse.solicitante.cuit,
  nroLegajo: FileResponse.nroLegajo,
  mail: FileResponse.solicitante.mail,
  rubro: FileResponse.inmueble.rubro,
  localidad: FileResponse.inmueble.localidad,
  telefono: FileResponse.solicitante.telefono,
  nombreFantasia: FileResponse.inmueble.nombreFantasia,
  status: FileResponse.status,
  visible: FileResponse.visible !== false,
  observaciones: FileResponse.observaciones,
  nroTramite: FileResponse.nroSolicitud,
  nroExpediente: FileResponse.nroExpediente,
  // fecha_contrato: FileResponse.fecha_contrato.substr(0, 10),
  // acta_inicio: FileResponse.acta_inicio.substr(0,10),
  createdAt: new Date(FileResponse.createdAt).toLocaleDateString('es-AR'),
  createdAtISO: FileResponse.createdAt,
  updatedAt: FileResponse.updatedAt ? new Date(FileResponse.updatedAt).toLocaleDateString('es-AR') : null,
  updatedAtISO: FileResponse.updatedAt || null,
  finalizadaAt,
  finalizadaAtISO
  }
}

const formatExtendedFile = (FileResponse) => {
  const { finalizadaAt, finalizadaAtISO } = construirFechasFinalizacion(FileResponse)

  return {
  id: FileResponse._id,
  tipoSolicitud: FileResponse.solicitante.tipoSolicitud,
  nombre: FileResponse.solicitante.nombre,
  apellido: FileResponse.solicitante.apellido,
  dni: FileResponse.solicitante.dni,
  cuit: FileResponse.solicitante.cuit,
  cuitPersonaJuridica: FileResponse.solicitante.cuitPersonaJuridica ?? null,
  razonSocial: FileResponse.solicitante.razonSocial,
  domicilioReal: FileResponse.solicitante.domicilioReal,
  telefono: FileResponse.solicitante.telefono,
  codigoPostal: FileResponse.solicitante.codigoPostal,
  localidad: FileResponse.solicitante.localidad, //Preguntar a myriam
  provincia: FileResponse.solicitante.provincia,
  mail: FileResponse.solicitante.mail,
  esApoderado: FileResponse.solicitante.esApoderado,

  localidadInmueble: FileResponse.inmueble.localidad,
  calleInmueble: FileResponse.inmueble.calle,
  nro: FileResponse.inmueble.nro,
  nroLocal: FileResponse.inmueble.nroLocal,
  nombreFantasia: FileResponse.inmueble.nombreFantasia,
  rubro: FileResponse.inmueble.rubro,
  descripcionRubro: FileResponse.inmueble.descripcionRubro,
  espacioPublico: FileResponse.inmueble.espacioPublico,
  serviciosHoteleria: FileResponse.inmueble.serviciosHoteleria,
  marquesina: FileResponse.inmueble.marquesina,
  mercaderia: FileResponse.inmueble.mercaderia,
  mesas: FileResponse.inmueble.mesas,
  carteles: FileResponse.inmueble.carteles,
  medidasCartel: FileResponse.inmueble.medidasCartel,
  otrosServicios: FileResponse.inmueble.otrosServicios,
  // documentos: FileResponse.documentos,
  status: FileResponse.status,
  visible: FileResponse.visible !== false,
  nroTramite: FileResponse.nroSolicitud,
  nroExpediente: FileResponse.nroExpediente,
  alcance: FileResponse.alcance,
  nroLegajo: FileResponse.nroLegajo,
  observaciones: FileResponse.observaciones,
  // fecha_contrato: FileResponse.fecha_contrato.substr(0, 10),
  // acta_inicio: FileResponse.acta_inicio.substr(0,10),
  createdAt: new Date(FileResponse.createdAt),
  createdAtISO: FileResponse.createdAt,
  updatedAt: FileResponse.updatedAt ? new Date(FileResponse.updatedAt) : null,
  updatedAtISO: FileResponse.updatedAt || null,
  finalizadaAt: finalizadaAtISO ? new Date(finalizadaAtISO) : null,
  finalizadaAtISO
  }
}

export default {
  getAll: async (axios, { userToken } = {}) => {
    const config = {};
    if (userToken) {
      config.headers = { Authorization: `Bearer ${userToken}` };
    }
    const filesResponse = await axios.$get('/habilitaciones', config);
    return filesResponse.data.map(formatFile)
  },
  getByNroTramite: async (axios, { nroTramite }) => {
    const fileResponse = await axios.$post('/habilitaciones/nroTramite', {nroTramite})
    if (fileResponse.data){
      return formatFile(fileResponse.data)
    }else{
      return null
    }
  },
  getSingle: async (axios, { id }) => {
    const fileResponse = await axios.$get(`/habilitaciones/${id}`)
    return formatExtendedFile(fileResponse.data)
  },

  create: async (axios, { habilitacion, notificacion }) => {

    const createdFile = await axios.$post('/habilitaciones', { habilitacion, notificacion });

    return createdFile;
  },

  /**
   * Reserva nro de trámite y URLs firmadas PUT a S3.
   * Si se pasa nroSolicitud, no incrementa la ticketera (reintento de un archivo).
   * @param {Array<{ campo?: string, nombreDocumento: string, contentType: string }>} files
   * @param {number} [nroSolicitud]
   */
  presignDocumentos: async (axios, { files, nroSolicitud }) => {
    const body = { files };
    if (nroSolicitud != null && nroSolicitud !== '') {
      body.nroSolicitud = nroSolicitud;
    }
    const response = await axios.$post('/habilitaciones/presign', body);
    return response.data;
  },

  logError: async (axios, payload) => {
    try {
      await axios.$post('/habilitaciones/error-log', payload);
    } catch (e) {
      console.error('No se pudo registrar error de trámite:', e);
    }
  },

  /**
   * Fallback: sube UN archivo binario por el back si el PUT directo a S3 falla.
   */
  uploadDocumentoProxy: async (_axios, { nroSolicitud, nombreDocumento, campo, key, contentType, blob }) => {
    const config = useRuntimeConfig();
    const base = String(config.public.apiBase || '').replace(/\/?$/, '/');
    const res = await fetch(`${base}habilitaciones/upload-proxy`, {
      method: 'POST',
      body: blob,
      headers: {
        'Content-Type': contentType || 'application/octet-stream',
        'x-nro-solicitud': String(nroSolicitud),
        'x-nombre-documento': encodeURIComponent(nombreDocumento || ''),
        'x-campo': campo || '',
        'x-s3-key': encodeURIComponent(key || ''),
        'x-content-type': contentType || 'application/octet-stream',
      },
    });
    if (!res.ok) {
      throw new Error(`upload-proxy HTTP ${res.status}`);
    }
    const json = await res.json().catch(() => ({}));
    return json.data ?? json;
  },
  update: async (axios, id, { habilitacion, notificacion }) => {
    axios.setHeader('Access-Control-Allow-Origin', true)
    const updated = await axios.$put(
      `/habilitaciones/${id}`,
      { habilitacion, notificacion },
    )
    return formatExtendedFile(updated)
  },
  updateLazy: async (axios, id, { habilitacion, notificacion }) => {
    axios.setHeader('Access-Control-Allow-Origin', true)
    const updated = await axios.$put(
      `/habilitaciones/lazy/${id}`,
      { habilitacion, notificacion },
    )
    // return formatFile(updated)
  },
  delete: async (axios, { id, userToken }) => {
    return await axios.$delete(`/habilitaciones/${id}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  },
  descargarHabilitacion: async (axios, { id }) => {
    return await axios.$get(`/habilitaciones/descargar/${id}`, {
      responseType: 'blob',
    });
  },

  // searchFiles: async (
  //   axios,
  //   { expediente = '', objeto = '', adjudicado = '' }
  // ) => {
  //   const filesResponse = await axios.$post('/habilitaciones/search', {
  //     // agrego condicionalmente los parámetros de busqueda
  //     // (no se agregan los que están vacíos)
  //     ...(expediente.length && { expediente }),
  //     ...(objeto.length && { objeto }),
  //     ...(adjudicado.length && { adjudicado }),
  //   })
  //   return filesResponse.data.map(formatFile)
  // },
}

