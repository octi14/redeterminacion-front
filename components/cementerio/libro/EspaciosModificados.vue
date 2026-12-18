<template>
  <div v-if="modificaciones.length" class="d-flex flex-wrap gap-1 mt-1">
    <b-badge
      v-for="item in modificaciones"
      :key="item.tipo"
      :variant="item.delta > 0 ? 'success' : 'danger'"
      title="Espacios modificados con esta entrada"
    >
      {{ nombreSepultura(item.tipo) }} {{ item.delta > 0 ? '+' : '−' }}{{ Math.abs(item.delta) }}
    </b-badge>
  </div>
</template>

<script>
import { modificacionesDe, nombreSepultura } from '~/utils/cementerioLibro'

// Espacios que sumó o restó a mano una observación o una entrada libre.
export default {
  props: {
    movimiento: { type: Object, required: true },
  },
  computed: {
    modificaciones() {
      return modificacionesDe(this.movimiento)
    },
  },
  methods: { nombreSepultura },
}
</script>
