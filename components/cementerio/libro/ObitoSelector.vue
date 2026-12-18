<template>
  <div>
    <b-form-group label="Buscar óbito" label-for="obito-selector-busqueda">
      <b-form-input
        id="obito-selector-busqueda"
        v-model="busqueda"
        placeholder="Apellido, nombre, documento o Nº de orden"
        autocomplete="off"
        @update:model-value="programarBusqueda"
      />
    </b-form-group>

    <div v-if="buscando" class="text-muted py-2"><b-spinner small class="mr-2" />Buscando...</div>

    <div v-else-if="resultados.length" class="list-group mb-2">
      <button
        v-for="obito in resultados"
        :key="obito._id"
        type="button"
        class="list-group-item list-group-item-action d-flex flex-wrap justify-content-between align-items-center gap-2"
        @click="$emit('seleccionar', obito)"
      >
        <span>
          <strong>{{ nombreCompleto(obito.fallecido) }}</strong>
          <small class="text-muted ml-2">Nº de orden {{ obito.numeroOrden }} · Foja {{ obito.foja }}</small>
        </span>
        <span>
          <small v-if="obito.ubicacionActual" class="text-muted mr-2">{{ formatUbicacion(obito.ubicacionActual) }}</small>
          <b-badge :variant="estadoInfo(obito.estado).variant">{{ estadoInfo(obito.estado).text }}</b-badge>
        </span>
      </button>
    </div>

    <p v-else-if="busqueda.trim()" class="text-muted">
      No se encontraron óbitos. Si figura en el libro en papel, usá "Óbito no registrado".
    </p>
    <p v-else class="text-muted">Escribí para buscar entre los óbitos ya cargados.</p>

    <b-button variant="outline-secondary" @click="$emit('no-registrado')">
      <i class="bi bi-person-plus mr-1"></i>Óbito no registrado
    </b-button>
  </div>
</template>

<script>
import { ESTADOS_OBITO } from '~/config/cementerioLibro'
import { formatUbicacion, nombreCompleto } from '~/utils/cementerioLibro'

export default {
  emits: ['seleccionar', 'no-registrado'],
  data: () => ({
    busqueda: '',
    resultados: [],
    buscando: false,
    temporizador: null,
    consulta: 0,
  }),
  beforeUnmount() {
    clearTimeout(this.temporizador)
  },
  methods: {
    formatUbicacion,
    nombreCompleto,
    estadoInfo(estado) {
      return ESTADOS_OBITO[estado] || { text: estado, variant: 'secondary' }
    },
    programarBusqueda() {
      clearTimeout(this.temporizador)
      this.temporizador = setTimeout(this.buscar, 300)
    },
    async buscar() {
      const texto = this.busqueda.trim()
      this.consulta += 1
      const actual = this.consulta
      if (!texto) {
        this.resultados = []
        this.buscando = false
        return
      }
      this.buscando = true
      try {
        const respuesta = await useCementerioLibroStore().buscarObitos({ search: texto, limit: 8 })
        if (actual === this.consulta) this.resultados = respuesta.data || []
      } catch (error) {
        if (actual === this.consulta) this.resultados = []
      } finally {
        if (actual === this.consulta) this.buscando = false
      }
    },
  },
}
</script>
