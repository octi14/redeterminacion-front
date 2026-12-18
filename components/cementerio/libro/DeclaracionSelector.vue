<template>
  <div>
    <b-form-group label="Buscar fallecido declarado" label-for="declaracion-selector-busqueda">
      <b-form-input
        id="declaracion-selector-busqueda"
        v-model="busqueda"
        placeholder="Documento, apellido o nombre"
        autocomplete="off"
        @update:model-value="programarBusqueda"
      />
    </b-form-group>

    <div v-if="buscando" class="text-muted py-2"><b-spinner small class="me-2" />Buscando...</div>
    <p v-else-if="error" class="text-danger mb-0">{{ error }}</p>

    <div v-else-if="resultados.length" class="list-group">
      <button
        v-for="declaracion in resultados"
        :key="declaracion._id"
        type="button"
        class="list-group-item list-group-item-action d-flex flex-wrap justify-content-between align-items-center gap-2"
        @click="$emit('seleccionar', declaracion)"
      >
        <span>
          <strong>{{ nombreCompleto(declaracion.fallecido) }}</strong>
          <small class="text-muted ms-2">{{ formatDocumento(declaracion.fallecido) }}</small>
        </span>
        <small class="text-muted">
          Falleció el {{ formatDia(declaracion.fallecido.fechaFallecimiento) }} · {{ nombreSepultura(declaracion.tipoSepultura) }} · {{ declaracion.funeraria }}
        </small>
      </button>
    </div>

    <p v-else-if="busqueda.trim()" class="text-muted mb-0">
      No hay fallecidos declarados sin inhumar con esos datos. Completá el formulario a mano.
    </p>
    <p v-else class="text-muted mb-0">
      Si la funeraria ya lo declaró, elegilo para completar sus datos. Si no, completá el formulario a mano.
    </p>
  </div>
</template>

<script>
import { getErrorMessage } from '~/utils/cementerio'
import { formatDia, formatDocumento, nombreCompleto, nombreSepultura } from '~/utils/cementerioLibro'

export default {
  emits: ['seleccionar'],
  data: () => ({
    busqueda: '',
    resultados: [],
    buscando: false,
    error: '',
    temporizador: null,
    consulta: 0,
  }),
  beforeUnmount() {
    clearTimeout(this.temporizador)
  },
  methods: {
    formatDia,
    formatDocumento,
    nombreCompleto,
    nombreSepultura,
    programarBusqueda() {
      clearTimeout(this.temporizador)
      this.temporizador = setTimeout(this.buscar, 300)
    },
    async buscar() {
      const texto = this.busqueda.trim()
      this.consulta += 1
      const actual = this.consulta
      this.error = ''
      if (!texto) {
        this.resultados = []
        this.buscando = false
        return
      }
      this.buscando = true
      try {
        const declaraciones = await useCementerioLibroStore().buscarDeclaraciones({ search: texto })
        if (actual === this.consulta) this.resultados = declaraciones
      } catch (error) {
        if (actual === this.consulta) {
          this.resultados = []
          this.error = getErrorMessage(error, 'No se pudo buscar. Intentá de nuevo o completá el formulario a mano.')
        }
      } finally {
        if (actual === this.consulta) this.buscando = false
      }
    },
  },
}
</script>
