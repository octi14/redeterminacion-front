<template>
  <b-modal
    :model-value="modelValue"
    title="Editar datos del óbito"
    size="xl"
    title-class="text-light"
    header-bg-variant="success"
    centered
    scrollable
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <b-alert :model-value="true" variant="warning">
      <strong>Estás corrigiendo un óbito ya registrado.</strong>
      Revisá bien los datos: van a pasar al libro oficial. La ubicación y los movimientos no se modifican desde acá.
    </b-alert>
    <b-alert v-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>

    <ObitoFields v-if="form" v-model="form" :exigir-fecha-fallecimiento="exigirFecha" />
    <b-alert v-if="posteriorAInhumacion" :model-value="true" variant="danger">
      La fecha de fallecimiento no puede ser posterior a la de inhumación ({{ textoInhumacion }}).
    </b-alert>

    <template #footer>
      <div class="btn-container w-100">
        <b-button variant="secondary" :disabled="guardando" @click="$emit('update:modelValue', false)">Cancelar</b-button>
        <b-button variant="success" :disabled="!puedeGuardar" @click="guardar">
          <b-spinner v-if="guardando" small class="me-2" />
          {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import ObitoFields from '~/components/cementerio/libro/ObitoFields.vue'
import { getErrorMessage } from '~/utils/cementerio'
import { formatFechaLibro, hoyInputDate, obitoToForm, toInputDate } from '~/utils/cementerioLibro'

export default {
  components: { ObitoFields },
  emits: ['update:modelValue', 'actualizado'],
  props: {
    modelValue: { type: Boolean, default: false },
    obito: { type: Object, default: null },
  },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    form: null,
    guardando: false,
    error: '',
  }),
  computed: {
    exigirFecha() {
      return Boolean(this.obito) && this.obito.origen === 'INHUMACION'
    },
    // Fecha de la inhumación registrada en el libro (si el óbito tiene una).
    inhumacion() {
      const movimiento = ((this.obito && this.obito.movimientos) || []).find((item) => item.tipo === 'INHUMACION')
      return movimiento ? movimiento.fecha : null
    },
    posteriorAInhumacion() {
      const fecha = this.form && this.form.fallecimiento.fecha
      return Boolean(fecha && this.inhumacion && fecha > toInputDate(this.inhumacion))
    },
    textoInhumacion() {
      return this.inhumacion ? formatFechaLibro(this.inhumacion) : ''
    },
    puedeGuardar() {
      if (!this.form || this.guardando) return false
      if (!String(this.form.numeroOrden).trim() || !String(this.form.foja).trim()) return false
      if (!this.form.fallecido.apellido.trim() || !this.form.fallecido.nombre.trim()) return false
      const fecha = this.form.fallecimiento.fecha
      if (fecha && fecha > hoyInputDate()) return false
      if (this.posteriorAInhumacion) return false
      return !(this.exigirFecha && !fecha)
    },
  },
  watch: {
    modelValue(abierto) {
      if (!abierto) return
      this.error = ''
      this.form = obitoToForm(this.obito)
    },
  },
  methods: {
    async guardar() {
      if (!this.puedeGuardar) return
      this.guardando = true
      this.error = ''
      try {
        const obito = await useCementerioLibroStore().actualizarObito({ id: this.obito._id, payload: this.form })
        this.showToast('Los datos del óbito fueron actualizados.', { variant: 'success', solid: true })
        this.$emit('actualizado', obito)
        this.$emit('update:modelValue', false)
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudo actualizar el óbito.')
      } finally {
        this.guardando = false
      }
    },
  },
}
</script>
