<template>
  <b-modal :model-value="modelValue" size="lg" title="Detalle del fallecido y comprobante" title-class="text-light" header-bg-variant="success" centered scrollable hide-footer @update:model-value="$emit('update:modelValue', $event)">
    <template v-if="fallecido">
      <b-row>
        <b-col md="6"><Detail label="Fallecido" :value="nombreFallecido" /></b-col>
        <b-col md="6"><Detail label="Documento" :value="documento" /></b-col>
        <b-col md="6"><Detail label="Fecha de defunción" :value="fechaDefuncion" /></b-col>
        <b-col md="6"><Detail label="Tipo de sepultura" :value="sepultura" /></b-col>
        <b-col md="6"><Detail label="Condición" :value="condicion" /></b-col>
        <b-col md="6"><Detail label="Importe" :value="importe" /></b-col>
        <b-col md="6">
          <Detail label="Estado de revisión">
            <b-badge :variant="statusVariant(estado)" class="estado-badge">
              {{ estadoLabel(estado) }}
            </b-badge>
          </Detail>
        </b-col>
        <b-col md="6">
          <Detail label="Comprobante de pago o exención">
            <FilePreview v-if="comprobanteUrl" :url="comprobanteUrl" title="Comprobante de pago o exención" />
            <span v-else class="text-muted">Sin archivo</span>
          </Detail>
        </b-col>
        <b-col md="6">
          <Detail label="Certificado de defunción">
            <FilePreview v-if="certificadoDefuncionUrl" :url="certificadoDefuncionUrl" title="Certificado de defunción" icon="file-earmark-medical" />
            <span v-else class="text-muted">Sin archivo</span>
          </Detail>
        </b-col>
        <b-col cols="12" v-if="fallecido.observacionRevisionPago">
          <Detail label="Motivo del rechazo" :value="fallecido.observacionRevisionPago" />
        </b-col>
      </b-row>

      <h5 class="text-success mt-2">Responsable del óbito</h5>
      <b-row>
        <b-col md="6"><Detail label="Nombre" :value="responsable.nombre" /></b-col>
        <b-col md="6"><Detail label="Documento" :value="documentoResponsable" /></b-col>
        <b-col md="6"><Detail label="Teléfono" :value="responsable.telefono" /></b-col>
        <b-col md="6"><Detail label="Correo electrónico" :value="responsable.mail" /></b-col>
        <b-col md="6"><Detail label="País" :value="paisResponsable" /></b-col>
        <b-col md="6" v-if="responsable.provincia"><Detail label="Provincia" :value="responsable.provincia" /></b-col>
        <b-col md="6"><Detail label="Ciudad" :value="responsable.ciudad" /></b-col>
        <b-col md="6"><Detail label="Código postal" :value="responsable.codigoPostal" /></b-col>
        <b-col md="6"><Detail label="Dirección" :value="responsable.direccion" /></b-col>
      </b-row>
      <div class="btn-container mt-3">
        <b-button variant="secondary" @click="$emit('update:modelValue', false)">Cerrar</b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import { TIPOS_SEPULTURA } from '~/config/cementerio'
import { getReviewStatus, formatCurrency, getStatusLabel, getStatusVariant, nombrePais } from '~/utils/cementerio'
import Detail from '~/components/cementerio/DetailField.vue'
import FilePreview from '~/components/common/FilePreview.vue'

export default {
  emits: ['update:modelValue'],
  components: { Detail, FilePreview },
  props: {
    modelValue: { type: Boolean, default: false },
    fallecido: { type: Object, default: null },
  },
  computed: {
    estado() {
      return this.fallecido ? getReviewStatus(this.fallecido.estadoRevisionPago, this.fallecido.rechazosPago) : ''
    },
    responsable() {
      return (this.fallecido && this.fallecido.responsableObito) || {}
    },
    paisResponsable() {
      // Los certificados anteriores al país solo tenían domicilios argentinos (con provincia).
      return nombrePais(this.responsable.pais || (this.responsable.provincia ? 'AR' : ''))
    },
    documentoResponsable() {
      const r = this.responsable
      // `cuit` es el formato anterior a tipo/nro de documento.
      if (!r.numeroDocumento && r.cuit) return `CUIT/CUIL ${r.cuit}`
      return [r.tipoDocumento, r.numeroDocumento].filter(Boolean).join(' ')
    },
    nombreFallecido() {
      const obito = this.fallecido && this.fallecido.obito || {}
      return [obito.apellido, obito.nombre].filter(Boolean).join(', ')
    },
    documento() {
      const obito = this.fallecido && this.fallecido.obito || {}
      return [obito.tipoDocumento, obito.numeroDocumento].filter(Boolean).join(' ')
    },
    fechaDefuncion() {
      const value = this.fallecido && this.fallecido.obito && this.fallecido.obito.fechaDefuncion
      return value ? new Date(value).toLocaleDateString('es-AR') : '-'
    },
    sepultura() {
      const value = this.fallecido && this.fallecido.tipoSepultura
      return (TIPOS_SEPULTURA.find(tipo => tipo.value === value) || {}).text || value
    },
    condicion() {
      return this.fallecido && this.fallecido.condicionPago === 'EXENTO' ? 'Exento' : 'Pago'
    },
    importe() {
      const amount = this.fallecido && this.fallecido.condicionPago === 'EXENTO' ? 0 : this.fallecido && this.fallecido.precioAplicado
      return formatCurrency(amount)
    },
    comprobanteUrl() {
      const doc = this.fallecido && this.fallecido.documentos && this.fallecido.documentos.comprobantePagoTasa
      return doc && doc.url
    },
    certificadoDefuncionUrl() {
      const doc = this.fallecido && this.fallecido.documentos && this.fallecido.documentos.certificadoDefuncion
      return doc && doc.url
    },
  },
  methods: {
    statusVariant: getStatusVariant,
    estadoLabel: getStatusLabel,
  },
}
</script>
