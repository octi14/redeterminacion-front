<template>
  <div class="page main-background">
    <Banner title="Declaración jurada de fallecidos" tutorial="cementerio-declaracion" />
    <LoadingOverlay :show="enviando" :message="mensajeEspera" />

    <b-container class="py-4">
      <b-alert v-if="loadError" :model-value="true" variant="danger">
        No se pudieron cargar los períodos. {{ loadError }}
      </b-alert>

      <LoadingState v-if="loading && !periodos.length" text="Cargando períodos y declaraciones juradas..." variant="success" size="lg" />

      <b-card class="shadow-card mb-4 hero-card">
        <b-row align-v="center">
          <b-col md="8" data-tour="declaracion-funeraria">
            <div class="text-muted mb-1">Funeraria</div>
            <b-form-select
              v-if="esMaster"
              v-model="funerariaSeleccionada"
              aria-label="Funeraria"
              class="mb-3"
              :options="funerarias"
            />
            <h2 v-else class="text-success mb-2">{{ funerariaNombre }}</h2>
            <p class="mb-0">
              Administrá los fallecidos y las declaraciones juradas mensuales de la funeraria.
            </p>
          </b-col>
          <b-col md="4" class="text-md-end mt-3 mt-md-0">
            <b-button v-if="puedeCargar" variant="success" size="lg" class="btn-nuevo" data-tour="declaracion-nuevo" :to="nuevoFallecidoRoute" :disabled="nuevoFallecidoDeshabilitado">
              <i class="bi bi-plus-circle me-1"></i> Nuevo fallecido
            </b-button>
          </b-col>
        </b-row>

        <div v-if="funerariaDatos" class="funeraria-datos mt-3 pt-3" data-tour="declaracion-datos">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <strong class="text-success">Datos de la funeraria</strong>
            <b-button v-if="puedeEditarDatos" size="sm" variant="outline-success" @click="showFunerariaDatos = true">
              <i class="bi bi-pencil me-1"></i>{{ datosFaltantes.length ? 'Completar datos' : 'Editar datos' }}
            </b-button>
          </div>
          <b-row>
            <b-col v-for="campo in camposFuneraria" :key="campo.key" sm="6" lg="4" class="mb-2">
              <small class="text-muted d-block">{{ campo.label }}</small>
              <strong v-if="funerariaDatos[campo.key]">{{ funerariaDatos[campo.key] }}</strong>
              <span v-else class="text-danger">Sin completar</span>
            </b-col>
          </b-row>
        </div>

        <b-alert v-if="datosFaltantes.length" :model-value="true" variant="warning" class="mt-3 mb-0">
          <strong>Completá los datos de la funeraria antes de cargar fallecidos.</strong>
          Falta: {{ datosFaltantes.map(campo => campo.label).join(', ') }}.
          <template v-if="!puedeEditarDatos">Se completan desde "Administrar funerarias".</template>
        </b-alert>
        <b-alert v-if="funerariaInactiva" :model-value="true" variant="danger" class="mt-3 mb-0">
          <strong>La funeraria está inactiva.</strong>
          Se pueden consultar las declaraciones, pero no cargar fallecidos, modificarlos, confirmar ni corregir períodos.
          Si tenés alguna duda, comunicate con <a href="mailto:recaudaciones@gesell.gob.ar">recaudaciones@gesell.gob.ar</a>.
        </b-alert>
      </b-card>

      <AvisosCarrusel :key="funerariaSeleccionada" data-tour="declaracion-avisos" :avisos="avisosPeriodos" @accion="aviso => aviso.abrir()" />

      <b-card v-if="periodoAbierto" class="shadow-card mb-4">
        <b-row align-v="center" class="mb-3" data-tour="declaracion-periodo">
          <b-col>
            <h3 class="text-success mb-1">Período actual: {{ periodoLabel(periodoAbierto) }}</h3>
            <div class="text-muted">
              Desde {{ fecha(periodoAbierto.fechaInicio) }} hasta {{ fecha(periodoAbierto.fechaFin) }}
            </div>
          </b-col>
          <b-col cols="auto">
            <b-badge variant="success" pill class="estado-badge">Abierto</b-badge>
          </b-col>
        </b-row>
        <PeriodSummary :periodo="periodoAbierto" data-tour="declaracion-resumen" />
        <div v-if="(periodoAbierto.fallecidos || []).length" class="filtros-listado mt-3">
          <b-row>
            <b-col md="6">
              <b-form-group label-for="fallecidos-busqueda">
                <template #label><i class="bi bi-search"></i> Buscar fallecido</template>
                <b-form-input id="fallecidos-busqueda" v-model="fallecidosBusqueda" placeholder="Ingresá nombre, apellido o documento" />
              </b-form-group>
            </b-col>
            <b-col cols="6" md="3">
              <b-form-group label-for="fallecidos-sepultura">
                <template #label><i class="bi bi-funnel-fill"></i> Sepultura</template>
                <b-form-select id="fallecidos-sepultura" v-model="fallecidosSepultura" :options="sepulturaFilterOptions" />
              </b-form-group>
            </b-col>
            <b-col cols="6" md="3">
              <b-form-group label-for="fallecidos-condicion">
                <template #label><i class="bi bi-funnel-fill"></i> Condición</template>
                <b-form-select id="fallecidos-condicion" v-model="fallecidosCondicion" :options="condicionFilterOptions" />
              </b-form-group>
            </b-col>
          </b-row>
        </div>
        <b-table
          stacked="md"
          head-row-variant="warning"
          class="table-cabecera-interna mt-2"
          data-tour="declaracion-fallecidos"
          :items="fallecidosPaginados"
          :fields="camposFallecidos"
          empty-text="Todavía no hay fallecidos cargados en este período."
          show-empty
        >
          <template #cell(nombre)="row">{{ nombreFallecido(row.item) }}</template>
          <template #cell(tipoSepultura)="row">{{ sepulturaLabel(row.item.tipoSepultura) }}</template>
          <template #cell(importe)="row">
            <b-badge v-if="row.item.condicionPago === 'EXENTO'" variant="info" class="estado-badge">Exento</b-badge>
            <span v-else>{{ moneda(row.item.precioAplicado) }}</span>
          </template>
          <template #cell(acciones)="row">
            <div class="acciones-fila">
              <b-button v-if="puedeCargar" size="sm" variant="outline-secondary" title="Editar" aria-label="Editar" :to="`/cementerio/certificado_defuncion/form?id=${row.item.id || row.item._id}`">
                <i class="bi bi-pen"></i>
              </b-button>
              <b-button v-if="puedeCargar" size="sm" variant="outline-danger" title="Eliminar" aria-label="Eliminar" @click="pedirEliminacion(row.item)">
                <i class="bi bi-trash"></i>
              </b-button>
            </div>
          </template>
        </b-table>
        <ListPagination v-model="fallecidosPage" :total-rows="fallecidosFiltrados.length" :per-page="perPage" />
      </b-card>

      <b-card class="shadow-card">
        <h3 class="text-success mb-3">Declaraciones anteriores</h3>
        <div v-if="periodosAnteriores.length" class="filtros-listado">
          <b-row>
            <b-col md="6">
              <b-form-group label-for="periodos-busqueda">
                <template #label><i class="bi bi-search"></i> Buscar declaración</template>
                <b-form-input id="periodos-busqueda" v-model="periodosBusqueda" placeholder="Ingresá funeraria, mes o año" />
              </b-form-group>
            </b-col>
            <b-col cols="6" md="3">
              <b-form-group label-for="periodos-estado">
                <template #label><i class="bi bi-funnel-fill"></i> Estado</template>
                <b-form-select id="periodos-estado" v-model="periodosEstado" :options="periodoEstadoOptions" />
              </b-form-group>
            </b-col>
            <b-col cols="6" md="3">
              <b-form-group label-for="periodos-anio">
                <template #label><i class="bi bi-funnel-fill"></i> Año</template>
                <b-form-select id="periodos-anio" v-model="periodosAnio" :options="periodoAnioOptions" />
              </b-form-group>
            </b-col>
          </b-row>
        </div>
        <b-table
          stacked="md"
          head-row-variant="warning"
          class="table-cabecera-interna"
          data-tour="declaracion-anteriores"
          :items="periodosPaginados"
          :fields="camposPeriodos"
          :busy="loading"
          empty-text="No hay declaraciones anteriores."
          show-empty
        >
          <template #table-busy>
            <LoadingState text="Cargando..." variant="primary" />
          </template>
          <template #cell(periodo)="row">{{ periodoLabel(row.item) }}</template>
          <template #cell(funeraria)="row">{{ row.item.funeraria && row.item.funeraria.nombre || funerariaNombre }}</template>
          <template #cell(total)="row">{{ moneda(row.item.total) }}</template>
          <template #cell(estado)="row">
            <b-badge :variant="statusVariant(row.item.estado)" class="estado-badge">{{ estadoLabel(row.item.estado) }}</b-badge>
          </template>
          <template #cell(acciones)="row">
            <div class="acciones-fila">
              <b-button size="sm" variant="outline-secondary" title="Ver detalle" aria-label="Ver detalle" @click="abrirDetallePeriodo(row.item)">
                <i class="bi bi-eye"></i>
              </b-button>
            </div>
          </template>
        </b-table>
        <ListPagination v-model="periodosPage" :total-rows="periodosFiltrados.length" :per-page="perPage" />
      </b-card>
    </b-container>

    <b-modal v-model="showConfirmacion" title="Confirmar declaración jurada" title-class="text-light" header-bg-variant="success" size="lg" centered hide-footer>
      <template v-if="periodoSeleccionado">
        <p>
          Al confirmar, el período <strong>{{ periodoLabel(periodoSeleccionado) }}</strong> quedará bloqueado
          y será enviado a Recaudaciones.
        </p>
        <PeriodSummary :periodo="periodoSeleccionado" />
        <b-form-group class="mt-4" label="Comprobante de pago o transferencia mensual *">
          <b-form-file
            v-model="comprobanteMensual"
            accept=".pdf,image/*"
            browse-text="Examinar"
            placeholder="Seleccioná un archivo"
          />
        </b-form-group>
        <div class="btn-container mt-3">
          <b-button variant="secondary" :disabled="enviando" @click="showConfirmacion = false">Cancelar</b-button>
          <b-button variant="success" :disabled="!comprobanteMensual || enviando" @click="confirmarPeriodo">
            <b-spinner v-if="enviando" small class="me-2" />
            {{ enviando ? 'Confirmando...' : 'Confirmar período' }}
          </b-button>
        </div>
      </template>
    </b-modal>
    <b-modal v-model="showEliminacion" title="¿Eliminar el fallecido?" title-class="text-light" header-bg-variant="danger" centered hide-footer>
      <template v-if="fallecidoAEliminar">
        <p>
          Vas a eliminar a <strong>{{ nombreFallecido(fallecidoAEliminar) }}</strong> de la declaración de
          {{ periodoAbierto ? periodoLabel(periodoAbierto) : 'este período' }}.
        </p>
        <p class="text-muted mb-0">No se puede deshacer. Si era para cambiar los documentos, después cargalo de nuevo con «Nuevo fallecido».</p>
        <div class="btn-container mt-4">
          <b-button variant="secondary" :disabled="enviando" @click="showEliminacion = false">Cancelar</b-button>
          <b-button variant="danger" :disabled="enviando" @click="eliminarFallecido">Eliminar fallecido</b-button>
        </div>
      </template>
    </b-modal>
    <CorreccionModal
      v-model="showCorreccion"
      :periodo="periodoCorreccion"
      @actualizar="cargar"
      @reenviado="periodoReenviado"
    />
    <DeclarationDetailModal v-model="showDetallePeriodo" :periodo="periodoDetalle" />
    <FunerariaDatosModal v-model="showFunerariaDatos" :funeraria="funerariaDatos" @guardado="cargar" />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.read', 'cementerio.update', 'cementerio.admin'],
})
</script>

<script>
import { TIPOS_SEPULTURA, ESTADOS_PERIODO } from '~/config/cementerio'
import {
  CAMPOS_FUNERARIA, archivoParaEnviar, camposApilables, formatCurrency, formatPeriodLabel, funerariaFaltantes, getErrorMessage, getStatusLabel, getStatusVariant,
} from '~/utils/cementerio'
import PeriodSummary from '~/components/cementerio/PeriodSummary.vue'
import LoadingOverlay from '~/components/cementerio/LoadingOverlay.vue'
import ListPagination from '~/components/cementerio/ListPagination.vue'
import DeclarationDetailModal from '~/components/cementerio/DeclarationDetailModal.vue'
import AvisosCarrusel from '~/components/cementerio/AvisosCarrusel.vue'
import CorreccionModal from '~/components/cementerio/CorreccionModal.vue'
import FunerariaDatosModal from '~/components/cementerio/FunerariaDatosModal.vue'

export default {
  components: { AvisosCarrusel, PeriodSummary, LoadingOverlay, ListPagination, DeclarationDetailModal, CorreccionModal, FunerariaDatosModal },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data() {
    return {
      loading: true,
      loadError: '',
      funerariaSeleccionada: '',
      showConfirmacion: false,
      showDetallePeriodo: false,
      showCorreccion: false,
      periodoCorreccionId: '',
      showFunerariaDatos: false,
      avisoDatosMostrado: false,
      camposFuneraria: CAMPOS_FUNERARIA,
      periodoSeleccionado: null,
      periodoDetalle: null,
      comprobanteMensual: null,
      enviando: false,
      showEliminacion: false,
      fallecidoAEliminar: null,
      mensajeEspera: 'Cargando períodos y declaraciones juradas...',
      perPage: 10,
      fallecidosPage: 1,
      fallecidosBusqueda: '',
      fallecidosSepultura: '',
      fallecidosCondicion: '',
      periodosPage: 1,
      periodosBusqueda: '',
      periodosEstado: '',
      periodosAnio: '',
      fallecidosFields: [
        { key: 'nombre', label: 'Fallecido' },
        { key: 'tipoSepultura', label: 'Sepultura' },
        { key: 'importe', label: 'Condición / importe' },
        { key: 'acciones', label: '' },
      ],
      periodosFields: [
        { key: 'periodo', label: 'Período' },
        { key: 'funeraria', label: 'Funeraria' },
        { key: 'cantidadFallecidos', label: 'Fallecidos' },
        { key: 'total', label: 'Total declarado' },
        { key: 'estado', label: 'Estado' },
        { key: 'acciones', label: '' },
      ],
    }
  },
  computed: {
    camposFallecidos() {
      return camposApilables(this.fallecidosFields)
    },
    camposPeriodos() {
      return camposApilables(this.periodosFields)
    },
    esMaster() {
      return this.$can('cementerio.admin')
    },
    todosLosPeriodos() {
      return useCementerioStore().periodos || []
    },
    funerarias() {
      const unique = new Map()
      this.todosLosPeriodos.forEach(periodo => {
        const funeraria = periodo.funeraria || {}
        const id = funeraria.id || funeraria._id || periodo.funerariaId
        if (id && !unique.has(id)) unique.set(id, { value: id, text: funeraria.nombre || funeraria.cuit || id })
      })
      return [...unique.values()]
    },
    periodos() {
      if (!this.esMaster || !this.funerariaSeleccionada) return this.todosLosPeriodos
      return this.todosLosPeriodos.filter(periodo => {
        const funeraria = periodo.funeraria || {}
        return (funeraria.id || funeraria._id || periodo.funerariaId) === this.funerariaSeleccionada
      })
    },
    periodoAbierto() {
      return this.periodos.find(periodo => periodo.estado === ESTADOS_PERIODO.ABIERTO)
    },
    pendientesConfirmacion() {
      return this.periodos.filter(periodo => periodo.estado === ESTADOS_PERIODO.PENDIENTE_CONFIRMACION)
    },
    periodosDevueltos() {
      return this.periodos.filter(periodo => periodo.estado === ESTADOS_PERIODO.RECHAZADO)
    },
    // Primero lo devuelto por Recaudaciones y después lo que falta confirmar.
    avisosPeriodos() {
      // Confirmar y corregir la declaración mensual es solo para el usuario responsable de la funeraria.
      const puedeConfirmar = this.$can('cementerio.confirm') && !this.funerariaInactiva
      const soloResponsable = this.funerariaInactiva
        ? 'No se puede hacer mientras la funeraria esté inactiva.'
        : 'Lo tiene que hacer el usuario responsable de la funeraria.'
      return [
        ...this.periodosDevueltos.map(periodo => ({
          key: periodo.id || periodo._id,
          variant: 'danger',
          titulo: `Recaudaciones devolvió la declaración de ${this.periodoLabel(periodo)}.`,
          texto: puedeConfirmar ? 'Corregí los comprobantes rechazados y volvé a enviarla.' : `Hay que corregir los comprobantes rechazados y volver a enviarla. ${soloResponsable}`,
          boton: puedeConfirmar ? 'Corregir comprobantes' : '',
          abrir: () => this.abrirCorreccion(periodo),
        })),
        ...this.pendientesConfirmacion.map(periodo => ({
          key: periodo.id || periodo._id,
          variant: 'warning',
          titulo: `La declaración de ${this.periodoLabel(periodo)} está lista para confirmar.`,
          texto: puedeConfirmar ? 'Revisá el resumen y adjuntá el comprobante del pago mensual.' : `Falta confirmarla y adjuntar el comprobante del pago mensual. ${soloResponsable}`,
          boton: puedeConfirmar ? 'Revisar y confirmar' : '',
          abrir: () => this.abrirConfirmacion(periodo),
        })),
      ]
    },
    periodoCorreccion() {
      return this.periodos.find(periodo => (periodo.id || periodo._id) === this.periodoCorreccionId) || null
    },
    periodosAnteriores() {
      return this.periodos
        .filter(periodo => periodo.estado !== ESTADOS_PERIODO.ABIERTO)
        .map(periodo => ({ ...periodo, cantidadFallecidos: periodo.cantidadFallecidos || (periodo.fallecidos || []).length }))
    },
    fallecidosFiltrados() {
      const term = this.fallecidosBusqueda.trim().toLowerCase()
      return (this.periodoAbierto && this.periodoAbierto.fallecidos || []).filter(item => {
        const obito = item.obito || {}
        const searchable = [obito.nombre, obito.apellido, obito.numeroDocumento].filter(Boolean).join(' ').toLowerCase()
        return (!term || searchable.includes(term))
          && (!this.fallecidosSepultura || item.tipoSepultura === this.fallecidosSepultura)
          && (!this.fallecidosCondicion || item.condicionPago === this.fallecidosCondicion)
      })
    },
    fallecidosPaginados() {
      return this.paginate(this.fallecidosFiltrados, this.fallecidosPage)
    },
    sepulturaFilterOptions() {
      return [{ value: '', text: 'Todas' }, ...TIPOS_SEPULTURA.map(item => ({ value: item.value, text: item.text }))]
    },
    condicionFilterOptions() {
      return [
        { value: '', text: 'Todas' },
        { value: 'PAGO', text: 'Pago' },
        { value: 'EXENTO', text: 'Exento' },
      ]
    },
    periodoEstadoOptions() {
      return [
        { value: '', text: 'Todos' },
        { value: 'PENDIENTE_CONFIRMACION', text: 'Pendiente de confirmación' },
        { value: 'EN_PROCESO', text: 'En proceso' },
        { value: 'APROBADO', text: 'Aprobado' },
        { value: 'RECHAZADO', text: 'Rechazado' },
      ]
    },
    periodoAnioOptions() {
      const years = [...new Set(this.periodosAnteriores.map(item => item.anio).filter(Boolean))].sort((a, b) => b - a)
      return [{ value: '', text: 'Todos' }, ...years.map(value => ({ value, text: String(value) }))]
    },
    periodosFiltrados() {
      const term = this.periodosBusqueda.trim().toLowerCase()
      return this.periodosAnteriores.filter(item => {
        const searchable = [
          this.periodoLabel(item),
          item.funeraria && item.funeraria.nombre,
          item.funeraria && item.funeraria.cuit,
        ].filter(Boolean).join(' ').toLowerCase()
        return (!term || searchable.includes(term))
          && (!this.periodosEstado || item.estado === this.periodosEstado)
          && (!this.periodosAnio || item.anio === this.periodosAnio)
      })
    },
    periodosPaginados() {
      return this.paginate(this.periodosFiltrados, this.periodosPage)
    },
    funerariaNombre() {
      const periodo = this.periodoAbierto || this.periodos[0]
      return periodo && periodo.funeraria && periodo.funeraria.nombre || 'Funeraria sin asignar'
    },
    // Quien administra ve la funeraria elegida (viene con cada período); la funeraria ve la suya.
    funerariaDatos() {
      if (this.esMaster) {
        const periodo = this.periodoAbierto || this.periodos[0]
        return (periodo && periodo.funeraria) || null
      }
      return useCementerioStore().miFuneraria
    },
    datosFaltantes() {
      return this.funerariaDatos ? funerariaFaltantes(this.funerariaDatos) : []
    },
    funerariaInactiva() {
      return Boolean(this.funerariaDatos) && this.funerariaDatos.activa === false
    },
    // Cargar, editar y eliminar fallecidos: el backend exige `cementerio.update`, una funeraria activa y el período abierto.
    puedeCargar() {
      return this.$can('cementerio.update') && !this.funerariaInactiva
    },
    puedeEditarDatos() {
      return !this.esMaster && this.$can('cementerio.update')
    },
    nuevoFallecidoDeshabilitado() {
      return (this.esMaster && !this.funerariaSeleccionada) || this.datosFaltantes.length > 0
    },
    nuevoFallecidoRoute() {
      return this.esMaster
        ? { path: '/cementerio/certificado_defuncion/form', query: { funerariaId: this.funerariaSeleccionada } }
        : '/cementerio/certificado_defuncion/form'
    },
  },
  watch: {
    fallecidosBusqueda() {
      this.fallecidosPage = 1
    },
    fallecidosSepultura() {
      this.fallecidosPage = 1
    },
    fallecidosCondicion() {
      this.fallecidosPage = 1
    },
    periodosBusqueda() {
      this.periodosPage = 1
    },
    periodosEstado() {
      this.periodosPage = 1
    },
    periodosAnio() {
      this.periodosPage = 1
    },
    funerariaSeleccionada() {
      this.fallecidosPage = 1
      this.periodosPage = 1
    },
    fallecidosFiltrados(items) {
      this.fallecidosPage = this.validPage(this.fallecidosPage, items.length)
    },
    periodosFiltrados(items) {
      this.periodosPage = this.validPage(this.periodosPage, items.length)
    },
  },
  async mounted() {
    await this.cargar()
    this.$tutorial?.ofrecer('cementerio-declaracion')
  },
  async activated() {
    await this.cargar()
  },
  methods: {
    moneda: formatCurrency,
    periodoLabel: formatPeriodLabel,
    statusVariant: getStatusVariant,
    async cargar() {
      this.loading = true
      this.loadError = ''
      try {
        if (this.esMaster) {
          await useCementerioStore().getPeriodos()
        } else {
          await useCementerioStore().getMisPeriodos()
        }
        if (this.esMaster && !this.funerariaSeleccionada && this.funerarias.length) {
          this.funerariaSeleccionada = this.funerarias[0].value
        }
      } catch (error) {
        this.loadError = getErrorMessage(error, 'No se pudieron cargar los períodos.')
      } finally {
        this.loading = false
      }
      await this.cargarDatosFuneraria()
    },
    // Los datos de la funeraria se piden antes de cargar fallecidos: si faltan, se abre la ventana para completarlos.
    async cargarDatosFuneraria() {
      if (this.esMaster) return
      try {
        await useCementerioStore().getMiFuneraria()
      } catch (error) {
        return // el panel de datos es informativo; el servidor igual valida al cargar un fallecido
      }
      if (this.datosFaltantes.length && this.puedeEditarDatos && !this.avisoDatosMostrado) {
        this.avisoDatosMostrado = true
        this.showFunerariaDatos = true
      }
    },
    notify(message, variant = 'success') {
      this.showToast(message, { variant })
    },
    paginate(items, page) {
      const start = (page - 1) * this.perPage
      return items.slice(start, start + this.perPage)
    },
    validPage(page, totalRows) {
      return Math.min(page, Math.max(1, Math.ceil(totalRows / this.perPage)))
    },
    fecha(value) {
      return value ? new Date(value).toLocaleDateString('es-AR') : '-'
    },
    nombreFallecido(item) {
      return [item.obito && item.obito.apellido, item.obito && item.obito.nombre].filter(Boolean).join(', ')
    },
    sepulturaLabel(value) {
      return (TIPOS_SEPULTURA.find(tipo => tipo.value === value) || {}).text || value
    },
    estadoLabel: getStatusLabel,
    abrirConfirmacion(periodo) {
      this.periodoSeleccionado = periodo
      this.comprobanteMensual = null
      this.showConfirmacion = true
    },
    pedirEliminacion(fallecido) {
      this.fallecidoAEliminar = fallecido
      this.showEliminacion = true
    },
    async eliminarFallecido() {
      if (this.enviando || !this.fallecidoAEliminar) return
      this.enviando = true
      this.mensajeEspera = 'Eliminando el fallecido...'
      try {
        await useCementerioStore().delete({ id: this.fallecidoAEliminar.id || this.fallecidoAEliminar._id })
        this.showEliminacion = false
        this.fallecidoAEliminar = null
        this.notify('El fallecido fue eliminado de la declaración.')
        await this.cargar()
      } catch (error) {
        this.showEliminacion = false
        this.notify(getErrorMessage(error, 'No se pudo eliminar el fallecido.'), 'danger')
      } finally {
        this.enviando = false
      }
    },
    abrirCorreccion(periodo) {
      this.periodoCorreccionId = periodo.id || periodo._id
      this.showCorreccion = true
    },
    async periodoReenviado() {
      this.notify('La declaración fue enviada nuevamente a Recaudaciones.')
      await this.cargar()
    },
    abrirDetallePeriodo(periodo) {
      this.periodoDetalle = periodo
      this.showDetallePeriodo = true
    },
    async confirmarPeriodo() {
      if (this.enviando) return
      this.enviando = true
      this.mensajeEspera = 'Confirmando el período y cargando el comprobante mensual...'
      try {
        const comprobantePagoMensual = await archivoParaEnviar(this.comprobanteMensual)
        await useCementerioStore().confirmarPeriodo({
          id: this.periodoSeleccionado.id || this.periodoSeleccionado._id,
          comprobantePagoMensual,
        })
        this.showConfirmacion = false
        this.notify('El período fue confirmado y enviado a Recaudaciones.')
        await this.cargar()
      } catch (error) {
        this.notify(getErrorMessage(error, 'No se pudo confirmar el período.'), 'danger')
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>

<style scoped>
.hero-card { border-left: 5px solid #19a02d; }
.funeraria-datos { border-top: 1px solid #e3ebe5; }
.btn-nuevo { width: 100%; }
@media (min-width: 768px) {
  .btn-nuevo { width: auto; }
}
</style>
