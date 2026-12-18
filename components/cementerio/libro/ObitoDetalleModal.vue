<template>
  <b-modal
    :model-value="modelValue"
    :title="titulo"
    size="xl"
    title-class="text-light"
    header-bg-variant="success"
    centered
    scrollable
    hide-footer
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div v-if="cargando" class="text-center py-5"><b-spinner variant="success" /></div>
    <b-alert v-else-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>

    <template v-else-if="obito">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <b-badge :variant="estadoInfo(obito.estado).variant" class="me-2">{{ estadoInfo(obito.estado).text }}</b-badge>
          <b-badge v-if="obito.origen === 'RELEVAMIENTO'" variant="light" class="text-dark border">Cargado por relevamiento</b-badge>
          <b-badge v-if="obito.declaracion" variant="light" class="text-dark border">Declarado por {{ obito.declaracion.funeraria || 'una funeraria' }}</b-badge>
        </div>
        <div v-if="puedeEscribir || puedeEditar" class="d-flex flex-wrap gap-2">
          <b-button v-if="puedeEditar" size="sm" variant="outline-success" @click="showEditar = true">
            <i class="bi bi-pencil me-1"></i>Editar datos
          </b-button>
          <template v-if="puedeEscribir">
            <b-button size="sm" variant="primary" :disabled="obito.estado === 'TRASLADADO_EXTERNO'" @click="$emit('accion', { tipo: 'TRASLADO', obito })">
              <i class="bi bi-arrow-left-right me-1"></i>Traslado
            </b-button>
            <b-button size="sm" variant="warning" :disabled="obito.estado !== 'INHUMADO'" @click="$emit('accion', { tipo: 'EXHUMACION', obito })">
              <i class="bi bi-box-arrow-up me-1"></i>Exhumación
            </b-button>
            <b-button size="sm" variant="secondary" @click="$emit('accion', { tipo: 'OBSERVACION', obito })">
              <i class="bi bi-chat-left-text me-1"></i>Observación
            </b-button>
          </template>
        </div>
      </div>

      <b-row>
        <b-col md="3"><Detail label="Nº de orden" :value="String(obito.numeroOrden)" /></b-col>
        <b-col md="3"><Detail label="Foja" :value="String(obito.foja)" /></b-col>
        <b-col md="3"><Detail label="Libreta de cementerio Nº" :value="obito.libretaNumero" /></b-col>
        <b-col md="3"><Detail label="Fecha de fallecimiento" :value="formatFechaLibro(obito.fallecimiento && obito.fallecimiento.fecha)" /></b-col>
        <b-col md="3"><Detail label="Documento" :value="formatDocumento(obito.fallecido)" /></b-col>
        <b-col md="3"><Detail label="Domicilio" :value="obito.fallecido.domicilio" /></b-col>
        <b-col md="2"><Detail label="Nacionalidad" :value="obito.fallecido.nacionalidad" /></b-col>
        <b-col md="2"><Detail label="Edad" :value="obito.fallecido.edad" /></b-col>
        <b-col md="2"><Detail label="Estado civil" :value="estadoCivil" /></b-col>
        <b-col md="4"><Detail label="Causa del fallecimiento" :value="obito.fallecimiento && obito.fallecimiento.causa" /></b-col>
        <b-col md="4"><Detail label="Registro Civil, acta Nº" :value="obito.fallecimiento && obito.fallecimiento.registroCivilActa" /></b-col>
        <b-col md="4"><Detail label="Facultativo" :value="obito.fallecimiento && obito.fallecimiento.facultativo" /></b-col>
        <b-col md="4"><Detail label="Familiar responsable" :value="obito.familiarResponsable && obito.familiarResponsable.nombre" /></b-col>
        <b-col md="5"><Detail label="Domicilio del familiar" :value="obito.familiarResponsable && obito.familiarResponsable.domicilio" /></b-col>
        <b-col md="3"><Detail label="Teléfono" :value="obito.familiarResponsable && obito.familiarResponsable.telefono" /></b-col>
        <b-col cols="12">
          <Detail label="Ubicación actual" :value="ubicacionActualTexto" />
        </b-col>
      </b-row>

      <h5 class="text-success mt-3">Historial de movimientos</h5>
      <p v-if="!obito.movimientos.length" class="text-muted">Todavía no hay movimientos registrados.</p>
      <ul v-else class="historial list-unstyled mb-0">
        <li v-for="movimiento in obito.movimientos" :key="movimiento._id" class="historial__item">
          <div class="d-flex flex-wrap align-items-center gap-2">
            <b-badge :variant="tipoInfo(movimiento.tipo).variant">{{ tipoInfo(movimiento.tipo).text }}</b-badge>
            <strong>{{ formatFechaLibro(movimiento.fecha) }}</strong>
            <b-badge v-if="movimiento.altaPorRelevamiento" variant="light" class="text-dark border">Alta por relevamiento</b-badge>
            <small class="text-muted ms-auto">Registró {{ movimiento.registradoPor || '-' }}</small>
            <NuxtLink v-if="movimiento.tipo !== 'OBSERVACION'" :to="{ path: '/cementerio/libro/constancia', query: { ids: movimiento._id } }">
              <b-button size="sm" variant="outline-success"><i class="bi bi-file-earmark-text me-1"></i>Constancia</b-button>
            </NuxtLink>
          </div>
          <div v-if="descripcion(movimiento)" class="mt-1">{{ descripcion(movimiento) }}</div>
          <div v-if="movimiento.observaciones" class="mt-1 text-muted">{{ movimiento.observaciones }}</div>
          <EspaciosModificados :movimiento="movimiento" />
        </li>
      </ul>

      <ObitoEditarModal v-model="showEditar" :obito="obito" @actualizado="alActualizar" />
    </template>
  </b-modal>
</template>

<script>
import Detail from '~/components/cementerio/DetailField.vue'
import EspaciosModificados from '~/components/cementerio/libro/EspaciosModificados.vue'
import ObitoEditarModal from '~/components/cementerio/libro/ObitoEditarModal.vue'
import { ESTADOS_CIVILES, ESTADOS_OBITO } from '~/config/cementerioLibro'
import { getErrorMessage } from '~/utils/cementerio'
import { formatDocumento, formatFechaLibro, formatUbicacion, nombreCompleto, tipoMovimientoInfo } from '~/utils/cementerioLibro'

export default {
  components: { Detail, EspaciosModificados, ObitoEditarModal },
  emits: ['update:modelValue', 'accion', 'actualizado'],
  props: {
    modelValue: { type: Boolean, default: false },
    obitoId: { type: String, default: '' },
    puedeEscribir: { type: Boolean, default: false },
  },
  data: () => ({
    obito: null,
    cargando: false,
    error: '',
    showEditar: false,
  }),
  computed: {
    // Corregir datos de un óbito cargado es solo cosa de administradores.
    puedeEditar() {
      return this.$can('cementerio.libro.obitos.edit')
    },
    titulo() {
      return this.obito ? nombreCompleto(this.obito.fallecido) : 'Detalle del óbito'
    },
    estadoCivil() {
      const civil = this.obito && this.obito.fallecido.estadoCivil
      return (ESTADOS_CIVILES.find((item) => item.value === civil) || {}).text || ''
    },
    ubicacionActualTexto() {
      if (!this.obito) return ''
      if (this.obito.estado === 'TRASLADADO_EXTERNO') return `Fuera del cementerio: ${this.obito.destinoExternoActual || ''}`
      if (this.obito.estado === 'EXHUMADO') return 'Exhumado, sin ubicación actual'
      return formatUbicacion(this.obito.ubicacionActual)
    },
  },
  watch: {
    modelValue(abierto) {
      if (abierto) this.cargar()
    },
  },
  methods: {
    formatDocumento,
    formatFechaLibro,
    estadoInfo(estado) {
      return ESTADOS_OBITO[estado] || { text: estado, variant: 'secondary' }
    },
    tipoInfo: tipoMovimientoInfo,
    descripcion(movimiento) {
      const desde = formatUbicacion(movimiento.ubicacionDesde)
      const hacia = formatUbicacion(movimiento.ubicacionHacia)
      if (movimiento.tipo === 'INHUMACION') return `Sepultura: ${hacia}`
      if (movimiento.tipo === 'TRASLADO') return `${desde || 'Sin ubicación previa'} → ${hacia || movimiento.destinoExterno}`
      if (movimiento.tipo === 'EXHUMACION') return desde ? `Desde: ${desde}` : ''
      return ''
    },
    async alActualizar() {
      this.showEditar = false // recargar desmonta el editor antes de que alcance a avisar que se cerró
      await this.cargar()
      this.$emit('actualizado')
    },
    async cargar() {
      this.obito = null
      this.error = ''
      this.cargando = true
      try {
        this.obito = await useCementerioLibroStore().getObito({ id: this.obitoId })
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudo cargar el óbito.')
      } finally {
        this.cargando = false
      }
    },
  },
}
</script>

<style scoped>
.historial__item {
  border-left: 3px solid #19a02d;
  padding: 0.5rem 0 0.5rem 0.9rem;
  margin-bottom: 0.75rem;
}
</style>
