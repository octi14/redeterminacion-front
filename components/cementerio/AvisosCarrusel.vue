<template>
  <b-alert v-if="aviso" :model-value="true" :variant="aviso.variant" class="shadow-card avisos" role="region" aria-label="Avisos de declaraciones juradas">
    <div class="avisos__cuerpo">
      <button v-if="varios" type="button" class="avisos__flecha" aria-label="Aviso anterior" @click="mover(-1)">
        <i class="bi bi-chevron-left" aria-hidden="true"></i>
      </button>

      <div class="avisos__contenido" aria-live="polite">
        <div v-if="varios" class="avisos__contador">Aviso {{ indice + 1 }} de {{ avisos.length }}</div>
        <strong>{{ aviso.titulo }}</strong>
        {{ aviso.texto }}
      </div>

      <b-button v-if="aviso.boton" :variant="aviso.variant" class="avisos__accion" @click="$emit('accion', aviso)">{{ aviso.boton }}</b-button>

      <button v-if="varios" type="button" class="avisos__flecha" aria-label="Aviso siguiente" @click="mover(1)">
        <i class="bi bi-chevron-right" aria-hidden="true"></i>
      </button>
    </div>

    <div v-if="varios" class="avisos__puntos">
      <button
        v-for="(item, posicion) in avisos"
        :key="item.key"
        type="button"
        class="avisos__punto"
        :class="{ 'avisos__punto--activo': posicion === indice }"
        :aria-label="`Ver aviso ${posicion + 1}: ${item.titulo}`"
        :aria-current="posicion === indice ? 'true' : null"
        @click="indice = posicion"
      ></button>
    </div>
  </b-alert>
</template>

<script>
export default {
  emits: ['accion'],
  props: {
    // { key, variant, titulo, texto, boton }
    avisos: { type: Array, default: () => [] },
  },
  data: () => ({
    indice: 0,
  }),
  computed: {
    aviso() {
      return this.avisos[this.indice] || null
    },
    varios() {
      return this.avisos.length > 1
    },
  },
  watch: {
    // Al resolver un aviso la lista se achica: la posición no puede quedar fuera.
    avisos(items) {
      this.indice = Math.min(this.indice, Math.max(0, items.length - 1))
    },
  },
  methods: {
    mover(paso) {
      this.indice = (this.indice + paso + this.avisos.length) % this.avisos.length
    },
  },
}
</script>

<style scoped>
.avisos__cuerpo {
  align-items: center;
  display: flex;
  gap: 0.75rem;
}
.avisos__contenido {
  flex: 1;
  min-width: 0;
}
.avisos__contador {
  font-size: 0.8rem;
  font-weight: 700;
}
.avisos__accion {
  white-space: nowrap;
}
.avisos__flecha {
  background: none;
  border: 0;
  color: inherit;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0.5rem;
}
.avisos__puntos {
  display: flex;
  justify-content: center;
  margin-top: 0.35rem;
}
/* El botón es más grande que el punto que se ve, para poder tocarlo en el celular. */
.avisos__punto {
  background: none;
  border: 0;
  color: inherit;
  line-height: 0;
  padding: 0.45rem;
}
.avisos__punto::before {
  background: currentColor;
  border-radius: 50%;
  content: '';
  display: block;
  height: 9px;
  opacity: 0.3;
  width: 9px;
}
.avisos__punto--activo::before {
  opacity: 1;
}

@media (max-width: 767.98px) {
  .avisos__cuerpo {
    flex-wrap: wrap;
    gap: 0.5rem 0.25rem;
  }
  .avisos__contenido {
    flex-basis: calc(100% - 6rem);
  }
  .avisos__accion {
    order: 1;
    white-space: normal;
    width: 100%;
  }
}
</style>
