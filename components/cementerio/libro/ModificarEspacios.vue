<template>
  <div>
    <h5 class="text-success mb-1">Modificar espacios disponibles</h5>
    <p class="text-muted small">Opcional. Usalo solo si esto que anotás cambia la cantidad de espacios.</p>

    <div v-for="(fila, indice) in modelValue" :key="fila.id" class="modificacion">
      <b-form-select
        :model-value="fila.tipo"
        :options="opcionesTipo(fila)"
        :disabled="disabled"
        :aria-label="`Tipo de sepultura de la modificación ${indice + 1}`"
        @update:model-value="cambiar(indice, { tipo: $event })"
      />
      <b-form-select
        :model-value="fila.signo"
        :options="signos"
        :disabled="disabled"
        :aria-label="`Sumar o restar en la modificación ${indice + 1}`"
        @update:model-value="cambiar(indice, { signo: Number($event) })"
      />
      <b-form-input
        :model-value="fila.cantidad"
        type="number"
        min="1"
        :max="maximo"
        step="1"
        :disabled="disabled"
        :aria-label="`Cantidad de la modificación ${indice + 1}`"
        @update:model-value="cambiar(indice, { cantidad: $event })"
      />
      <span class="modificacion__total" :class="totalNuevo(fila) < 0 ? 'text-danger' : 'text-muted'">
        <template v-if="totalNuevo(fila) !== null">{{ disponibles(fila.tipo) }} → <strong>{{ totalNuevo(fila) }}</strong></template>
      </span>
      <b-button
        variant="outline-danger"
        size="sm"
        :disabled="disabled"
        title="Quitar modificación"
        :aria-label="`Quitar la modificación ${indice + 1}`"
        @click="quitar(indice)"
      >
        <i class="bi bi-trash"></i>
      </b-button>
    </div>

    <p v-if="mostrarError && hayIncompletas" class="text-danger small mb-2" role="alert">
      Completá el tipo y una cantidad entera entre 1 y {{ maximo }} en cada fila, o quitá la que no uses.
    </p>

    <b-button size="sm" variant="outline-success" :disabled="disabled || modelValue.length >= tipos.length" @click="agregar">
      <i class="bi bi-plus-lg me-1"></i>Agregar modificación
    </b-button>
  </div>
</template>

<script>
import { MAX_MODIFICACION_ESPACIOS, TIPOS_UBICACION } from '~/config/cementerioLibro'
import { modificacionCompleta } from '~/utils/cementerioLibro'

export default {
  emits: ['update:modelValue'],
  props: {
    // Filas { id, tipo, signo: 1 | -1, cantidad }
    modelValue: { type: Array, default: () => [] },
    // Espacios disponibles por tipo (lista del backend), para mostrar cómo queda el total. Sin ellos funciona igual.
    espacios: { type: Array, default: null },
    mostrarError: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  data: () => ({
    tipos: TIPOS_UBICACION,
    maximo: MAX_MODIFICACION_ESPACIOS,
    signos: [{ value: 1, text: 'Sumar' }, { value: -1, text: 'Restar' }],
  }),
  computed: {
    hayIncompletas() {
      return this.modelValue.some((fila) => !modificacionCompleta(fila))
    },
  },
  methods: {
    // Cada tipo se puede usar en una sola fila.
    opcionesTipo(fila) {
      const usados = this.modelValue.filter((otra) => otra.id !== fila.id).map((otra) => otra.tipo)
      return [
        { value: '', text: 'Tipo de sepultura', disabled: true },
        ...this.tipos.map((tipo) => ({ ...tipo, disabled: usados.includes(tipo.value) })),
      ]
    },
    disponibles(tipo) {
      const espacio = (this.espacios || []).find((item) => item.tipo === tipo)
      return espacio ? espacio.disponibles : null
    },
    totalNuevo(fila) {
      const actual = this.disponibles(fila.tipo)
      return actual === null || !modificacionCompleta(fila) ? null : actual + fila.signo * Number(fila.cantidad)
    },
    agregar() {
      const id = Math.max(0, ...this.modelValue.map((fila) => fila.id)) + 1
      this.$emit('update:modelValue', [...this.modelValue, { id, tipo: '', signo: 1, cantidad: 1 }])
    },
    cambiar(indice, cambios) {
      this.$emit('update:modelValue', this.modelValue.map((fila, i) => (i === indice ? { ...fila, ...cambios } : fila)))
    },
    quitar(indice) {
      this.$emit('update:modelValue', this.modelValue.filter((_, i) => i !== indice))
    },
  },
}
</script>

<style scoped>
.modificacion {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) 100px 110px auto;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.5rem;
}
.modificacion__total { white-space: nowrap; }
@media (max-width: 767.98px) {
  .modificacion {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #dee2e6;
  }
  .modificacion > :first-child { grid-column: 1 / -1; }
  .modificacion__total { grid-column: 1 / 3; grid-row: 3; }
  .modificacion > :last-child { grid-column: 3; grid-row: 2; }
}
</style>
