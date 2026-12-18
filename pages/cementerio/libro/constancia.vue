<template>
  <div class="constancia-page">
    <div class="constancia-barra">
      <NuxtLink to="/cementerio/libro" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left me-1"></i>Volver al libro
      </NuxtLink>
      <small v-if="constancias.length" class="text-muted">
        {{ constancias.length === 1 ? '1 constancia' : `${constancias.length} constancias` }}.
        Para guardarlas como PDF elegí "Guardar como PDF" en la ventana de impresión.
      </small>
      <b-button variant="success" :disabled="!constancias.length" @click="imprimir">
        <i class="bi bi-printer me-1"></i>Imprimir
      </b-button>
    </div>

    <LoadingState v-if="loading" text="Preparando las constancias..." variant="primary" />
    <b-alert v-else-if="error" :model-value="true" variant="danger" class="constancia-aviso">{{ error }}</b-alert>

    <div v-else class="constancia-hojas">
      <ConstanciaDocumento v-for="constancia in constancias" :key="constancia.movimiento._id" :constancia="constancia" />
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: false,
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.libro.read'],
})
useHead({
  title: 'Constancias de cementerio - Hacienda Villa Gesell',
  bodyAttrs: { class: 'imprime-constancias' },
})
</script>

<script>
import ConstanciaDocumento from '~/components/cementerio/libro/ConstanciaDocumento.vue'
import { getErrorMessage } from '~/utils/cementerio'

export default {
  components: { ConstanciaDocumento },
  data: () => ({
    loading: true,
    error: '',
    constancias: [],
    idsCargados: '',
  }),
  computed: {
    ids() {
      const valor = this.$route.query.ids
      const texto = Array.isArray(valor) ? valor.join(',') : String(valor || '')
      return texto.split(',').map((id) => id.trim()).filter(Boolean)
    },
  },
  watch: {
    ids() {
      this.cargar()
    },
  },
  async mounted() {
    await this.cargar()
  },
  async activated() {
    await this.cargar()
  },
  methods: {
    // Abrir la constancia la numera la primera vez; por eso no se vuelve a pedir si ya se cargó este mismo pedido.
    async cargar() {
      const clave = this.ids.join(',')
      if (clave === this.idsCargados && !this.error) return
      this.idsCargados = clave
      this.loading = true
      this.error = ''
      this.constancias = []
      try {
        if (!this.ids.length) throw new Error('No se indicó ninguna constancia.')
        this.constancias = await useCementerioLibroStore().emitirConstancias({ ids: this.ids })
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudieron preparar las constancias.')
      } finally {
        this.loading = false
      }
    },
    imprimir() {
      window.print()
    },
  },
}
</script>

<style scoped>
.constancia-page {
  min-height: 100vh;
  background: #e9ecef;
  padding: 0 0 24px;
}
.constancia-barra {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  margin-bottom: 1.5rem;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}
.constancia-aviso {
  max-width: 720px;
  margin: 0 auto;
}
.constancia-hojas {
  overflow-x: auto;
}

/* En pantallas chicas se achica la hoja para verla completa; al imprimir se usa el tamaño real. */
@media screen and (max-width: 820px) {
  .constancia-hojas {
    zoom: 0.42;
  }
}

@media print {
  .constancia-barra {
    display: none;
  }
  .constancia-page {
    min-height: 0;
    background: #fff;
    padding: 0;
  }
  .constancia-hojas {
    overflow: visible;
  }
}
</style>

<style>
/* Todo el body usa la misma página que las hojas: si no, los contenedores vacíos que Nuxt agrega
   al final abren una segunda hoja en blanco al imprimir una sola constancia. */
@media print {
  body.imprime-constancias {
    page: constancia;
  }
}
</style>
