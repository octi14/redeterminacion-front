// Tutoriales guiados: oscurecen la pantalla y recorren la interfaz con globos, paso a paso (driver.js).
// Los recorridos se declaran en config/tutoriales.js y cada paso apunta a un elemento marcado con `data-tour`.
// Uso: `<Banner tutorial="id">` muestra el botón «Ver tutorial»; la página llama a `this.$tutorial?.ofrecer('id')`
// cuando terminó de cargar, para abrirlo solo la primera vez que la persona entra.

// Margen para que la página termine de dibujarse (y para que un modal que se abre solo llegue a mostrarse).
const ESPERA_INICIAL_MS = 600

export default defineNuxtPlugin((nuxtApp) => {
  let recorrido = null // instancia de driver.js en curso
  let turno = 0 // cambia al abrir o cerrar un tutorial: descarta los arranques que quedaron viejos

  const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  // Se recuerda por usuario: en una PC compartida cada persona ve su tutorial la primera vez.
  const clave = (id) => `tutorial-visto:${id}:${useUserStore().username || 'sin-usuario'}`
  const visto = (id) => {
    try {
      return localStorage.getItem(clave(id)) === '1'
    } catch (error) {
      return true // sin almacenamiento no se puede recordar: mejor no abrirlo en cada visita
    }
  }
  const marcarVisto = (id) => {
    try {
      localStorage.setItem(clave(id), '1')
    } catch (error) {
      // sin almacenamiento disponible: el tutorial sigue abriéndose desde el botón
    }
  }

  const visible = (elemento) => {
    const { width, height } = elemento.getBoundingClientRect()
    return width > 0 && height > 0
  }
  const buscar = (selector) => [...document.querySelectorAll(selector)].find(visible) || null
  const botonDe = (id) => `[data-tutorial="${id}"]`

  const armarPasos = (id, definicion) => {
    const contexto = { can: nuxtApp.$can }
    const resolver = (valor) => (typeof valor === 'function' ? valor(contexto) : valor)

    const pasos = definicion.pasos.flatMap((paso) => {
      if (paso.permiso && !nuxtApp.$can(paso.permiso)) return []
      const popover = { title: resolver(paso.titulo), description: resolver(paso.texto) }
      if (paso.lado) popover.side = paso.lado
      if (!paso.elemento) return [{ popover }] // sin elemento: globo centrado

      const selector = `[data-tour="${paso.elemento}"]`
      if (buscar(selector)) return [{ element: () => buscar(selector), popover }]
      // El elemento no está en pantalla (depende del rol o del estado de los datos):
      // el paso se saltea, salvo que tenga un texto para explicarlo igual.
      return paso.textoSiFalta ? [{ popover: { ...popover, description: resolver(paso.textoSiFalta) } }] : []
    })

    if (pasos.length && buscar(botonDe(id))) {
      pasos.push({
        element: () => buscar(botonDe(id)),
        popover: {
          title: '¡Listo!',
          description: 'Podés volver a ver este tutorial cuando quieras con el botón «Ver tutorial».',
        },
      })
    }
    return pasos
  }

  const cerrar = () => {
    turno += 1
    if (!recorrido) return
    const anterior = recorrido
    recorrido = null
    anterior.destroy()
  }

  const iniciar = async (id) => {
    cerrar()
    const miTurno = turno
    const [{ driver }, { TUTORIALES }] = await Promise.all([
      import('driver.js'),
      import('~/config/tutoriales'),
      import('driver.js/dist/driver.css'),
    ])
    if (miTurno !== turno) return false

    const definicion = TUTORIALES[id]
    const pasos = definicion ? armarPasos(id, definicion) : []
    if (!pasos.length) return false

    const sinAnimaciones = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const instancia = driver({
      steps: pasos,
      popoverClass: 'tutorial-globo',
      showProgress: true,
      progressText: 'Paso {{current}} de {{total}}',
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Entendido',
      closeBtnLabel: 'Cerrar el tutorial',
      overlayColor: '#000',
      overlayOpacity: 0.7,
      stagePadding: 8,
      stageRadius: 8,
      animate: !sinAnimaciones,
      smoothScroll: !sinAnimaciones,
      // Un clic afuera no cierra (se sale con la X, Esc o «Entendido») y lo resaltado no se puede accionar:
      // así nadie pierde el recorrido ni navega a otra pantalla por un clic accidental.
      overlayClickBehavior: 'none',
      disableActiveInteraction: true,
      skipMissingElement: true,
      onDestroyed: () => {
        marcarVisto(id)
        if (recorrido === instancia) recorrido = null
      },
    })
    recorrido = instancia
    instancia.drive()
    return true
  }

  // Abre el tutorial solo la primera vez que la persona entra a la pantalla.
  const ofrecer = async (id) => {
    if (visto(id)) return
    const miTurno = turno
    await esperar(ESPERA_INICIAL_MS)
    // Se descarta si la persona ya salió de la pantalla, abrió el tutorial a mano o hay un modal a la vista
    // (datos de la funeraria incompletos, sesión vencida): queda para la próxima visita.
    if (miTurno !== turno || recorrido || !buscar(botonDe(id)) || document.querySelector('.modal.show')) return
    await iniciar(id)
  }

  return { provide: { tutorial: { iniciar, ofrecer, cerrar } } }
})
