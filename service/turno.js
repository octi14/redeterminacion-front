const formatTurno = (TurnoResponse) => ({
  id: TurnoResponse._id,
  dia: new Date(TurnoResponse.dia).toLocaleDateString('es-AR'),
  horario: TurnoResponse.horario,
  nombre: TurnoResponse.nombre,
  dni: TurnoResponse.dni,
  domicilio: TurnoResponse.domicilio,
  mail: TurnoResponse.mail,
  status: TurnoResponse.status,
  nroTramite: TurnoResponse.nroTramite,
  observaciones: TurnoResponse.observaciones,
  tipoTramite: TurnoResponse.tipoTramite,
  nombreSolicitante: TurnoResponse.nombreSolicitante ?? null,
  nombreTurno: TurnoResponse.nombreTurno ?? TurnoResponse.nombre ?? null,
  nroLegajoComercial: TurnoResponse.nroLegajoComercial ?? null,
  createdAt: new Date(TurnoResponse.createdAt).toLocaleDateString('es-AR'),
})

export default {
  getAll: async (axios,
     ) => {
    const turnosResponse = await axios.$get('/turnos/', {
    })
    return turnosResponse.data.map(formatTurno)
  },
  // Público: solo día y horario de los turnos tomados (para el formulario de reserva).
  getOcupados: async (axios) => {
    const response = await axios.$get('/turnos/ocupados')
    return response.data.map((turno) => ({
      dia: new Date(turno.dia).toLocaleDateString('es-AR'),
      horario: turno.horario,
    }))
  },
  // search: async (
  //   axios,
  //   { categoria }
  // ) => {
  //   const filesResponse = await axios.$post('/turnos/search', {
  //     categoria,
  //   })
  //   return filesResponse.data.map(formatTurno)
  // },
  // searchSingle: async (
  //   axios,
  //   { nombre, link }
  // ) => {
  //   const filesResponse = await axios.$post('/turnos/searchSingle', {
  //     nombre,
  //     link,
  //   })
  //   return formatTurno(filesResponse.data)
  // },
  getSingle: async (axios, { nroTramite }) => {
    const turnoResponse = await axios.$get(`/turnos/nroTramite/${nroTramite}`)
    const turnos = turnoResponse.data || []
    if(turnos.length > 0){
      // Un trámite puede tener un turno cancelado y otro nuevo: vale el más reciente que no esté cancelado.
      const vigentes = turnos.filter((turno) => turno.status !== 'Cancelado')
      const candidatos = vigentes.length > 0 ? vigentes : turnos
      const masReciente = candidatos.reduce((a, b) => (new Date(b.createdAt) >= new Date(a.createdAt) ? b : a))
      return formatTurno(masReciente)
    }
  },
  getById: async (axios, { id }) => {
    const turnoResponse = await axios.$get(`/turnos/${id}`)
    return formatTurno(turnoResponse.data)
  },
  create: async (axios, { turno, userToken, notificacion }) => {
    const createdTurno = await axios.$post(
      '/turnos/',
      { turno, notificacion }
    )
    return formatTurno(createdTurno.data)
  },
  update: async (axios, { id, turno, userToken, notificacion }) => {
    axios.setHeader('Access-Control-Allow-Origin', true)
    const updated = await axios.$put(
      `/turnos/${id}`,
      { turno, notificacion },
      {
        headers: { Authorization: `Bearer ${userToken}` },
      }
    )
    return formatTurno(updated.data)
  },
  delete: async (axios, { id, userToken }) => {
    return await axios.$delete(`/turnos/${id}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
  },
}

