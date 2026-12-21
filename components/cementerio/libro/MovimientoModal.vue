<template>
  <b-modal
    :model-value="modelValue"
    :title="titulo"
    size="xl"
    title-class="text-light"
    header-bg-variant="success"
    centered
    scrollable
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
    @shown="irArriba"
  >
    <div ref="alertas">
      <b-alert v-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>

      <b-alert v-if="candidatos.length" :model-value="true" variant="warning">
        <strong>Ya hay óbitos con el mismo documento o con un apellido y nombre parecidos.</strong>
        Revisá que no sea la misma persona antes de continuar:
        <ul class="mb-2 mt-2">
          <li v-for="candidato in candidatos" :key="candidato.id">
            {{ candidato.apellido }}, {{ candidato.nombre }} · Nº de orden {{ candidato.numeroOrden }} · Foja {{ candidato.foja }}
          </li>
        </ul>
        <b-button size="sm" variant="warning" :disabled="enviando" @click="enviar(true)">
          Es otra persona, continuar
        </b-button>
      </b-alert>
    </div>

    <!-- Inhumación: datos que ya cargó la funeraria -->
    <section v-if="esInhumacion" class="mb-4">
      <h5 class="text-success">Declaración de la funeraria</h5>
      <DeclaracionSelector v-if="!declaracion" @seleccionar="seleccionarDeclaracion" />
      <div v-else class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <b-alert :model-value="true" variant="info" class="mb-0 flex-grow-1">
          <strong>{{ nombreCompleto(declaracion.fallecido) }}</strong>, declarado por {{ declaracion.funeraria }}
          para {{ nombreSepultura(declaracion.tipoSepultura) }}.
          Revisá los datos completados y agregá los que faltan.
        </b-alert>
        <b-button size="sm" variant="outline-secondary" :disabled="enviando" @click="quitarDeclaracion">Quitar</b-button>
      </div>
    </section>

    <!-- Elección del óbito (traslado, exhumación y observación) -->
    <section v-if="!esInhumacion" class="mb-4">
      <h5 class="text-success">Óbito</h5>

      <ObitoSelector v-if="modo === 'buscar'" @seleccionar="seleccionar" @no-registrado="marcarNoRegistrado" />

      <div v-else-if="modo === 'registrado'" class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <strong>{{ nombreCompleto(obitoSeleccionado.fallecido) }}</strong>
          <b-badge class="ms-2" :variant="estadoInfo(obitoSeleccionado.estado).variant">
            {{ estadoInfo(obitoSeleccionado.estado).text }}
          </b-badge>
          <small class="text-muted d-block">Óbito ya registrado: los datos se muestran sin posibilidad de edición.</small>
        </div>
        <b-button v-if="!obitoInicial" size="sm" variant="outline-secondary" @click="volverABuscar">Cambiar óbito</b-button>
      </div>

      <div v-else class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <b-alert :model-value="true" variant="info" class="mb-0 flex-grow-1">
          <strong>Óbito no registrado.</strong> Completá los datos tal como figuran en el libro en papel.
          Al guardar, el óbito se da de alta junto con este movimiento. Como su sepultura nunca se descontó de los
          espacios disponibles, dejarla no suma un lugar libre.
        </b-alert>
        <b-button size="sm" variant="outline-secondary" @click="volverABuscar">Volver a buscar</b-button>
      </div>

      <b-alert v-if="bloqueo" :model-value="true" variant="danger" class="mt-3 mb-0">{{ bloqueo }}</b-alert>
    </section>

    <template v-if="modo !== 'buscar'">
      <section class="mb-4">
        <h5 class="text-success">Datos del óbito</h5>
        <ObitoFields
          v-model="form.obito"
          :disabled="modo === 'registrado'"
          :exigir-fecha-fallecimiento="esInhumacion"
          :sugerencia-numero-orden="esInhumacion ? sugerenciaNumeroOrden : null"
        />
      </section>

      <!-- Inhumación: sepultura de destino -->
      <section v-if="esInhumacion" class="mb-4">
        <h5 class="text-success">Sepultura</h5>
        <UbicacionFields v-model="form.ubicacionHacia" :espacios="espacios" />
      </section>

      <!-- Ubicación actual / de origen de un óbito existente o no registrado -->
      <section v-if="!esInhumacion && mostrarUbicacionOrigen" class="mb-4">
        <h5 class="text-success">{{ tituloUbicacionOrigen }}</h5>
        <UbicacionFields v-model="form.ubicacionDesde" :disabled="modo === 'registrado'" />
      </section>
      <b-alert v-else-if="!esInhumacion && modo === 'registrado'" :model-value="true" variant="secondary" class="mb-4">
        El óbito no tiene una ubicación actual dentro del cementerio.
      </b-alert>

      <!-- Traslado: destino -->
      <section v-if="tipo === 'TRASLADO'" class="mb-4">
        <h5 class="text-success">Destino del traslado</h5>
        <div class="mb-3 d-flex gap-4">
          <b-form-radio v-model="form.destinoTipo" name="destino-tipo" value="interno">Dentro del cementerio</b-form-radio>
          <b-form-radio v-model="form.destinoTipo" name="destino-tipo" value="externo">Fuera del cementerio</b-form-radio>
        </div>
        <UbicacionFields v-if="form.destinoTipo === 'interno'" v-model="form.ubicacionHacia" :espacios="espacios" />
        <b-form-group v-else label="Destino *" label-for="movimiento-destino-externo">
          <b-form-input
            id="movimiento-destino-externo"
            v-model="form.destinoExterno"
            maxlength="300"
            placeholder="Ej: Cementerio de Dolores, Dolores"
          />
        </b-form-group>
      </section>

      <section>
        <h5 class="text-success">Movimiento</h5>
        <b-row>
          <b-col md="4" class="mb-2">
            <b-form-group :label="etiquetaFecha" label-for="movimiento-fecha">
              <b-form-input id="movimiento-fecha" v-model="form.fecha" type="date" :max="hoy" :state="errorFecha ? false : null" />
              <small v-if="errorFecha" class="text-danger d-block" role="alert">{{ errorFecha }}</small>
              <small v-if="tipo === 'OBSERVACION'" class="text-muted">Si lo dejás vacío se usa la fecha de hoy.</small>
            </b-form-group>
          </b-col>
          <b-col md="8" class="mb-2">
            <b-form-group :label="tipo === 'OBSERVACION' ? 'Observación *' : 'Observaciones'" label-for="movimiento-observaciones">
              <b-form-textarea id="movimiento-observaciones" v-model="form.observaciones" rows="3" maxlength="1000" />
            </b-form-group>
          </b-col>
        </b-row>
      </section>

      <section v-if="tipo === 'OBSERVACION'" class="mt-3">
        <ModificarEspacios v-model="form.modificaciones" :espacios="espacios" :mostrar-error="mostrarErrorEspacios" :disabled="enviando" />
      </section>
    </template>

    <template #footer>
      <div class="btn-container w-100">
        <b-button variant="secondary" :disabled="enviando" @click="$emit('update:modelValue', false)">Cancelar</b-button>
        <b-button variant="success" :disabled="!puedeEnviar" @click="enviar(false)">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Guardando...' : 'Guardar' }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import DeclaracionSelector from '~/components/cementerio/libro/DeclaracionSelector.vue'
import ModificarEspacios from '~/components/cementerio/libro/ModificarEspacios.vue'
import ObitoFields from '~/components/cementerio/libro/ObitoFields.vue'
import ObitoSelector from '~/components/cementerio/libro/ObitoSelector.vue'
import UbicacionFields from '~/components/cementerio/libro/UbicacionFields.vue'
import { ESTADOS_OBITO } from '~/config/cementerioLibro'
import { getErrorMessage } from '~/utils/cementerio'
import { declaracionToObito, emptyObito, emptyUbicacion, hoyInputDate, modificacionCompleta, modificacionesToPayload, nombreCompleto, nombreSepultura, obitoToForm, ubicacionToForm } from '~/utils/cementerioLibro'

const TITULOS = {
  INHUMACION: 'Registrar inhumación',
  TRASLADO: 'Registrar traslado',
  EXHUMACION: 'Registrar exhumación',
  OBSERVACION: 'Registrar observación',
}

const formVacio = () => ({
  fecha: '',
  obito: emptyObito(),
  ubicacionDesde: emptyUbicacion(),
  ubicacionHacia: emptyUbicacion(),
  destinoTipo: 'interno',
  destinoExterno: '',
  observaciones: '',
  modificaciones: [], // espacios que se suman o restan a mano (solo observación)
})

export default {
  components: { DeclaracionSelector, ModificarEspacios, ObitoFields, ObitoSelector, UbicacionFields },
  emits: ['update:modelValue', 'registrado'],
  props: {
    modelValue: { type: Boolean, default: false },
    tipo: { type: String, default: 'INHUMACION' },
    obitoInicial: { type: Object, default: null },
  },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    modo: 'buscar', // buscar | registrado | nuevo
    hoy: hoyInputDate(),
    obitoSeleccionado: null,
    declaracion: null, // fallecido declarado por la funeraria que se está inhumando
    form: formVacio(),
    sugerenciaNumeroOrden: null,
    espacios: null,
    mostrarErrorEspacios: false,
    enviando: false,
    error: '',
    candidatos: [],
  }),
  computed: {
    titulo() {
      return TITULOS[this.tipo] || 'Registrar movimiento'
    },
    esInhumacion() {
      return this.tipo === 'INHUMACION'
    },
    etiquetaFecha() {
      const etiquetas = {
        INHUMACION: 'Fecha de inhumación *',
        TRASLADO: 'Fecha del traslado *',
        EXHUMACION: 'Fecha de exhumación *',
        OBSERVACION: 'Fecha',
      }
      return etiquetas[this.tipo]
    },
    tituloUbicacionOrigen() {
      if (this.tipo === 'TRASLADO') return 'Ubicación de origen'
      if (this.tipo === 'EXHUMACION') return 'Sepultura de la que se exhuma'
      return 'Ubicación actual'
    },
    mostrarUbicacionOrigen() {
      if (this.modo === 'nuevo') return true
      return this.modo === 'registrado' && Boolean(this.obitoSeleccionado && this.obitoSeleccionado.ubicacionActual)
    },
    // Reglas que el backend también valida; acá se avisa antes de guardar.
    bloqueo() {
      if (this.modo !== 'registrado' || !this.obitoSeleccionado) return ''
      const estado = this.obitoSeleccionado.estado
      if (this.tipo === 'TRASLADO' && estado === 'TRASLADADO_EXTERNO') {
        return 'Este óbito figura trasladado fuera del cementerio; no se puede volver a trasladar.'
      }
      if (this.tipo === 'EXHUMACION' && estado === 'EXHUMADO') return 'Este óbito ya figura como exhumado.'
      if (this.tipo === 'EXHUMACION' && estado === 'TRASLADADO_EXTERNO') {
        return 'Este óbito figura trasladado fuera del cementerio.'
      }
      return ''
    },
    // Las mismas reglas de fechas que aplica el backend.
    errorFecha() {
      const { fecha, obito } = this.form
      if (!fecha) return ''
      if (fecha > this.hoy) return 'La fecha no puede ser posterior a hoy.'
      if (this.esInhumacion && obito.fallecimiento.fecha && fecha < obito.fallecimiento.fecha) {
        return 'La fecha de inhumación no puede ser anterior a la de fallecimiento.'
      }
      return ''
    },
    fallecimientoFuturo() {
      const fecha = this.form.obito.fallecimiento.fecha
      return this.modo === 'nuevo' && Boolean(fecha) && fecha > this.hoy
    },
    puedeEnviar() {
      if (this.enviando || this.modo === 'buscar' || this.bloqueo) return false
      if (this.errorFecha || this.fallecimientoFuturo) return false
      const f = this.form
      if (this.tipo === 'OBSERVACION' ? !f.observaciones.trim() : !f.fecha) return false

      if (this.esInhumacion || this.modo === 'nuevo') {
        const o = f.obito
        if (!String(o.numeroOrden).trim() || !String(o.foja).trim()) return false
        if (!o.fallecido.apellido.trim() || !o.fallecido.nombre.trim()) return false
        if (this.esInhumacion && !o.fallecimiento.fecha) return false
      }
      if (this.esInhumacion && !f.ubicacionHacia.tipo) return false
      if (!this.esInhumacion && this.modo === 'nuevo' && !f.ubicacionDesde.tipo) return false
      if (this.tipo === 'TRASLADO') {
        if (f.destinoTipo === 'interno' && !f.ubicacionHacia.tipo) return false
        if (f.destinoTipo === 'externo' && !f.destinoExterno.trim()) return false
      }
      return true
    },
  },
  watch: {
    modelValue(abierto) {
      if (abierto) this.iniciar()
    },
  },
  methods: {
    // El modal conserva el desplazamiento de la vez anterior; al reabrirlo tiene que empezar desde arriba.
    irArriba() {
      const cuerpo = this.$refs.alertas && this.$refs.alertas.closest('.modal-body')
      if (cuerpo) cuerpo.scrollTop = 0
    },
    nombreCompleto,
    nombreSepultura,
    estadoInfo(estado) {
      return ESTADOS_OBITO[estado] || { text: estado, variant: 'secondary' }
    },
    async iniciar() {
      this.error = ''
      this.candidatos = []
      this.hoy = hoyInputDate()
      this.form = formVacio()
      this.obitoSeleccionado = null
      this.declaracion = null
      this.sugerenciaNumeroOrden = null
      this.espacios = null
      this.mostrarErrorEspacios = false
      this.cargarEspacios()

      if (this.esInhumacion) {
        this.modo = 'nuevo'
        try {
          this.sugerenciaNumeroOrden = await useCementerioLibroStore().getSiguienteNumeroOrden()
          this.form.obito.numeroOrden = this.sugerenciaNumeroOrden
        } catch (error) {
          this.sugerenciaNumeroOrden = null
        }
      } else if (this.obitoInicial) {
        this.seleccionar(this.obitoInicial)
      } else {
        this.modo = 'buscar'
      }
    },
    async cargarEspacios() {
      try {
        this.espacios = await useCementerioLibroStore().getEspacios()
      } catch (error) {
        this.espacios = null // sin datos de espacios el formulario funciona igual
      }
    },
    seleccionar(obito) {
      this.obitoSeleccionado = obito
      this.modo = 'registrado'
      this.form.obito = obitoToForm(obito)
      this.form.ubicacionDesde = ubicacionToForm(obito.ubicacionActual)
    },
    // Escribe en el formulario solo los campos que trae la declaración; el resto queda como estaba.
    completarDesdeDeclaracion(datos, tipoSepultura) {
      const { obito } = this.form
      this.form.obito = {
        ...obito,
        fallecido: { ...obito.fallecido, ...datos.fallecido },
        fallecimiento: { ...obito.fallecimiento, ...datos.fallecimiento },
        familiarResponsable: { ...obito.familiarResponsable, ...datos.familiarResponsable },
      }
      this.form.ubicacionHacia = { ...this.form.ubicacionHacia, tipo: tipoSepultura }
      this.error = ''
      this.candidatos = []
    },
    seleccionarDeclaracion(declaracion) {
      this.declaracion = declaracion
      this.completarDesdeDeclaracion(declaracionToObito(declaracion), declaracion.tipoSepultura)
    },
    quitarDeclaracion() {
      this.declaracion = null
      this.completarDesdeDeclaracion(declaracionToObito({ fallecido: {} }), '')
    },
    marcarNoRegistrado() {
      this.obitoSeleccionado = null
      this.modo = 'nuevo'
      this.form.obito = emptyObito()
      this.form.ubicacionDesde = emptyUbicacion()
    },
    volverABuscar() {
      this.obitoSeleccionado = null
      this.modo = 'buscar'
      this.form.obito = emptyObito()
      this.form.ubicacionDesde = emptyUbicacion()
      this.error = ''
      this.candidatos = []
    },
    armarPayload(confirmarPosibleDuplicado) {
      const f = this.form
      const payload = { tipo: this.tipo, observaciones: f.observaciones }
      if (f.fecha) payload.fecha = f.fecha

      if (this.esInhumacion) {
        payload.obito = f.obito
        payload.ubicacionHacia = f.ubicacionHacia
        if (this.declaracion) payload.declaracionId = this.declaracion._id
      } else {
        if (this.modo === 'registrado') {
          payload.obitoId = this.obitoSeleccionado._id
        } else {
          payload.obito = f.obito
          payload.ubicacionDesde = f.ubicacionDesde
        }
        if (this.tipo === 'TRASLADO') {
          if (f.destinoTipo === 'interno') payload.ubicacionHacia = f.ubicacionHacia
          else payload.destinoExterno = f.destinoExterno
        }
      }
      if (this.tipo === 'OBSERVACION') payload.modificacionesEspacios = modificacionesToPayload(f.modificaciones)
      if (confirmarPosibleDuplicado) payload.confirmarPosibleDuplicado = true
      return payload
    },
    async enviar(confirmarPosibleDuplicado = false) {
      if (this.enviando) return
      this.mostrarErrorEspacios = !this.form.modificaciones.every(modificacionCompleta)
      if (this.mostrarErrorEspacios) return
      this.enviando = true
      this.error = ''
      this.candidatos = []
      try {
        const resultado = await useCementerioLibroStore().registrarMovimiento(this.armarPayload(confirmarPosibleDuplicado))
        this.showToast('El movimiento fue registrado.', { variant: 'success', solid: true })
        this.$emit('registrado', resultado)
        this.$emit('update:modelValue', false)
      } catch (error) {
        const data = (error && (error.data || (error.response && error.response.data))) || {}
        if (data.code === 'POSIBLE_DUPLICADO') {
          this.candidatos = data.candidatos || []
        } else {
          this.error = getErrorMessage(error, 'No se pudo registrar el movimiento.')
        }
        this.$nextTick(() => {
          if (this.$refs.alertas && this.$refs.alertas.scrollIntoView) {
            this.$refs.alertas.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          }
        })
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>
