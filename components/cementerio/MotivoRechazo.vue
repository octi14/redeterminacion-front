<template>
  <div v-if="motivo || anterior" class="motivo-rechazo">
    <small v-if="motivo" class="text-danger d-block">Motivo: {{ motivo }}</small>
    <small v-else class="text-muted d-block">
      Motivo anterior: {{ anterior.motivo || 'sin indicar' }}
      <a v-if="anterior.url" :href="anterior.url" target="_blank">Ver archivo anterior</a>
    </small>
  </div>
</template>

<script>
export default {
  props: {
    motivo: { type: String, default: '' },
    rechazos: { type: Array, default: () => [] },
  },
  computed: {
    anterior() {
      return this.rechazos[this.rechazos.length - 1]
    },
  },
}
</script>

<style scoped>
.motivo-rechazo {
  max-width: 32rem;
  overflow-wrap: anywhere;
  white-space: normal;
}
</style>
