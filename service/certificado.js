const formatCertif = (CertifResponse) => ({
  id: CertifResponse._id,
  obra: CertifResponse.obra,
  items: CertifResponse.items.map(formatItem),
  redeterminado: CertifResponse.redeterminado ? new Date(CertifResponse.redeterminado).toLocaleDateString('es-AR') : null,
})

const formatItem = (ItemsData) => ({
  item: ItemsData.item,
  contratado: ItemsData.contratado,
  anticipo: ItemsData.anticipo,
  avance: ItemsData.avance,
  saldo: ItemsData.saldo,
})

export default {
  getLatest: async (axios,
    //  { skip = 0, limit = 6 }
     ) => {
    const certifsResponse = await axios.$get('/certificados', {
      // params: {
      //   skip,
      //   limit,
      // },
    })
    return certifsResponse.data.map(formatCertif)
  },
  search: async (
    axios,
    { obra }
  ) => {
    const filesResponse = await axios.$post('/certificados/search', {
      obra,
      // agrego condicionalmente los parámetros de busqueda
      // (no se agregan los que están vacíos)
      // ...(obra.length && { obra }),
      // ...(objeto.length && { objeto }),
      // ...(adjudicado.length && { adjudicado }),
    })
    return filesResponse.data.map(formatCertif)
  },
  getSingle: async (axios, { id }) => {
    const certifResponse = await axios.$get(`/certificados/${id}`)
    return formatCertif(certifResponse.data)
  },
  // searchCertifs: async (
  //   axios,
  //   { expediente = '', objeto = '', adjudicado = '' }
  // ) => {
  //   const certifsResponse = await axios.$post('/certificados/search', {
  //     // agrego condicionalmente los parámetros de busqueda
  //     // (no se agregan los que están vacíos)
  //     ...(expediente.length && { expediente }),
  //     ...(objeto.length && { objeto }),
  //     ...(adjudicado.length && { adjudicado }),
  //   })
  //   return certifsResponse.data.map(formatCertif)
  // },
  create: async (axios, { certificado, userToken }) => {
    const createdCertif = await axios.$post(
      '/certificados',
      { certificado },
      {
        headers: { Authorization: `Bearer ${userToken}` },
      }
    )
    return formatCertif(createdCertif.data)
  },
  update: async (axios, { certificado, userToken }) => {
    axios.setHeader('Access-Control-Allow-Origin', true)
    const updated = await axios.$put(
      `/certificados/${certificado.id}`,
      { obra },
      {
        headers: { Authorization: `Bearer ${userToken}` },
      }
    )
    return formatCertif(updated.data)
  },
  // Faltaba recibir userToken: la llamada fallaba antes de salir y el certificado nunca se eliminaba.
  delete: async (axios, { certificado, userToken }) => {
    return await axios.$delete(`/certificados/${certificado.id}`,
    { headers: { Authorization: `Bearer ${userToken}`}
   })
  },
}

