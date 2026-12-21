<template>
  <section v-if="activo" class="mantenimiento-aviso" role="status" data-test="mantenimiento-aviso">
    <i class="bi bi-tools mantenimiento-aviso__icono" aria-hidden="true"></i>
    <h1 class="mantenimiento-aviso__titulo">El sitio está en mantenimiento</h1>
    <p class="mantenimiento-aviso__texto">
      Estamos realizando tareas de mantenimiento y esta sección no está disponible por el momento.
      Por favor, volvé a intentar más tarde.
    </p>
    <div class="btn-container mantenimiento-aviso__acciones">
      <b-button variant="success" @click="reintentar">
        <i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Volver a intentar
      </b-button>
      <b-button variant="outline-success" to="/">Ir al inicio</b-button>
    </div>
  </section>
  <div v-show="!activo">
    <slot />
  </div>
</template>

<script setup>
import { rutaDisponibleEnMantenimiento } from '~/utils/mantenimiento.js'

// Modo mantenimiento: middleware/mantenimiento.global.js y plugins/api.js dejan en el estado
// comun si el sitio esta en mantenimiento. Mientras lo este, las pantallas que dependen del
// backend se reemplazan por este aviso; las informativas se siguen viendo.
const route = useRoute()
const mantenimientoActivo = useState('mantenimientoActivo', () => false)

const activo = computed(() => mantenimientoActivo.value && !rutaDisponibleEnMantenimiento(route.path))

function reintentar() {
  if (import.meta.client) window.location.reload()
}
</script>

<style scoped>
.mantenimiento-aviso {
  max-width: 640px;
  margin: 4rem auto;
  padding: 2.5rem 1.5rem;
  text-align: center;
}
.mantenimiento-aviso__icono {
  font-size: 3.5rem;
  color: #e88a19;
}
.mantenimiento-aviso__titulo {
  margin: 1rem 0 0.75rem;
  font-size: 1.9rem;
  font-weight: 700;
  color: #0c681a;
}
.mantenimiento-aviso__texto {
  font-size: 1.05rem;
  color: #444;
}
.mantenimiento-aviso__acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
  margin-top: 1.5rem;
}
</style>
