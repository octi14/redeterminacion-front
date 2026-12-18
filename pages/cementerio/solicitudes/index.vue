<template>
  <div class="page main-background">
    <Banner title="Declaraciones juradas de cementerio" subtitle="Uso interno" tutorial="cementerio-solicitudes" />

    <b-alert v-if="loadError" :model-value="true" variant="danger" class="internal-use-toolbar internal-use-wide mt-4">{{ loadError }}</b-alert>

    <div class="internal-use-toolbar internal-use-wide filtros-listado" data-tour="solicitudes-filtros">
      <b-row class="align-items-end mt-4">
        <b-col md="6">
          <b-form-group label-for="solicitudes-busqueda">
            <template #label><i class="bi bi-search"></i> Buscar declaración</template>
            <b-form-input id="solicitudes-busqueda" v-model="busqueda" placeholder="Ingresá funeraria, CUIT o período" />
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
          <b-form-group label-for="solicitudes-estado">
            <template #label><i class="bi bi-funnel-fill"></i> Estado</template>
            <b-form-select id="solicitudes-estado" v-model="estado" :options="estados" />
          </b-form-group>
        </b-col>
        <b-col cols="6" md="3">
          <b-form-group label-for="solicitudes-anio">
            <template #label><i class="bi bi-funnel-fill"></i> Año</template>
            <b-form-select id="solicitudes-anio" v-model="anio" :options="anioOptions" />
          </b-form-group>
        </b-col>
      </b-row>
    </div>

    <b-table
      stacked="md"
      head-row-variant="warning"
      class="internal-use-table internal-use-wide white mt-2 shadow-card"
      data-tour="solicitudes-tabla"
      :items="paginados"
      :fields="camposTabla"
      :busy="loading"
      show-empty
      empty-text="No hay declaraciones para revisar."
    >
      <template #table-busy>
        <LoadingState text="Cargando declaraciones..." variant="primary" />
      </template>
      <template #cell(periodo)="row">{{ periodoLabel(row.item) }}</template>
      <template #cell(funeraria)="row">{{ funeraria(row.item) }}</template>
      <template #cell(total)="row">{{ moneda(row.item.total) }}</template>
      <template #cell(estado)="row">
        <b-badge :variant="statusVariant(row.item.estado)" class="estado-badge">{{ estadoLabel(row.item.estado) }}</b-badge>
      </template>
      <template #cell(detalle)="row">
        <div class="acciones-fila">
          <b-button size="sm" variant="outline-secondary" title="Ver detalle" aria-label="Ver detalle" @click="abrirDetalle(row.item)">
            <i class="bi bi-eye"></i>
          </b-button>
          <NuxtLink :to="`/cementerio/solicitudes/${row.item.id || row.item._id}`">
            <b-button size="sm" variant="outline-primary">Revisar</b-button>
          </NuxtLink>
        </div>
      </template>
    </b-table>
    <ListPagination v-if="!loading" class="internal-use-pagination internal-use-wide mb-4" v-model="currentPage" :total-rows="filtrados.length" :per-page="perPage" />

    <DeclarationDetailModal v-model="showDetalle" :periodo="periodoDetalle" />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.review', 'cementerio.admin'],
})
</script>

<script>
import { camposApilables, formatCurrency, formatPeriodLabel, getErrorMessage, getStatusLabel, getStatusVariant } from '~/utils/cementerio'
import ListPagination from '~/components/cementerio/ListPagination.vue'
import DeclarationDetailModal from '~/components/cementerio/DeclarationDetailModal.vue'

export default {
  components: { ListPagination, DeclarationDetailModal },
  data: () => ({
    loading: true,
    loadError: '',
    busqueda: '',
    estado: 'EN_PROCESO',
    anio: '',
    currentPage: 1,
    perPage: 10,
    showDetalle: false,
    periodoDetalle: null,
    estados: [
      { value: '', text: 'Todos' },
      { value: 'EN_PROCESO', text: 'En proceso' },
      { value: 'APROBADO', text: 'Aprobados' },
      { value: 'RECHAZADO', text: 'Rechazados' },
    ],
    fields: [
      { key: 'periodo', label: 'Período' },
      { key: 'funeraria', label: 'Funeraria' },
      { key: 'cantidadFallecidos', label: 'Fallecidos' },
      { key: 'total', label: 'Total declarado' },
      { key: 'estado', label: 'Estado' },
      { key: 'detalle', label: '' },
    ],
  }),
  computed: {
    camposTabla() {
      return camposApilables(this.fields)
    },
    periodos() {
      return (useCementerioStore().periodos || []).map(periodo => ({
        ...periodo,
        cantidadFallecidos: periodo.cantidadFallecidos || (periodo.fallecidos || []).length,
      }))
    },
    filtrados() {
      const term = this.busqueda.trim().toLowerCase()
      return this.periodos.filter(periodo => {
        const matchesEstado = !this.estado || periodo.estado === this.estado
        const matchesAnio = !this.anio || periodo.anio === this.anio
        const searchable = [this.funeraria(periodo), this.periodoLabel(periodo)].join(' ').toLowerCase()
        const matchesBusqueda = !term || searchable.includes(term)
        return matchesEstado && matchesAnio && matchesBusqueda
      })
    },
    paginados() {
      const start = (this.currentPage - 1) * this.perPage
      return this.filtrados.slice(start, start + this.perPage)
    },
    anioOptions() {
      const years = [...new Set(this.periodos.map(periodo => periodo.anio).filter(Boolean))].sort((a, b) => b - a)
      return [{ value: '', text: 'Todos' }, ...years.map(value => ({ value, text: String(value) }))]
    },
  },
  watch: {
    busqueda() {
      this.currentPage = 1
    },
    estado() {
      this.currentPage = 1
    },
    anio() {
      this.currentPage = 1
    },
    filtrados(items) {
      this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(items.length / this.perPage)))
    },
  },
  async mounted() {
    await this.cargar()
    this.$tutorial?.ofrecer('cementerio-solicitudes')
  },
  async activated() {
    await this.cargar()
  },
  methods: {
    moneda: formatCurrency,
    periodoLabel: formatPeriodLabel,
    statusVariant: getStatusVariant,
    async cargar() {
      this.loading = true
      this.loadError = ''
      try {
        await useCementerioStore().getPeriodos()
      } catch (error) {
        this.loadError = getErrorMessage(error, 'No se pudieron cargar las declaraciones.')
      } finally {
        this.loading = false
      }
    },
    funeraria(periodo) {
      const item = periodo.funeraria || {}
      return [item.nombre, item.cuit].filter(Boolean).join(' - ') || 'Sin funeraria'
    },
    estadoLabel: getStatusLabel,
    abrirDetalle(periodo) {
      this.periodoDetalle = periodo
      this.showDetalle = true
    },
  },
}
</script>
