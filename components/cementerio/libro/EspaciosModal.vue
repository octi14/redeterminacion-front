<template>
  <b-modal
    :model-value="modelValue"
    :title="puedeAjustar ? 'Actualizar espacios disponibles' : 'Historial de ajustes de espacios'"
    size="xl"
    title-class="text-light"
    header-bg-variant="success"
    centered
    scrollable
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <section v-if="puedeAjustar" class="mb-4">
      <b-alert :model-value="true" variant="info">
        Los espacios de cada tipo pasan a valer lo que indiques <strong>desde este momento</strong>: las inhumaciones y los
        traslados que se registren después descuentan o devuelven espacios sobre ese valor. El ajuste queda registrado
        como una actualización hecha por fuera del libro, con su motivo.
      </b-alert>
      <b-alert v-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>

      <b-table-simple responsive small class="table-cabecera-interna">
        <b-thead>
          <b-tr>
            <b-th>Tipo</b-th>
            <b-th class="text-right">Disponibles hoy</b-th>
            <b-th style="width: 220px">Nuevo valor</b-th>
          </b-tr>
        </b-thead>
        <b-tbody>
          <b-tr v-for="espacio in espacios" :key="espacio.tipo">
            <b-td>{{ nombreTipo(espacio.tipo) }}</b-td>
            <b-td class="text-right" :class="{ 'text-danger': espacio.disponibles <= 0 }">{{ espacio.disponibles }}</b-td>
            <b-td>
              <b-form-input
                v-model="valores[espacio.tipo]"
                type="number"
                min="0"
                :max="maximo"
                step="1"
                :state="valorValido(espacio.tipo) ? null : false"
                :disabled="enviando"
                :aria-label="`Nuevo valor de ${nombreTipo(espacio.tipo)}`"
              />
            </b-td>
          </b-tr>
        </b-tbody>
      </b-table-simple>

      <b-form-group label="Motivo del ajuste *" label-for="espacios-motivo">
        <b-form-textarea
          id="espacios-motivo"
          v-model="motivo"
          rows="2"
          maxlength="500"
          placeholder="Ej: conteo físico del 28/10, ampliación del sector B"
          :disabled="enviando"
        />
      </b-form-group>
      <small v-if="hayValoresInvalidos" class="text-danger d-block mb-2" role="alert">
        Cada valor tiene que ser un número entero entre 0 y {{ maximo }}.
      </small>
      <div class="btn-container">
        <small v-if="cambios.length" class="text-muted">{{ cambios.length }} tipo(s) a ajustar</small>
        <b-button variant="success" :disabled="!puedeEnviar" @click="guardar">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Guardando...' : 'Guardar ajuste' }}
        </b-button>
      </div>
    </section>

    <section>
      <h5 class="text-success">Historial de ajustes</h5>
      <div v-if="cargandoHistorial" class="text-center py-3"><b-spinner small variant="success" /></div>
      <b-alert v-else-if="errorHistorial" :model-value="true" variant="danger">{{ errorHistorial }}</b-alert>
      <p v-else-if="!historial.length" class="text-muted mb-0">Todavía no se hicieron ajustes manuales. Los espacios parten del valor inicial.</p>
      <b-table v-else stacked="md" small head-row-variant="warning" class="table-cabecera-interna" :items="historial" :fields="camposHistorial">
        <template #cell(fecha)="row">{{ formatFechaHora(row.item.fecha) }}</template>
        <template #cell(tipo)="row">{{ nombreTipo(row.item.tipo) }}</template>
        <template #cell(cambio)="row">{{ row.item.disponiblesAnterior }} → <strong>{{ row.item.disponibles }}</strong></template>
      </b-table>
      <ListPagination v-model="pagina" :total-rows="totalHistorial" :per-page="porPagina" />
    </section>

    <template #footer>
      <div class="btn-container w-100">
        <b-button variant="secondary" @click="$emit('update:modelValue', false)">Cerrar</b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import ListPagination from '~/components/cementerio/ListPagination.vue'
import { MAX_ESPACIOS_POR_TIPO, TIPOS_UBICACION } from '~/config/cementerioLibro'
import { camposApilables, getErrorMessage } from '~/utils/cementerio'
import { formatFechaHoraLibro } from '~/utils/cementerioLibro'

export default {
  components: { ListPagination },
  emits: ['update:modelValue', 'ajustado'],
  props: {
    modelValue: { type: Boolean, default: false },
    espacios: { type: Array, default: () => [] },
    puedeAjustar: { type: Boolean, default: false },
  },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    maximo: MAX_ESPACIOS_POR_TIPO,
    valores: {},
    motivo: '',
    enviando: false,
    error: '',
    historial: [],
    totalHistorial: 0,
    pagina: 1,
    porPagina: 8,
    cargandoHistorial: false,
    errorHistorial: '',
    fields: [
      { key: 'fecha', label: 'Fecha' },
      { key: 'tipo', label: 'Tipo' },
      { key: 'cambio', label: 'Espacios' },
      { key: 'motivo', label: 'Motivo' },
      { key: 'registradoPor', label: 'Registró' },
    ],
  }),
  computed: {
    camposHistorial() {
      return camposApilables(this.fields)
    },
    cambios() {
      return this.espacios
        .filter((espacio) => this.valorValido(espacio.tipo))
        .filter((espacio) => this.valorDe(espacio.tipo) !== '' && Number(this.valorDe(espacio.tipo)) !== espacio.disponibles)
        .map((espacio) => ({ tipo: espacio.tipo, disponibles: Number(this.valorDe(espacio.tipo)) }))
    },
    hayValoresInvalidos() {
      return this.espacios.some((espacio) => !this.valorValido(espacio.tipo))
    },
    puedeEnviar() {
      return !this.enviando && !this.hayValoresInvalidos && this.cambios.length > 0 && this.motivo.trim().length >= 5
    },
  },
  watch: {
    modelValue(abierto) {
      if (abierto) this.iniciar()
    },
    pagina() {
      this.cargarHistorial()
    },
  },
  methods: {
    formatFechaHora: formatFechaHoraLibro,
    nombreTipo(tipo) {
      return (TIPOS_UBICACION.find((item) => item.value === tipo) || {}).text || tipo
    },
    valorDe(tipo) {
      return String(this.valores[tipo] ?? '').trim()
    },
    valorValido(tipo) {
      const valor = this.valorDe(tipo)
      // Sin modificar siempre es válido, aunque el valor actual sea negativo (más inhumaciones que espacios).
      const actual = this.espacios.find((espacio) => espacio.tipo === tipo)
      if (actual && valor === String(actual.disponibles)) return true
      return valor === '' || (Number.isInteger(Number(valor)) && Number(valor) >= 0 && Number(valor) <= MAX_ESPACIOS_POR_TIPO)
    },
    reiniciarValores() {
      this.valores = Object.fromEntries(this.espacios.map((espacio) => [espacio.tipo, String(espacio.disponibles)]))
    },
    iniciar() {
      this.error = ''
      this.motivo = ''
      this.reiniciarValores()
      if (this.pagina !== 1) this.pagina = 1 // el watcher recarga
      else this.cargarHistorial()
    },
    async cargarHistorial() {
      this.cargandoHistorial = true
      this.errorHistorial = ''
      try {
        const respuesta = await useCementerioLibroStore().getAjustesEspacios({ page: this.pagina, limit: this.porPagina })
        this.historial = respuesta.data || []
        this.totalHistorial = respuesta.total || 0
      } catch (error) {
        this.errorHistorial = getErrorMessage(error, 'No se pudo cargar el historial de ajustes.')
      } finally {
        this.cargandoHistorial = false
      }
    },
    async guardar() {
      if (!this.puedeEnviar) return
      this.enviando = true
      this.error = ''
      try {
        const resultado = await useCementerioLibroStore().ajustarEspacios({ motivo: this.motivo, ajustes: this.cambios })
        this.showToast(`Espacios actualizados (${resultado.ajustados} tipo/s).`, { variant: 'success', solid: true })
        this.$emit('ajustado')
        this.motivo = ''
        await this.$nextTick() // la prop `espacios` se actualiza con el re-render del padre
        this.reiniciarValores()
        this.pagina = 1
        await this.cargarHistorial()
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudieron actualizar los espacios.')
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>
