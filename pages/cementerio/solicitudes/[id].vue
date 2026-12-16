<template>
  <div class="page main-background">
    <Banner title="Revisión de declaración jurada" subtitle="Recaudaciones" />
    <LoadingOverlay :show="procesando" :message="mensajeEspera" />
    <b-container class="py-4">
      <b-alert v-if="loadError" :model-value="true" variant="danger">{{ loadError }}</b-alert>
      <LoadingState v-if="loading && !periodo" text="Cargando la declaración jurada..." variant="success" size="lg" />
      <template v-if="periodo">
        <b-card class="shadow-card mb-4">
          <b-row align-v="center">
            <b-col>
              <h2 class="text-success">{{ funerariaNombre }}</h2>
              <p class="mb-2">Período {{ periodoLabel(periodo) }}</p>
              <small class="text-muted d-block mb-1">Datos de la funeraria</small>
              <b-row class="funeraria-datos">
                <b-col v-for="campo in camposFuneraria" :key="campo.key" sm="6" lg="4" class="mb-1">
                  <small class="text-muted d-block">{{ campo.label }}</small>
                  <strong v-if="funeraria[campo.key]">{{ funeraria[campo.key] }}</strong>
                  <span v-else class="text-danger">Sin completar</span>
                </b-col>
              </b-row>
            </b-col>
            <b-col cols="auto">
              <b-badge :variant="statusVariant(periodo.estado)" pill class="estado-badge">{{ estadoLabel(periodo.estado) }}</b-badge>
            </b-col>
          </b-row>
          <PeriodSummary class="mt-4" :periodo="periodo" />
        </b-card>

        <b-card class="shadow-card mb-4">
          <h3 class="text-success mb-3">Comprobante mensual</h3>
          <b-row align-v="start">
            <b-col md="7">
              <template v-if="periodo.comprobantePagoMensual && periodo.comprobantePagoMensual.url">
                <img
                  v-if="comprobanteMensualEsImagen"
                  :src="periodo.comprobantePagoMensual.url"
                  alt="Comprobante de pago mensual"
                  class="comprobante-preview"
                >
                <div v-else class="d-flex align-items-center gap-2 text-muted mb-2">
                  <i class="bi bi-file-earmark-text" style="font-size: 2em"></i>
                  <span>Vista previa no disponible para este tipo de archivo.</span>
                </div>
                <div class="mt-2">
                  <a :href="periodo.comprobantePagoMensual.url" target="_blank" :download="periodo.comprobantePagoMensual.nombre || true" class="btn btn-sm btn-outline-success">
                    <i class="bi bi-download me-1"></i>Descargar comprobante
                  </a>
                </div>
              </template>
              <span v-else class="text-danger">No se recibió un comprobante mensual.</span>
            </b-col>
            <b-col md="5" class="d-flex align-items-center flex-wrap gap-2 justify-content-md-end mt-3 mt-md-0">
              <b-badge :variant="statusVariant(periodo.estadoRevisionPagoMensual)" class="estado-badge">
                {{ estadoLabel(periodo.estadoRevisionPagoMensual || 'PENDIENTE') }}
              </b-badge>
              <b-button size="sm" :variant="approveVariant(periodo.estadoRevisionPagoMensual)" title="Aprobar comprobante mensual" aria-label="Aprobar comprobante mensual" :disabled="procesando || periodo.estadoRevisionPagoMensual === 'APROBADO'" @click="revisarMensual('APROBADO')">
                <i class="bi bi-check-lg me-1"></i>Aprobar
              </b-button>
              <b-button size="sm" :variant="rejectVariant(periodo.estadoRevisionPagoMensual)" title="Rechazar comprobante mensual" aria-label="Rechazar comprobante mensual" :disabled="procesando || periodo.estadoRevisionPagoMensual === 'RECHAZADO'" @click="revisarMensual('RECHAZADO')">
                <i class="bi bi-x-lg me-1"></i>Rechazar
              </b-button>
            </b-col>
          </b-row>
        </b-card>

        <b-card class="shadow-card mb-4">
          <h3 class="text-success mb-3">Pagos y exenciones individuales</h3>
          <div class="filtros-listado">
            <b-row>
              <b-col md="6">
                <b-form-group label-for="revision-busqueda">
                  <template #label><i class="bi bi-search"></i> Buscar fallecido</template>
                  <b-form-input id="revision-busqueda" v-model="busqueda" placeholder="Ingresá nombre, apellido o documento" />
                </b-form-group>
              </b-col>
              <b-col cols="6" md="3">
                <b-form-group label-for="revision-condicion">
                  <template #label><i class="bi bi-funnel-fill"></i> Condición</template>
                  <b-form-select id="revision-condicion" v-model="condicion" :options="condicionOptions" />
                </b-form-group>
              </b-col>
              <b-col cols="6" md="3">
                <b-form-group label-for="revision-estado">
                  <template #label><i class="bi bi-funnel-fill"></i> Revisión</template>
                  <b-form-select id="revision-estado" v-model="estadoRevision" :options="revisionOptions" />
                </b-form-group>
              </b-col>
            </b-row>
          </div>
          <b-table stacked="md" head-row-variant="warning" class="table-cabecera-interna" :items="fallecidosPaginados" :fields="camposTabla" show-empty empty-text="Sin fallecidos que coincidan con los filtros">
            <template #cell(fallecido)="row">{{ nombreFallecido(row.item) }}</template>
            <template #cell(importe)="row">
              <b-badge v-if="row.item.condicionPago === 'EXENTO'" variant="info" class="estado-badge">Exento</b-badge>
              <span v-else>{{ moneda(row.item.precioAplicado) }}</span>
            </template>
            <template #cell(comprobante)="row">
              <a v-if="comprobanteUrl(row.item)" :href="comprobanteUrl(row.item)" target="_blank" class="link-comprobante">
                <i class="bi bi-file-earmark-text"></i> Ver archivo
              </a>
              <span v-else class="text-danger">Sin archivo</span>
            </template>
            <template #cell(estadoRevisionPago)="row">
              <b-badge :variant="statusVariant(row.item.estadoRevisionPago || 'PENDIENTE')" class="estado-badge">
                {{ estadoLabel(row.item.estadoRevisionPago || 'PENDIENTE') }}
              </b-badge>
            </template>
            <template #cell(acciones)="row">
              <div class="acciones-fila">
                <b-button size="sm" variant="outline-secondary" title="Ver detalle" aria-label="Ver detalle" :disabled="procesando" @click="abrirDetalle(row.item)">
                  <i class="bi bi-eye"></i><span class="d-md-none ms-1">Detalle</span>
                </b-button>
                <b-button size="sm" :variant="approveVariant(row.item.estadoRevisionPago)" title="Aprobar comprobante" aria-label="Aprobar comprobante" :disabled="procesando || row.item.estadoRevisionPago === 'APROBADO'" @click="revisarIndividual(row.item, 'APROBADO')">
                  <i class="bi bi-check-lg"></i><span class="d-md-none ms-1">Aprobar</span>
                </b-button>
                <b-button size="sm" :variant="rejectVariant(row.item.estadoRevisionPago)" title="Rechazar comprobante" aria-label="Rechazar comprobante" :disabled="procesando || row.item.estadoRevisionPago === 'RECHAZADO'" @click="revisarIndividual(row.item, 'RECHAZADO')">
                  <i class="bi bi-x-lg"></i><span class="d-md-none ms-1">Rechazar</span>
                </b-button>
              </div>
            </template>
          </b-table>
          <ListPagination v-model="currentPage" :total-rows="fallecidosFiltrados.length" :per-page="perPage" />
        </b-card>

        <b-alert v-if="!puedeAprobar" :model-value="true" variant="info">
          Para aprobar el período deben estar aprobados todos los comprobantes individuales y el comprobante mensual.
        </b-alert>
        <div class="btn-container mb-4">
          <NuxtLink to="/cementerio/solicitudes">
            <b-button variant="secondary">Volver</b-button>
          </NuxtLink>
          <b-button variant="success" title="Aprobar período" aria-label="Aprobar período" :disabled="!puedeAprobar || procesando" @click="resolver('APROBADO')">
            <i class="bi bi-check-lg me-1"></i>Aprobar período
          </b-button>
          <b-button variant="danger" title="Rechazar período" aria-label="Rechazar período" :disabled="procesando" @click="resolver('RECHAZADO')">
            <i class="bi bi-x-lg me-1"></i>Rechazar período
          </b-button>
        </div>
      </template>
    </b-container>
    <DeceasedDetailModal v-model="showDetalle" :fallecido="fallecidoDetalle" />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.review', 'cementerio.admin'],
})
</script>

<script>
import PeriodSummary from '~/components/cementerio/PeriodSummary.vue'
import LoadingOverlay from '~/components/cementerio/LoadingOverlay.vue'
import ListPagination from '~/components/cementerio/ListPagination.vue'
import DeceasedDetailModal from '~/components/cementerio/DeceasedDetailModal.vue'
import { CAMPOS_FUNERARIA, camposApilables, formatCurrency, formatPeriodLabel, getErrorMessage, getStatusLabel, getStatusVariant } from '~/utils/cementerio'

export default {
  components: { PeriodSummary, LoadingOverlay, ListPagination, DeceasedDetailModal },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    loading: true,
    loadError: '',
    procesando: false,
    mensajeEspera: 'Cargando la declaración jurada...',
    busqueda: '',
    condicion: '',
    estadoRevision: '',
    currentPage: 1,
    perPage: 10,
    showDetalle: false,
    fallecidoDetalle: null,
    camposFuneraria: CAMPOS_FUNERARIA,
    fields: [
      { key: 'fallecido', label: 'Fallecido' },
      { key: 'importe', label: 'Condición / importe' },
      { key: 'comprobante', label: 'Comprobante' },
      { key: 'estadoRevisionPago', label: 'Revisión' },
      { key: 'acciones', label: '' },
    ],
  }),
  computed: {
    camposTabla() {
      return camposApilables(this.fields)
    },
    periodo() {
      return useCementerioStore().periodo
    },
    funeraria() {
      return this.periodo && this.periodo.funeraria || {}
    },
    funerariaNombre() {
      return this.funeraria.nombre || 'Funeraria'
    },
    puedeAprobar() {
      if (!this.periodo || this.periodo.estadoRevisionPagoMensual !== 'APROBADO') return false
      return (this.periodo.fallecidos || []).every(item => item.estadoRevisionPago === 'APROBADO')
    },
    fallecidosFiltrados() {
      const term = this.busqueda.trim().toLowerCase()
      return (this.periodo && this.periodo.fallecidos || []).filter(item => {
        const obito = item.obito || {}
        const searchable = [obito.nombre, obito.apellido, obito.numeroDocumento].filter(Boolean).join(' ').toLowerCase()
        return (!term || searchable.includes(term))
          && (!this.condicion || item.condicionPago === this.condicion)
          && (!this.estadoRevision || (item.estadoRevisionPago || 'PENDIENTE') === this.estadoRevision)
      })
    },
    fallecidosPaginados() {
      const start = (this.currentPage - 1) * this.perPage
      return this.fallecidosFiltrados.slice(start, start + this.perPage)
    },
    condicionOptions() {
      return [
        { value: '', text: 'Todas' },
        { value: 'PAGO', text: 'Pago' },
        { value: 'EXENTO', text: 'Exento' },
      ]
    },
    revisionOptions() {
      return [
        { value: '', text: 'Todos' },
        { value: 'PENDIENTE', text: 'Pendientes' },
        { value: 'APROBADO', text: 'Aprobados' },
        { value: 'RECHAZADO', text: 'Rechazados' },
      ]
    },
    comprobanteMensualEsImagen() {
      const doc = this.periodo && this.periodo.comprobantePagoMensual
      return Boolean(doc) && this.isImageDoc(doc.contentType, doc.url)
    },
  },
  watch: {
    busqueda() {
      this.currentPage = 1
    },
    condicion() {
      this.currentPage = 1
    },
    estadoRevision() {
      this.currentPage = 1
    },
    fallecidosFiltrados(items) {
      this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(items.length / this.perPage)))
    },
  },
  async mounted() {
    await this.cargar()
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
        await useCementerioStore().getPeriodo({ id: this.$route.params.id })
      } catch (error) {
        this.loadError = getErrorMessage(error, 'No se pudo cargar la declaración.')
      } finally {
        this.loading = false
      }
    },
    notify(message, variant = 'success') {
      this.showToast(message, { variant })
    },
    estadoLabel: getStatusLabel,
    approveVariant(estado) {
      return (estado || 'PENDIENTE') === 'APROBADO' ? 'success' : 'outline-success'
    },
    rejectVariant(estado) {
      return (estado || 'PENDIENTE') === 'RECHAZADO' ? 'danger' : 'outline-danger'
    },
    isImageDoc(contentType, url) {
      const type = String(contentType || '').toLowerCase()
      if (type.startsWith('image/')) return true
      if (!contentType && url) return /\.(jpe?g|png|gif|webp|bmp)(\?|$)/i.test(url)
      return false
    },
    nombreFallecido(item) {
      return [item.obito && item.obito.apellido, item.obito && item.obito.nombre].filter(Boolean).join(', ')
    },
    comprobanteUrl(item) {
      const doc = item.documentos && item.documentos.comprobantePagoTasa
      return doc && doc.url
    },
    abrirDetalle(item) {
      this.fallecidoDetalle = item
      this.showDetalle = true
    },
    async revisarIndividual(item, estado) {
      await this.runAction(
        `Guardando la revisión del comprobante de ${this.nombreFallecido(item)}...`,
        'La revisión individual fue guardada.',
        () => useCementerioStore().revisarPago({
          periodoId: this.periodo.id || this.periodo._id,
          fallecidoId: item.id || item._id,
          estado,
        }),
      )
    },
    async revisarMensual(estado) {
      await this.runAction(
        'Guardando la revisión del comprobante mensual...',
        'La revisión del comprobante mensual fue guardada.',
        () => useCementerioStore().revisarPagoMensual({
          periodoId: this.periodo.id || this.periodo._id,
          estado,
        }),
      )
    },
    async resolver(estado) {
      await this.runAction(
        estado === 'APROBADO' ? 'Aprobando el período...' : 'Rechazando el período...',
        estado === 'APROBADO' ? 'El período fue aprobado.' : 'El período fue rechazado.',
        () => useCementerioStore().resolverPeriodo({
          id: this.periodo.id || this.periodo._id,
          estado,
        }),
      )
    },
    async runAction(message, successMessage, action) {
      if (this.procesando) return
      this.procesando = true
      this.mensajeEspera = message
      try {
        await action()
        this.notify(successMessage)
        await this.cargar()
      } catch (error) {
        this.notify(getErrorMessage(error, 'No se pudo completar la acción.'), 'danger')
      } finally {
        this.procesando = false
      }
    },
  },
}
</script>

<style scoped>
.link-comprobante {
  color: #0c681a;
  white-space: nowrap;
}
.comprobante-preview {
  display: block;
  max-width: 100%;
  max-height: 280px;
  object-fit: contain;
  border: 1px solid #e3ebe5;
  border-radius: 8px;
  background: #f7faf8;
}
</style>
