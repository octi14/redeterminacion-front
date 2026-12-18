const withoutEmpty = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
)

export default {
  listarMovimientos: async (axios, params) => {
    return await axios.$get('/cementerio/libro/movimientos', { params: withoutEmpty(params) })
  },
  listarObitos: async (axios, params) => {
    return await axios.$get('/cementerio/libro/obitos', { params: withoutEmpty(params) })
  },
  obtenerObito: async (axios, { id }) => {
    const response = await axios.$get(`/cementerio/libro/obitos/${id}`)
    return response.data
  },
  buscarDeclaraciones: async (axios, params) => {
    const response = await axios.$get('/cementerio/libro/declaraciones', { params: withoutEmpty(params) })
    return response.data
  },
  siguienteNumeroOrden: async (axios) => {
    const response = await axios.$get('/cementerio/libro/obitos/siguiente-numero-orden')
    return response.data.numeroOrden
  },
  actualizarObito: async (axios, { id, payload }) => {
    const response = await axios.$put(`/cementerio/libro/obitos/${id}`, payload)
    return response.data
  },
  emitirConstancias: async (axios, { ids }) => {
    const response = await axios.$post('/cementerio/libro/constancias', { ids })
    return response.data
  },
  registrarMovimiento: async (axios, payload) => {
    const response = await axios.$post('/cementerio/libro/movimientos', payload)
    return response.data
  },
  obtenerEspacios: async (axios) => {
    const response = await axios.$get('/cementerio/libro/espacios')
    return response.data
  },
  ajustarEspacios: async (axios, payload) => {
    const response = await axios.$post('/cementerio/libro/espacios/ajustes', payload)
    return response.data
  },
  listarAjustesEspacios: async (axios, params) => {
    return await axios.$get('/cementerio/libro/espacios/ajustes', { params: withoutEmpty(params) })
  },
}
