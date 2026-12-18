<template>
  <b-modal :model-value="modelValue" size="xl" title="Detalle de declaración jurada" title-class="text-light" header-bg-variant="success" centered scrollable hide-footer @update:model-value="$emit('update:modelValue', $event)">
    <template v-if="periodo">
      <b-row align-v="center" class="mb-3">
        <b-col>
          <h4 class="text-success mb-1">{{ funerariaNombre }}</h4>
          <div>Período {{ periodoLabel(periodo) }}</div>
          <small class="text-muted">{{ fecha(periodo.fechaInicio) }} al {{ fecha(periodo.fechaFin) }}</small>
          <div class="mt-2">
            <small class="text-muted d-block">Datos de la funeraria</small>
            <small>
              Responsable: <strong>{{ funeraria.responsable || '-' }}</strong> ·
              Teléfono: <strong>{{ funeraria.telefono || '-' }}</strong> ·
              Mail: <strong>{{ funeraria.mail || '-' }}</strong>
            </small>
          </div>
        </b-col>
        <b-col cols="auto">
          <b-badge :variant="statusVariant(periodo.estado)" pill class="estado-badge">{{ estadoLabel(periodo.estado) }}</b-badge>
        </b-col>
      </b-row>

      <PeriodSummary :periodo="periodo" />

      <b-card class="mb-3" body-class="py-3">
        <b-row align-v="center">
          <b-col>
            <strong>Comprobante mensual:</strong>
            <FilePreview v-if="comprobanteMensualUrl" :url="comprobanteMensualUrl" title="Comprobante de pago mensual" />
            <span v-else class="text-muted">Sin archivo</span>
            <div v-if="periodo.observacionPagoMensual" class="text-danger">Motivo del rechazo: {{ periodo.observacionPagoMensual }}</div>
          </b-col>
          <b-col cols="auto">
            <b-badge :variant="statusVariant(estadoMensual)" class="estado-badge">
              {{ estadoLabel(estadoMensual) }}
            </b-badge>
          </b-col>
        </b-row>
      </b-card>

      <h5 class="text-success">Detalle de fallecidos</h5>
      <b-table stacked="md" head-row-variant="warning" class="table-cabecera-interna" :items="fallecidosPaginados" :fields="camposTabla" show-empty empty-text="Sin fallecidos">
        <template #cell(fallecido)="row">{{ nombreFallecido(row.item) }}</template>
        <template #cell(documento)="row">{{ documento(row.item) }}</template>
        <template #cell(tipoSepultura)="row">{{ sepulturaLabel(row.item.tipoSepultura) }}</template>
        <template #cell(importe)="row">
          <b-badge v-if="row.item.condicionPago === 'EXENTO'" variant="info" class="estado-badge">Exento</b-badge>
          <span v-else>{{ moneda(row.item.precioAplicado) }}</span>
        </template>
        <template #cell(estadoRevisionPago)="row">
          <b-badge :variant="statusVariant(estadoIndividual(row.item))" class="estado-badge">
            {{ estadoLabel(estadoIndividual(row.item)) }}
          </b-badge>
        </template>
        <template #cell(comprobante)="row">
          <FilePreview v-if="comprobanteUrl(row.item)" :url="comprobanteUrl(row.item)" title="Comprobante de pago o exención" />
          <span v-else class="text-muted">Sin archivo</span>
        </template>
        <template #cell(certificadoDefuncion)="row">
          <FilePreview v-if="certificadoDefuncionUrl(row.item)" :url="certificadoDefuncionUrl(row.item)" title="Certificado de defunción" icon="file-earmark-medical" />
          <span v-else class="text-muted">Sin archivo</span>
        </template>
        <template #cell(acciones)="row">
          <div class="acciones-fila">
            <b-button size="sm" variant="outline-secondary" title="Ver detalle" aria-label="Ver detalle" @click="abrirDetalleFallecido(row.item)">
              <i class="bi bi-eye"></i><span class="d-md-none ms-1">Ver detalle</span>
            </b-button>
          </div>
        </template>
      </b-table>
      <ListPagination v-model="currentPage" :total-rows="fallecidos.length" :per-page="perPage" />

      <div class="btn-container mt-4">
        <b-button variant="secondary" @click="$emit('update:modelValue', false)">Cerrar</b-button>
      </div>
    </template>
    <DeceasedDetailModal v-model="showDetalleFallecido" :fallecido="fallecidoDetalle" />
  </b-modal>
</template>

<script>
import { TIPOS_SEPULTURA } from '~/config/cementerio'
import { camposApilables, getReviewStatus, formatCurrency, formatPeriodLabel, getStatusLabel, getStatusVariant } from '~/utils/cementerio'
import PeriodSummary from '~/components/cementerio/PeriodSummary.vue'
import ListPagination from '~/components/cementerio/ListPagination.vue'
import DeceasedDetailModal from '~/components/cementerio/DeceasedDetailModal.vue'
import FilePreview from '~/components/common/FilePreview.vue'

export default {
  emits: ['update:modelValue'],
  components: { PeriodSummary, ListPagination, DeceasedDetailModal, FilePreview },
  props: {
    modelValue: { type: Boolean, default: false },
    periodo: { type: Object, default: null },
  },
  data: () => ({
    currentPage: 1,
    perPage: 10,
    showDetalleFallecido: false,
    fallecidoDetalle: null,
    fields: [
      { key: 'fallecido', label: 'Fallecido' },
      { key: 'documento', label: 'Documento' },
      { key: 'tipoSepultura', label: 'Sepultura' },
      { key: 'importe', label: 'Condición / importe' },
      { key: 'estadoRevisionPago', label: 'Revisión' },
      { key: 'comprobante', label: 'Comprobante' },
      { key: 'certificadoDefuncion', label: 'Certificado' },
      { key: 'acciones', label: '' },
    ],
  }),
  computed: {
    camposTabla() {
      return camposApilables(this.fields)
    },
    fallecidos() {
      return [...(this.periodo && this.periodo.fallecidos || [])].sort(this.sortByNewest)
    },
    fallecidosPaginados() {
      const start = (this.currentPage - 1) * this.perPage
      return this.fallecidos.slice(start, start + this.perPage)
    },
    funeraria() {
      return this.periodo && this.periodo.funeraria || {}
    },
    funerariaNombre() {
      return [this.funeraria.nombre, this.funeraria.cuit].filter(Boolean).join(' - ') || 'Funeraria'
    },
    estadoMensual() {
      return this.periodo ? getReviewStatus(this.periodo.estadoRevisionPagoMensual, this.periodo.rechazosPagoMensual) : ''
    },
    comprobanteMensualUrl() {
      return this.periodo && this.periodo.comprobantePagoMensual && this.periodo.comprobantePagoMensual.url
    },
  },
  watch: {
    periodo() {
      this.currentPage = 1
      this.showDetalleFallecido = false
      this.fallecidoDetalle = null
    },
    modelValue(show) {
      if (show) {
        this.currentPage = 1
      } else {
        this.showDetalleFallecido = false
        this.fallecidoDetalle = null
      }
    },
  },
  methods: {
    moneda: formatCurrency,
    periodoLabel: formatPeriodLabel,
    statusVariant: getStatusVariant,
    fecha(value) {
      return value ? new Date(value).toLocaleDateString('es-AR') : '-'
    },
    estadoLabel: getStatusLabel,
    estadoIndividual(item) {
      return getReviewStatus(item.estadoRevisionPago, item.rechazosPago)
    },
    nombreFallecido(item) {
      return [item.obito && item.obito.apellido, item.obito && item.obito.nombre].filter(Boolean).join(', ')
    },
    documento(item) {
      const obito = item.obito || {}
      return [obito.tipoDocumento, obito.numeroDocumento].filter(Boolean).join(' ')
    },
    sepulturaLabel(value) {
      return (TIPOS_SEPULTURA.find(tipo => tipo.value === value) || {}).text || value
    },
    comprobanteUrl(item) {
      const doc = item.documentos && item.documentos.comprobantePagoTasa
      return doc && doc.url
    },
    certificadoDefuncionUrl(item) {
      const doc = item.documentos && item.documentos.certificadoDefuncion
      return doc && doc.url
    },
    sortByNewest(a, b) {
      return this.itemDateValue(b) - this.itemDateValue(a)
    },
    itemDateValue(item) {
      const value = item && (item.createdAt || item.fechaCreacion || item._id)
      if (!value) return 0
      const date = new Date(value)
      if (!Number.isNaN(date.getTime())) return date.getTime()
      if (typeof value === 'string' && value.length >= 8) {
        return parseInt(value.substring(0, 8), 16) * 1000 || 0
      }
      return 0
    },
    abrirDetalleFallecido(item) {
      this.fallecidoDetalle = item
      this.showDetalleFallecido = true
    },
  },
}
</script>
