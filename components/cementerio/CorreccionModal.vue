<template>
  <b-modal
    :model-value="modelValue"
    :title="`Corregir la declaración de ${periodoLabel(periodo)}`"
    title-class="text-light"
    header-bg-variant="success"
    size="lg"
    centered
    scrollable
    hide-footer
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template v-if="periodo">
      <p v-if="rechazados.length">
        Reemplazá los comprobantes rechazados y volvé a enviar la declaración a Recaudaciones.
      </p>
      <p v-else>No quedan comprobantes por corregir. Volvé a enviar la declaración a Recaudaciones.</p>

      <div v-for="item in rechazados" :key="item.key" class="comprobante-rechazado">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <strong class="text-success">{{ item.titulo }}</strong>
          <b-badge variant="danger" class="estado-badge">Rechazado</b-badge>
        </div>
        <p class="mb-1"><strong>Motivo:</strong> {{ item.motivo || 'Recaudaciones no indicó el motivo.' }}</p>
        <p class="mb-2">
          <strong>Archivo enviado:</strong>
          <FilePreview v-if="item.url" :url="item.url" :title="`Archivo rechazado: ${item.titulo}`" />
          <span v-else class="text-muted">Sin archivo</span>
        </p>
        <b-form-group label="Archivo nuevo (imagen o PDF, máx. 15 MB) *" :label-for="`correccion-${item.key}`">
          <b-form-file
            :id="`correccion-${item.key}`"
            v-model="archivos[item.key]"
            accept=".pdf,image/*"
            browse-text="Examinar"
            placeholder="Seleccioná un archivo"
            :disabled="enviando"
            @update:model-value="errores[item.key] = mensajeArchivoInvalido($event)"
          />
          <small v-if="errores[item.key]" class="text-danger" role="alert">{{ errores[item.key] }}</small>
        </b-form-group>
      </div>

      <template v-if="bloqueados.length">
        <h5 class="text-success mt-4"><i class="bi bi-lock me-1" aria-hidden="true"></i>No se pueden modificar</h5>
        <ul class="list-unstyled mb-0">
          <li v-for="item in bloqueados" :key="item.key" class="comprobante-bloqueado">
            <span>{{ item.titulo }}</span>
            <b-badge :variant="statusVariant(item.estado)" class="estado-badge">{{ estadoLabel(item.estado) }}</b-badge>
          </li>
        </ul>
      </template>

      <b-alert v-if="error" :model-value="true" variant="danger" class="mt-3 mb-0">{{ error }}</b-alert>
      <div class="btn-container mt-4">
        <b-button variant="secondary" :disabled="enviando" @click="$emit('update:modelValue', false)">Cancelar</b-button>
        <b-button variant="success" :disabled="enviando" @click="enviar">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Enviando...' : 'Volver a enviar' }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import {
  archivoParaEnviar, getReviewStatus, formatCurrency, formatPeriodLabel, getErrorMessage, getStatusLabel, getStatusVariant, mensajeArchivoInvalido,
} from '~/utils/cementerio'
import FilePreview from '~/components/common/FilePreview.vue'

const MENSUAL = 'mensual'

export default {
  emits: ['update:modelValue', 'reenviado', 'actualizar'],
  components: { FilePreview },
  props: {
    modelValue: { type: Boolean, default: false },
    periodo: { type: Object, default: null },
  },
  data: () => ({
    archivos: {},
    errores: {},
    error: '',
    enviando: false,
  }),
  computed: {
    comprobantes() {
      if (!this.periodo) return []
      const mensual = this.periodo.comprobantePagoMensual
      return [
        ...(this.periodo.fallecidos || []).map(item => ({
          key: item.id || item._id,
          titulo: this.tituloFallecido(item),
          estado: getReviewStatus(item.estadoRevisionPago, item.rechazosPago),
          motivo: item.observacionRevisionPago,
          url: item.documentos && item.documentos.comprobantePagoTasa && item.documentos.comprobantePagoTasa.url,
        })),
        {
          key: MENSUAL,
          titulo: `Pago mensual, ${formatCurrency(this.periodo.total)}`,
          estado: getReviewStatus(this.periodo.estadoRevisionPagoMensual, this.periodo.rechazosPagoMensual),
          motivo: this.periodo.observacionPagoMensual,
          url: mensual && mensual.url,
        },
      ]
    },
    rechazados() {
      return this.comprobantes.filter(item => item.estado === 'RECHAZADO')
    },
    bloqueados() {
      return this.comprobantes.filter(item => item.estado !== 'RECHAZADO')
    },
  },
  watch: {
    modelValue(abierto) {
      if (!abierto) return
      this.archivos = {}
      this.errores = {}
      this.error = ''
    },
  },
  methods: {
    mensajeArchivoInvalido,
    periodoLabel: formatPeriodLabel,
    statusVariant: getStatusVariant,
    estadoLabel: getStatusLabel,
    tituloFallecido(item) {
      const obito = item.obito || {}
      const nombre = [obito.apellido, obito.nombre].filter(Boolean).join(', ')
      return `${nombre}, ${item.condicionPago === 'EXENTO' ? 'exento' : formatCurrency(item.precioAplicado)}`
    },
    async enviar() {
      if (this.enviando) return
      const pendientes = this.rechazados
      this.errores = Object.fromEntries(pendientes.map(item => [item.key, mensajeArchivoInvalido(this.archivos[item.key])]))
      if (pendientes.some(item => this.errores[item.key])) return

      const store = useCementerioStore()
      const periodoId = this.periodo.id || this.periodo._id
      this.enviando = true
      this.error = ''
      let reemplazados = 0
      try {
        // De a uno: cada archivo puede pesar hasta 15 MB.
        for (const item of pendientes) {
          const comprobante = await archivoParaEnviar(this.archivos[item.key])
          if (item.key === MENSUAL) await store.corregirPagoMensual({ periodoId, comprobante })
          else await store.corregirPago({ periodoId, fallecidoId: item.key, comprobante })
          reemplazados += 1
        }
        await store.reenviarPeriodo({ periodoId })
        this.$emit('reenviado')
        this.$emit('update:modelValue', false)
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudo volver a enviar la declaración.')
        // Lo que ya se reemplazó quedó guardado: se recarga para pedir solo lo que falta.
        if (reemplazados) this.$emit('actualizar')
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>

<style scoped>
.comprobante-rechazado {
  border: 1px solid #cc0025;
  border-radius: 8px;
  margin-bottom: 1rem;
  padding: 1rem;
}
.comprobante-bloqueado {
  align-items: center;
  border-bottom: 1px solid #e3ebe5;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  padding: 0.5rem 0;
}
</style>
