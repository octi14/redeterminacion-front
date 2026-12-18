<template>
  <b-button size="sm" variant="outline-success" :data-tutorial="tutorial" @click="abrir">
    <i class="bi bi-question-circle me-1" aria-hidden="true"></i>Ver tutorial
  </b-button>
</template>

<script>
// Abre el tutorial guiado de la pantalla (ver plugins/tutorial.client.js). Lo muestra `<Banner tutorial="id">`.
export default {
  name: 'TutorialBoton',
  props: {
    // Id del recorrido en config/tutoriales.js
    tutorial: { type: String, required: true },
  },
  beforeUnmount() {
    // Al salir de la pantalla no puede quedar el fondo oscuro ni un globo apuntando a algo que ya no está.
    this.$tutorial?.cerrar()
  },
  methods: {
    abrir() {
      this.$tutorial?.iniciar(this.tutorial)
    },
  },
}
</script>
