import { unwrapData } from '~/utils/cementerio.js'

const formatFile = (res) => ({
  id: res._id,
  estado: res.estado,
  createdAt: new Date(res.createdAt).toLocaleDateString('es-AR'),
  responsableObito: res.responsableObito,
  obito: res.obito,
  tipoSepultura: res.tipoSepultura,
  condicionPago: res.condicionPago,
  precioAplicado: res.precioAplicado,
  estadoRevisionPago: res.estadoRevisionPago,
});

export default {
  getAll: async (axios) => {
    const response = await axios.$get('/cementerio/certificadosDefuncion');
    return response.data.map(formatFile);
  },
  getSingle: async (axios, { id }) => {
    const response = await axios.$get(`/cementerio/certificadosDefuncion/${id}`);
    return formatFile(response.data);
  },
  getDocumentos: async (axios, { id }) => {
    const response = await axios.$get(`/cementerio/certificadosDefuncion/documentos/${id}`);
    return response.data; // { nombreDocumento: { url } }
  },
  create: async (axios, { certificado }) => {
    const created = await axios.$post('/cementerio/certificadosDefuncion', { certificado });
    return created;
  },
  update: async (axios, id, { certificado }) => {
    const updated = await axios.$put(`/cementerio/certificadosDefuncion/${id}`, { certificado });
    return formatFile(updated);
  },
  delete: async (axios, { id }) => {
    return await axios.$delete(`/cementerio/certificadosDefuncion/${id}`);
  },

  getMiFuneraria: async (axios) => {
    return unwrapData(await axios.$get('/cementerio/funerarias/mia'));
  },
  updateMiFuneraria: async (axios, { responsable, telefono, mail }) => {
    return unwrapData(await axios.$put('/cementerio/funerarias/mia', { responsable, telefono, mail }));
  },

  getCupos: async (axios) => {
    return unwrapData(await axios.$get('/cementerio/certificadosDefuncion/cupos'));
  },

  getPeriodos: async (axios) => {
    return unwrapData(await axios.$get('/cementerio/periodos'));
  },
  getMisPeriodos: async (axios, { funerariaId } = {}) => {
    return unwrapData(await axios.$get('/cementerio/periodos/mis-periodos', {
      params: funerariaId ? { funerariaId } : {},
    }));
  },
  getPeriodo: async (axios, { id }) => {
    return unwrapData(await axios.$get(`/cementerio/periodos/${id}`));
  },
  confirmarPeriodo: async (axios, { id, comprobantePagoMensual }) => {
    return unwrapData(await axios.$post(`/cementerio/periodos/${id}/confirmar`, { comprobantePagoMensual }));
  },
  revisarPago: async (axios, { periodoId, fallecidoId, estado, observacion }) => {
    return unwrapData(await axios.$put(`/cementerio/periodos/${periodoId}/fallecidos/${fallecidoId}/revision`, { estado, observacion }));
  },
  revisarPagoMensual: async (axios, { periodoId, estado, observacion }) => {
    return unwrapData(await axios.$put(`/cementerio/periodos/${periodoId}/revision-pago-mensual`, { estado, observacion }));
  },
  resolverPeriodo: async (axios, { id, estado, observacion }) => {
    return unwrapData(await axios.$put(`/cementerio/periodos/${id}/resolver`, { estado, observacion }));
  },
  corregirPago: async (axios, { periodoId, fallecidoId, comprobante }) => {
    return await axios.$put(`/cementerio/periodos/${periodoId}/fallecidos/${fallecidoId}/comprobante`, { comprobante });
  },
  corregirPagoMensual: async (axios, { periodoId, comprobante }) => {
    return await axios.$put(`/cementerio/periodos/${periodoId}/comprobante-mensual`, { comprobante });
  },
  reenviarPeriodo: async (axios, { periodoId }) => {
    return unwrapData(await axios.$post(`/cementerio/periodos/${periodoId}/reenviar`));
  },
}



