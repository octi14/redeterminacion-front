<template>
  <div>
    <b-row>
      <b-col md="4" class="mb-2">
        <b-form-group :label="tipoRequerido ? 'Tipo *' : 'Tipo'" :label-for="`${uid}-tipo`">
          <b-form-select
            :id="`${uid}-tipo`"
            :model-value="modelValue.tipo"
            :options="tipoOptions"
            :disabled="disabled"
            @update:model-value="update('tipo', $event)"
          />
          <small v-if="sinEspacios" class="text-danger d-block mt-1">
            No hay espacios disponibles registrados de este tipo. Podés guardar igual, pero conviene revisar los espacios.
          </small>
        </b-form-group>
      </b-col>
      <b-col v-for="campo in campos" :key="campo.key" md="4" lg="3" class="mb-2">
        <b-form-group :label="campo.label" :label-for="`${uid}-${campo.key}`">
          <b-form-input
            :id="`${uid}-${campo.key}`"
            :model-value="modelValue[campo.key]"
            :disabled="disabled"
            maxlength="60"
            @update:model-value="update(campo.key, $event)"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </div>
</template>

<script>
import { TIPOS_UBICACION, UBICACION_CAMPOS } from '~/config/cementerioLibro'

let secuencia = 0

export default {
  emits: ['update:modelValue'],
  props: {
    modelValue: { type: Object, required: true },
    disabled: { type: Boolean, default: false },
    tipoRequerido: { type: Boolean, default: true },
    // Espacios disponibles por tipo (lista del backend). Solo se pasa cuando la ubicación va a ocupar un espacio.
    espacios: { type: Array, default: null },
  },
  data() {
    secuencia += 1
    return {
      uid: `ubicacion-${secuencia}`,
      campos: UBICACION_CAMPOS,
      // Último valor emitido: la prop se actualiza recién al re-renderizar, y varios cambios
      // seguidos (autocompletado del navegador) se pisarían entre sí si partieran de ella.
      ultimo: this.modelValue,
    }
  },
  computed: {
    disponiblesPorTipo() {
      return Object.fromEntries((this.espacios || []).map((item) => [item.tipo, item.disponibles]))
    },
    tipoOptions() {
      const opciones = TIPOS_UBICACION.map((tipo) => {
        const disponibles = this.disponiblesPorTipo[tipo.value]
        return disponibles === undefined ? tipo : { ...tipo, text: `${tipo.text} (${disponibles} disponibles)` }
      })
      return [{ value: '', text: 'Seleccioná un tipo', disabled: true }, ...opciones]
    },
    sinEspacios() {
      const disponibles = this.disponiblesPorTipo[this.modelValue.tipo]
      return disponibles !== undefined && disponibles <= 0
    },
  },
  watch: {
    modelValue(valor) {
      this.ultimo = valor
    },
  },
  methods: {
    update(campo, valor) {
      this.ultimo = { ...this.ultimo, [campo]: valor }
      this.$emit('update:modelValue', this.ultimo)
    },
  },
}
</script>
