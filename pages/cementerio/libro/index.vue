<template>
  <div class="page main-background">
    <Banner title="Libro de cementerio" subtitle="Movimientos de óbitos" tutorial="cementerio-libro" />

    <b-container class="py-4">
      <b-alert v-if="loadError" :model-value="true" variant="danger">{{ loadError }}</b-alert>

      <b-card v-if="puedeEscribir" class="shadow-card mb-4" data-tour="libro-registrar">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <strong class="me-2 registrar-titulo">Registrar:</strong>
          <b-button
            v-for="tipo in tiposMovimiento"
            :key="tipo.value"
            :variant="tipo.variant"
            @click="abrirMovimiento(tipo.value)"
          >
            <i :class="['bi', tipo.icon, 'me-1']"></i>{{ tipo.text }}
          </b-button>
        </div>
      </b-card>

      <b-alert v-model="mostrarRegistrado" variant="success" dismissible class="shadow-card">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <span>Quedó registrado en el libro.</span>
          <NuxtLink v-if="ultimoMovimientoId" :to="enlaceConstancia([ultimoMovimientoId])">
            <b-button size="sm" variant="success"><i class="bi bi-file-earmark-text me-1"></i>Ver constancia</b-button>
          </NuxtLink>
        </div>
      </b-alert>

      <b-alert v-if="tiposSinEspacios.length" :model-value="true" variant="warning" class="shadow-card">
        <strong>Sin espacios disponibles registrados:</strong> {{ tiposSinEspacios.join(', ') }}.
        <template v-if="puedeAjustarEspacios">Revisá los valores desde "Actualizar espacios".</template>
        <template v-else>Avisá a quien administra los espacios para que los revise.</template>
      </b-alert>

      <b-card class="shadow-card mb-4" data-tour="libro-espacios">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 class="text-success mb-0">Espacios disponibles</h5>
          <b-button size="sm" variant="outline-success" @click="showEspacios = true">
            <i class="bi bi-sliders me-1"></i>{{ puedeAjustarEspacios ? 'Actualizar espacios' : 'Historial de ajustes' }}
          </b-button>
        </div>
        <b-row>
          <b-col v-for="espacio in espacios" :key="espacio.tipo" cols="6" md="4" lg="2" class="mb-2">
            <div class="espacio-tile" :class="{ 'espacio-tile--agotado': espacio.disponibles <= 0 }">
              <small class="text-muted d-block">{{ nombreTipo(espacio.tipo) }}</small>
              <strong class="espacio-tile__valor">{{ espacio.disponibles }}</strong>
              <small v-if="espacio.ultimoAjuste" class="text-muted d-block" :title="espacio.ultimoAjuste.motivo">
                Ajustado el {{ formatFecha(espacio.ultimoAjuste.fecha) }}
              </small>
              <small v-else class="text-muted d-block">Valor inicial</small>
            </div>
          </b-col>
        </b-row>
      </b-card>

      <b-card class="shadow-card mb-4 filtros-listado" data-tour="libro-filtros">
        <b-row>
          <b-col md="5">
            <b-form-group label-for="libro-busqueda">
              <template #label><i class="bi bi-search"></i> Buscar óbito</template>
              <b-form-input id="libro-busqueda" v-model="busqueda" placeholder="Ingresá apellido, nombre, documento o Nº de orden" />
            </b-form-group>
          </b-col>
          <b-col md="3">
            <b-form-group label-for="libro-tipo">
              <template #label><i class="bi bi-funnel-fill"></i> Movimiento</template>
              <b-form-select id="libro-tipo" v-model="tipo" :options="tipoOptions" />
            </b-form-group>
          </b-col>
          <b-col cols="6" md="2">
            <b-form-group label="Desde" label-for="libro-desde">
              <b-form-input id="libro-desde" v-model="fechaDesde" type="date" />
            </b-form-group>
          </b-col>
          <b-col cols="6" md="2">
            <b-form-group label="Hasta" label-for="libro-hasta">
              <b-form-input id="libro-hasta" v-model="fechaHasta" type="date" />
            </b-form-group>
          </b-col>
        </b-row>
        <div class="d-flex flex-wrap justify-content-end gap-2">
          <NuxtLink v-if="idsConstanciaPagina.length" :to="enlaceConstancia(idsConstanciaPagina)">
            <b-button size="sm" variant="outline-success">
              <i class="bi bi-printer me-1"></i>Imprimir constancias de esta página
            </b-button>
          </NuxtLink>
          <b-button v-if="hayFiltros" size="sm" variant="outline-secondary" @click="limpiarFiltros">Limpiar filtros</b-button>
        </div>
      </b-card>

      <b-table
        stacked="md"
        head-row-variant="warning"
        class="table-cabecera-interna shadow-card white"
        data-tour="libro-tabla"
        :items="movimientos"
        :fields="camposTabla"
        :busy="loading"
        show-empty
        empty-text="No hay movimientos que coincidan con la búsqueda."
      >
        <template #table-busy>
          <LoadingState text="Cargando movimientos..." variant="primary" />
        </template>
        <template #cell(fecha)="row">{{ esLibre(row.item) ? (row.item.libre?.fecha || '-') : formatFecha(row.item.fecha) }}</template>
        <template #cell(tipo)="row">
          <b-badge :variant="tipoInfo(row.item.tipo).variant" class="estado-badge">{{ tipoInfo(row.item.tipo).text }}</b-badge>
          <b-badge v-if="row.item.altaPorRelevamiento" variant="light" class="estado-badge text-dark border ms-1">Relevamiento</b-badge>
        </template>
        <template #cell(obito)="row">{{ nombreCompleto({ apellido: row.item.obito.apellido, nombre: row.item.obito.nombre }) || '-' }}</template>
        <template #cell(numeroOrden)="row">{{ row.item.obito.numeroOrden || '-' }}</template>
        <template #cell(foja)="row">{{ row.item.obito.foja || '-' }}</template>
        <template #cell(detalle)="row">
          <div>{{ descripcion(row.item) }}</div>
          <small v-if="row.item.observaciones" class="text-muted">{{ recortar(row.item.observaciones) }}</small>
          <EspaciosModificados :movimiento="row.item" />
        </template>
        <template #cell(acciones)="row">
          <div class="acciones-fila">
            <b-button v-if="esLibre(row.item)" size="sm" variant="outline-secondary" title="Ver entrada" aria-label="Ver entrada" @click="abrirEntradaLibre(row.item)">
              <i class="bi bi-eye"></i><span class="d-md-none ms-1">Ver entrada</span>
            </b-button>
            <b-button v-else size="sm" variant="outline-secondary" title="Ver óbito" aria-label="Ver óbito" @click="abrirDetalle(row.item.obito.id)">
              <i class="bi bi-eye"></i><span class="d-md-none ms-1">Ver óbito</span>
            </b-button>
            <NuxtLink v-if="generaConstancia(row.item.tipo)" :to="enlaceConstancia([row.item._id])">
              <b-button size="sm" variant="outline-success" title="Ver e imprimir constancia" aria-label="Ver e imprimir constancia">
                <i class="bi bi-file-earmark-text"></i><span class="ms-1">Constancia</span>
              </b-button>
            </NuxtLink>
          </div>
        </template>
      </b-table>
      <ListPagination v-model="pagina" :total-rows="total" :per-page="porPagina" />
    </b-container>

    <MovimientoModal
      v-model="showMovimiento"
      :tipo="movimientoTipo"
      :obito-inicial="obitoParaMovimiento"
      @registrado="alRegistrar"
    />
    <EntradaLibreModal v-model="showEntradaLibre" :entrada="entradaLibre" @registrado="alRegistrar" />
    <EspaciosModal
      v-model="showEspacios"
      :espacios="espacios"
      :puede-ajustar="puedeAjustarEspacios"
      @ajustado="cargarEspacios"
    />
    <ObitoDetalleModal
      v-model="showDetalle"
      :obito-id="detalleId"
      :puede-escribir="puedeEscribir"
      @accion="onAccion"
      @actualizado="cargar"
    />
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.libro.read'],
})
useHead({ title: 'Libro de cementerio - Hacienda Villa Gesell' })
</script>

<script>
import ListPagination from '~/components/cementerio/ListPagination.vue'
import MovimientoModal from '~/components/cementerio/libro/MovimientoModal.vue'
import ObitoDetalleModal from '~/components/cementerio/libro/ObitoDetalleModal.vue'
import EspaciosModal from '~/components/cementerio/libro/EspaciosModal.vue'
import EspaciosModificados from '~/components/cementerio/libro/EspaciosModificados.vue'
import EntradaLibreModal from '~/components/cementerio/libro/EntradaLibreModal.vue'
import { ENTRADA_LIBRE_HABILITADA, TIPOS_MOVIMIENTO, TIPOS_UBICACION, generaConstancia } from '~/config/cementerioLibro'
import { camposApilables, getErrorMessage } from '~/utils/cementerio'
import { describirEntradaLibre, formatFechaLibro, formatUbicacion, nombreCompleto, tipoMovimientoInfo } from '~/utils/cementerioLibro'

export default {
  components: { ListPagination, MovimientoModal, ObitoDetalleModal, EspaciosModal, EspaciosModificados, EntradaLibreModal },
  data: () => ({
    loading: true,
    loadError: '',
    busqueda: '',
    tipo: '',
    fechaDesde: '',
    fechaHasta: '',
    pagina: 1,
    porPagina: 15,
    temporizador: null,
    showMovimiento: false,
    movimientoTipo: 'INHUMACION',
    obitoParaMovimiento: null,
    showEntradaLibre: false,
    entradaLibre: null, // sin entrada, el modal es el formulario en blanco
    showDetalle: false,
    detalleId: '',
    showEspacios: false,
    mostrarRegistrado: false,
    ultimoMovimientoId: '',
    tiposMovimiento: TIPOS_MOVIMIENTO.filter((item) => item.value !== 'LIBRE' || ENTRADA_LIBRE_HABILITADA),
    fields: [
      { key: 'fecha', label: 'Fecha' },
      { key: 'tipo', label: 'Movimiento' },
      { key: 'obito', label: 'Óbito' },
      { key: 'numeroOrden', label: 'Nº de orden' },
      { key: 'foja', label: 'Foja' },
      { key: 'detalle', label: 'Detalle' },
      { key: 'registradoPor', label: 'Registró' },
      { key: 'acciones', label: '' },
    ],
  }),
  computed: {
    camposTabla() {
      return camposApilables(this.fields)
    },
    movimientos() {
      return useCementerioLibroStore().movimientos
    },
    total() {
      return useCementerioLibroStore().total
    },
    puedeEscribir() {
      return this.$can('cementerio.libro.write')
    },
    puedeAjustarEspacios() {
      return this.$can('cementerio.libro.espacios')
    },
    espacios() {
      return useCementerioLibroStore().espacios
    },
    tiposSinEspacios() {
      return this.espacios.filter((espacio) => espacio.disponibles <= 0).map((espacio) => this.nombreTipo(espacio.tipo))
    },
    tipoOptions() {
      return [{ value: '', text: 'Todos' }, ...TIPOS_MOVIMIENTO.map((item) => ({ value: item.value, text: item.text }))]
    },
    idsConstanciaPagina() {
      return this.movimientos.filter((item) => generaConstancia(item.tipo)).map((item) => item._id)
    },
    hayFiltros() {
      return Boolean(this.busqueda || this.tipo || this.fechaDesde || this.fechaHasta)
    },
  },
  watch: {
    busqueda() {
      clearTimeout(this.temporizador)
      this.temporizador = setTimeout(() => this.filtrar(), 350)
    },
    tipo() {
      this.filtrar()
    },
    fechaDesde() {
      this.filtrar()
    },
    fechaHasta() {
      this.filtrar()
    },
    pagina() {
      this.cargar()
    },
  },
  async mounted() {
    await Promise.all([this.cargar(), this.cargarEspacios()])
    this.$tutorial?.ofrecer('cementerio-libro')
  },
  async activated() {
    await Promise.all([this.cargar(), this.cargarEspacios()])
  },
  beforeUnmount() {
    clearTimeout(this.temporizador)
  },
  methods: {
    nombreCompleto,
    generaConstancia,
    esLibre: (movimiento) => movimiento.tipo === 'LIBRE',
    tipoInfo: tipoMovimientoInfo,
    formatFecha: formatFechaLibro,
    filtrar() {
      if (this.pagina !== 1) {
        this.pagina = 1 // el watcher de `pagina` recarga
      } else {
        this.cargar()
      }
    },
    limpiarFiltros() {
      this.busqueda = ''
      this.tipo = ''
      this.fechaDesde = ''
      this.fechaHasta = ''
    },
    async cargar() {
      this.loading = true
      this.loadError = ''
      try {
        await useCementerioLibroStore().getMovimientos({
          search: this.busqueda.trim(),
          tipo: this.tipo,
          fechaDesde: this.fechaDesde,
          fechaHasta: this.fechaHasta,
          page: this.pagina,
          limit: this.porPagina,
        })
      } catch (error) {
        this.loadError = getErrorMessage(error, 'No se pudieron cargar los movimientos.')
      } finally {
        this.loading = false
      }
    },
    nombreTipo(tipo) {
      return (TIPOS_UBICACION.find((item) => item.value === tipo) || {}).text || tipo
    },
    async cargarEspacios() {
      try {
        await useCementerioLibroStore().getEspacios()
      } catch (error) {
        // el panel de espacios es informativo: si falla, el resto del libro sigue funcionando
      }
    },
    async alRegistrar(resultado) {
      const movimiento = resultado && resultado.movimiento
      this.ultimoMovimientoId = movimiento && generaConstancia(movimiento.tipo) ? String(movimiento._id) : ''
      this.mostrarRegistrado = true
      await Promise.all([this.cargar(), this.cargarEspacios()])
    },
    enlaceConstancia(ids) {
      return { path: '/cementerio/libro/constancia', query: { ids: ids.join(',') } }
    },
    descripcion(movimiento) {
      if (this.esLibre(movimiento)) return describirEntradaLibre(movimiento.libre)
      const desde = formatUbicacion(movimiento.ubicacionDesde)
      const hacia = formatUbicacion(movimiento.ubicacionHacia)
      if (movimiento.tipo === 'INHUMACION') return `Sepultura: ${hacia}`
      if (movimiento.tipo === 'TRASLADO') return `${desde || 'Sin ubicación previa'} → ${hacia || movimiento.destinoExterno}`
      if (movimiento.tipo === 'EXHUMACION') return desde ? `Desde: ${desde}` : ''
      return ''
    },
    recortar(texto) {
      return texto.length > 120 ? `${texto.slice(0, 120)}...` : texto
    },
    abrirMovimiento(tipo, obito = null) {
      if (tipo === 'LIBRE') {
        this.abrirEntradaLibre()
        return
      }
      this.movimientoTipo = tipo
      this.obitoParaMovimiento = obito
      this.showMovimiento = true
    },
    abrirEntradaLibre(entrada = null) {
      this.entradaLibre = entrada
      this.showEntradaLibre = true
    },
    abrirDetalle(id) {
      this.detalleId = id
      this.showDetalle = true
    },
    onAccion({ tipo, obito }) {
      this.showDetalle = false
      this.abrirMovimiento(tipo, obito)
    },
  },
}
</script>

<style scoped>
.registrar-titulo { flex: 0 0 100%; }
@media (min-width: 768px) {
  .registrar-titulo { flex: 0 0 auto; }
}
.espacio-tile {
  background: #f4f8f4;
  border-radius: 8px;
  padding: 0.75rem 0.9rem;
  height: 100%;
}
.espacio-tile__valor {
  color: #0c681a;
  display: block;
  font-size: 1.6rem;
  line-height: 1.2;
}
.espacio-tile--agotado {
  background: #fbe9eb;
}
.espacio-tile--agotado .espacio-tile__valor {
  color: #b02a37;
}
</style>
