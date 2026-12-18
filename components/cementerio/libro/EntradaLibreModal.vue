<template>
  <b-modal
    :model-value="modelValue"
    :title="entrada ? 'Entrada libre' : 'Nueva entrada libre'"
    size="xl"
    title-class="text-light"
    header-bg-variant="success"
    centered
    scrollable
    :no-close-on-backdrop="!entrada"
    @update:model-value="$emit('update:modelValue', $event)"
    @shown="irArriba"
  >
    <!-- Lectura de una entrada ya cargada: solo lo que se completó -->
    <template v-if="entrada">
      <p class="text-muted">Registró {{ entrada.registradoPor || '-' }} el {{ formatFechaHoraLibro(entrada.createdAt) }}</p>
      <section v-for="grupo in gruposCompletos" :key="grupo.titulo" class="mb-3">
        <h5 class="text-success">{{ grupo.titulo }}</h5>
        <b-row>
          <b-col v-for="campo in grupo.campos" :key="campo.key" :md="campo.md">
            <Detail :label="campo.label" :value="entrada.libre[campo.key]" />
          </b-col>
        </b-row>
      </section>
      <section v-if="entrada.observaciones">
        <h5 class="text-success">Observaciones</h5>
        <p class="observaciones mb-0">{{ entrada.observaciones }}</p>
      </section>
      <section v-if="modificacionesGuardadas.length" class="mt-3">
        <h5 class="text-success">Espacios modificados</h5>
        <EspaciosModificados :movimiento="entrada" />
      </section>
    </template>

    <template v-else>
      <div ref="alertas">
        <b-alert v-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>
      </div>
      <b-alert :model-value="true" variant="info">
        Escribí los datos como los anotarías en el libro en papel. Ningún campo es obligatorio.
        Los espacios disponibles solo cambian si lo indicás al final del formulario.
      </b-alert>

      <section v-for="grupo in grupos" :key="grupo.titulo" class="mb-3">
        <h5 class="text-success">{{ grupo.titulo }}</h5>
        <b-row>
          <b-col v-for="campo in grupo.campos" :key="campo.key" :md="campo.md" class="mb-2">
            <b-form-group :label="campo.label" :label-for="`libre-${campo.key}`">
              <b-form-input
                :id="`libre-${campo.key}`"
                v-model="form[campo.key]"
                :placeholder="campo.placeholder"
                maxlength="300"
                autocomplete="off"
              />
            </b-form-group>
          </b-col>
        </b-row>
      </section>

      <section>
        <h5 class="text-success">Observaciones</h5>
        <b-form-textarea id="libre-observaciones" v-model="observaciones" aria-label="Observaciones" rows="4" maxlength="1000" />
      </section>

      <section class="mt-3">
        <ModificarEspacios v-model="modificaciones" :espacios="espacios" :mostrar-error="mostrarErrorEspacios" :disabled="enviando" />
        <small v-if="modificaciones.length && !tieneDatos" class="text-muted d-block mt-2">
          Para guardar, completá también al menos un dato que explique el cambio.
        </small>
      </section>
    </template>

    <template #footer>
      <div v-if="entrada" class="btn-container w-100">
        <b-button variant="secondary" @click="$emit('update:modelValue', false)">Cerrar</b-button>
      </div>
      <div v-else class="btn-container w-100">
        <b-button variant="secondary" :disabled="enviando" @click="$emit('update:modelValue', false)">Cancelar</b-button>
        <b-button variant="success" :disabled="enviando || !tieneDatos" @click="enviar">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Guardando...' : 'Guardar' }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import Detail from '~/components/cementerio/DetailField.vue'
import EspaciosModificados from '~/components/cementerio/libro/EspaciosModificados.vue'
import ModificarEspacios from '~/components/cementerio/libro/ModificarEspacios.vue'
import { ENTRADA_LIBRE_GRUPOS } from '~/config/cementerioLibro'
import { getErrorMessage } from '~/utils/cementerio'
import { formatFechaHoraLibro, modificacionCompleta, modificacionesDe, modificacionesToPayload } from '~/utils/cementerioLibro'

const formVacio = () => Object.fromEntries(
  ENTRADA_LIBRE_GRUPOS.flatMap((grupo) => grupo.campos.map((campo) => [campo.key, ''])),
)

export default {
  components: { Detail, EspaciosModificados, ModificarEspacios },
  emits: ['update:modelValue', 'registrado'],
  props: {
    modelValue: { type: Boolean, default: false },
    // Movimiento LIBRE ya guardado para mostrarlo; sin él, el modal es el formulario en blanco.
    entrada: { type: Object, default: null },
  },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    grupos: ENTRADA_LIBRE_GRUPOS,
    form: formVacio(),
    observaciones: '',
    modificaciones: [],
    espacios: null,
    mostrarErrorEspacios: false,
    enviando: false,
    error: '',
  }),
  computed: {
    tieneDatos() {
      return [...Object.values(this.form), this.observaciones].some((valor) => String(valor || '').trim())
    },
    modificacionesGuardadas() {
      return modificacionesDe(this.entrada)
    },
    gruposCompletos() {
      const libre = (this.entrada && this.entrada.libre) || {}
      return this.grupos
        .map((grupo) => ({ ...grupo, campos: grupo.campos.filter((campo) => libre[campo.key]) }))
        .filter((grupo) => grupo.campos.length)
    },
  },
  watch: {
    modelValue(abierto) {
      if (!abierto) return
      this.form = formVacio()
      this.observaciones = ''
      this.modificaciones = []
      this.mostrarErrorEspacios = false
      this.error = ''
      if (!this.entrada) this.cargarEspacios()
    },
  },
  methods: {
    // El modal conserva el desplazamiento de la vez anterior; al reabrirlo tiene que empezar desde arriba.
    irArriba() {
      const cuerpo = this.$refs.alertas && this.$refs.alertas.closest('.modal-body')
      if (cuerpo) cuerpo.scrollTop = 0
    },
    formatFechaHoraLibro,
    async cargarEspacios() {
      this.espacios = null
      try {
        this.espacios = await useCementerioLibroStore().getEspacios()
      } catch (error) {
        this.espacios = null // sin datos de espacios el formulario funciona igual
      }
    },
    async enviar() {
      if (this.enviando) return
      this.mostrarErrorEspacios = !this.modificaciones.every(modificacionCompleta)
      if (this.mostrarErrorEspacios) return
      this.enviando = true
      this.error = ''
      try {
        const resultado = await useCementerioLibroStore().registrarMovimiento({
          tipo: 'LIBRE',
          libre: this.form,
          observaciones: this.observaciones,
          modificacionesEspacios: modificacionesToPayload(this.modificaciones),
        })
        this.showToast('La entrada fue registrada.', { variant: 'success', solid: true })
        this.$emit('registrado', resultado)
        this.$emit('update:modelValue', false)
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudo registrar la entrada.')
        this.$nextTick(() => {
          if (this.$refs.alertas && this.$refs.alertas.scrollIntoView) {
            this.$refs.alertas.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          }
        })
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>

<style scoped>
.observaciones { white-space: pre-line; }
</style>
