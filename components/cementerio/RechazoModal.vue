<template>
  <b-modal
    :model-value="modelValue"
    title="Rechazar comprobante"
    title-class="text-light"
    header-bg-variant="danger"
    centered
    hide-footer
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <p>Vas a rechazar el <strong>{{ comprobante }}</strong>.</p>
    <b-form-group label="Motivo (lo va a ver la funeraria) *" label-for="rechazo-motivo">
      <b-form-textarea
        id="rechazo-motivo"
        v-model="motivo"
        rows="3"
        maxlength="500"
        placeholder="El comprobante no se lee. Subí una foto más nítida."
        :state="error ? false : null"
        :disabled="enviando"
        @update:model-value="error = ''"
      />
      <small v-if="error" class="text-danger" role="alert">{{ error }}</small>
    </b-form-group>
    <div class="btn-container mt-3">
      <b-button variant="secondary" :disabled="enviando" @click="$emit('update:modelValue', false)">Cancelar</b-button>
      <b-button variant="danger" :disabled="enviando" @click="confirmar">Rechazar comprobante</b-button>
    </div>
  </b-modal>
</template>

<script>
export default {
  emits: ['update:modelValue', 'confirmar'],
  props: {
    modelValue: { type: Boolean, default: false },
    comprobante: { type: String, default: '' },
    motivoActual: { type: String, default: '' },
    enviando: { type: Boolean, default: false },
  },
  data: () => ({
    motivo: '',
    error: '',
  }),
  watch: {
    modelValue(abierto) {
      if (!abierto) return
      this.motivo = this.motivoActual
      this.error = ''
    },
  },
  methods: {
    confirmar() {
      const motivo = this.motivo.trim()
      if (!motivo) {
        this.error = 'Escribí el motivo del rechazo.'
        return
      }
      this.$emit('confirmar', motivo)
    },
  },
}
</script>
