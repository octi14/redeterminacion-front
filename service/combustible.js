const formatOrden = (OrdenResponse) => ({
  id: OrdenResponse._id,
  nroOrden: OrdenResponse.nroOrden,
  area: OrdenResponse.area,
  montos: OrdenResponse.monto || [],  // Dejamos montos como array
  saldos: [],  // Saldo se calcula en front (monto − vales no anulados); ya no se usa saldoRestante
  proveedor: OrdenResponse.proveedor,
  vales: OrdenResponse.vales ? OrdenResponse.vales.length : 0,
  observaciones: String(OrdenResponse.observaciones || ""),
  createdAt: OrdenResponse.createdAt, // Agregar campo de fecha de creación
});


const formatVale = (ValeResponse) => ({
  id: ValeResponse._id,
  nro_vale: ValeResponse.nro_vale,
  orden_id: ValeResponse.orden,
  monto: ValeResponse.monto,
  tipoCombustible: ValeResponse.tipoCombustible,
  area: ValeResponse.area,
  dominio: ValeResponse.dominio,
  fechaEmision: ValeResponse.fechaEmision ? new Date(ValeResponse.fechaEmision) : null,
  createdAt: ValeResponse.createdAt,
  consumido: ValeResponse.consumido,
  anulado: ValeResponse.anulado,
})


const formatProveedor = (ProveedorResponse) => ({
  id: ProveedorResponse._id,
  nombre: ProveedorResponse.nombre,
  tiposCombustible: ProveedorResponse.tiposCombustible,
})

export default {
  getLatest: async (axios, rango = {}) => {
    const params = {}
    if (rango.desde) params.desde = rango.desde
    if (rango.hasta) params.hasta = rango.hasta
    const response = await axios.$get('/ordenesCompra', { params })
    return response.data.map(formatOrden)
  },
  getSingle: async (axios, { id }) => {
    const fileResponse = await axios.$get(`/ordenesCompra/${id}`)
    return formatOrden(fileResponse.data)
  },
  create: async (axios, { orden }) => {
    const createdOrden = await axios.$post(
      '/ordenesCompra',
      { orden },
      // {
      //   headers: { Authorization: `Bearer ${userToken}` },
      // }
    )
    return formatOrden(createdOrden.data)
  },
  update: async (axios, { id, orden, userToken }) => {
    const updatedOrden = await axios.$put(
      `/ordenesCompra/${id}`,
      { orden },
      {
        headers: { Authorization: `Bearer ${userToken}` },
      }
    )
    return formatOrden(updatedOrden.data)
  },
  delete: async (axios, { id, userToken }) => {
    return await axios.$delete(`/ordenesCompra/${id}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  },
  getAllVales: async (axios, rango = {}) => {
    const params = {}
    if (rango.desde) params.desde = rango.desde
    if (rango.hasta) params.hasta = rango.hasta
    const response = await axios.$get('/valesCombustible', { params })
    return response.data.map(formatVale)
  },
  getValesSingle: async (axios, { id }) => {
    const response = await axios.$post('/valesCombustible/single',
      { id }
    );
    return response.data.map(formatVale)
  },
  generarVales: async (axios, { payload }) => {
    const createdVales = await axios.$post(
      '/valesCombustible',
      { payload },
    )
    return createdVales.data.map(formatVale)
  },
  consumirVale: async (axios, id, { vale }) => {
    axios.setHeader('Access-Control-Allow-Origin', true)
    const updated = await axios.$put(
      `/valesCombustible/${id}`,
      { vale },
    )
    return formatVale(updated)
  },
  anularVale: async (axios, { id, userToken }) =>{
    return await axios.$post(`/valesCombustible/anular/${id}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  },

  getProveedores: async (axios) => {
    const response = await axios.$get('/proveedores')
    return response.data.map(formatProveedor)
  },
}

