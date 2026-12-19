<template>
  <div class="page main-background">
    <Banner title="Tasas" />
    <MenuItem
      v-if="mostrarDescarga"
      icon="receipt"
      to="/tasas/descargar-boletas"
      title="Descargar boletas"
      description="Consultar y descargar boletas de tasas municipales"
    />
    <MenuItem
      v-if="mostrarPagoUrbana"
      icon="building"
      to="/tasas/pagar-tasas"
      title="Pagar tasas"
      description="Pago online de tasas municipales"
    />
    <MenuItem
      icon="info-circle"
      to="/tasas/pagos_dobles"
      title="Informar pagos dobles"
      description="Realizar un reclamo por pago doble de tasa urbana"
    />
    <div class="page-btn-volver-wrap">
      <NuxtLink to="/">
        <b-button variant="primary" size="sm" class="page-btn-volver">Volver</b-button>
      </NuxtLink>
    </div>
  </div>
</template>

<script>
import ProvinciaNetService from '~/service/provinciaNet.js'

export default {
  name: 'TasasIndex',
  data() {
    return {
      tasaAutomotorPublicaHabilitada: true,
      tasaUrbanaPublicaHabilitada: true,
      pagoUrbanaPublico: false,
    }
  },
  computed: {
    usuarioInternoBoletas() {
      return this.$can('boletas.manage')
    },
    // La tarjeta se muestra si al menos una de las dos descargas (automotor o urbana) está habilitada.
    mostrarDescarga() {
      return this.usuarioInternoBoletas || this.tasaAutomotorPublicaHabilitada || this.tasaUrbanaPublicaHabilitada
    },
    usuarioInternoPagoUrbana() {
      return this.$can('boletas.manage')
    },
    mostrarPagoUrbana() {
      return this.usuarioInternoPagoUrbana || this.pagoUrbanaPublico
    },
  },
  mounted() {
    this.loadTasaAutomotorConfig()
    this.loadTasaUrbanaConfig()
    this.loadPagoUrbanaConfig()
  },
  methods: {
    async loadPagoUrbanaConfig() {
      try {
        const response = await ProvinciaNetService.getConfiguracion(this.$axios)
        const data = response?.data || response
        this.pagoUrbanaPublico = data?.habilitada === true
      } catch (_) {
        this.pagoUrbanaPublico = false
      }
    },
    async loadTasaUrbanaConfig() {
      try {
        const response = await this.$axios.get('/tasas/urbana/configuracion')
        this.tasaUrbanaPublicaHabilitada = response.data.data.habilitada !== false
      } catch (_) {
        this.tasaUrbanaPublicaHabilitada = true
      }
    },
    async loadTasaAutomotorConfig() {
      try {
        const response = await this.$axios.get('/tasas/automotores/configuracion')
        this.tasaAutomotorPublicaHabilitada = response.data.data.habilitada !== false
      } catch (_) {
        this.tasaAutomotorPublicaHabilitada = true
      }
    }
  }
}
</script>
