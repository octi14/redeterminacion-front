<template>
  <BModal
    id="modalTasasHome"
    :model-value="mostrarModal"
    centered
    no-header
    no-footer
    no-header-close
    no-close-on-esc
    lazy
    modal-class="moratoria-modal"
    content-class="moratoria-modal-content-wrapper"
    body-class="moratoria-modal-body"
    @update:model-value="onUpdate"
    @hidden="cleanupModalArtifacts"
  >
    <div class="moratoria-modal-content">
      <div class="moratoria-frame">
        <button
          class="moratoria-close"
          aria-label="Cerrar"
          @click="cerrar"
        >
          X
        </button>
        <NuxtLink to="/tasas" class="moratoria-img-link" @click="cerrar">
          <img
            :src="tasasImg"
            alt="Ya podés descargar tus boletas y pagar tus tasas desde nuestro sitio"
            class="moratoria-img"
          />
        </NuxtLink>
      </div>
    </div>
  </BModal>
</template>

<script>
import tasasImg from '~/assets/0. Pop up_ Tasas y Boletas.png'
import { cleanupModalArtifacts as removeStaleModalLayers } from '~/utils/modalCleanup'

export default {
  name: 'ModalTasasHome',
  props: {
    mostrarModal: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'update:mostrarModal'],
  data() {
    return {
      tasasImg,
    }
  },
  methods: {
    cerrar() {
      this.$emit('update:mostrarModal', false)
      this.$emit('close')
    },
    onUpdate(value) {
      if (!value) {
        this.cerrar()
      }
    },
    cleanupModalArtifacts() {
      removeStaleModalLayers()
    },
  },
}
</script>

<style scoped>
.moratoria-modal-content {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.moratoria-frame {
  position: relative;
  width: auto;
  min-width: 0;
  max-width: 92vw;
  max-height: 90vh;
  background: transparent;
  border-radius: 0;
  overflow: visible;
  display: inline-block;
}

.moratoria-img-link {
  display: block;
  line-height: 0;
}

.moratoria-close {
  position: absolute;
  /* La imagen trae un margen transparente (5,7% arriba, 1,7% a la derecha): la X se mide desde el borde visible de la tarjeta. */
  top: calc(5.7% + 0.5rem);
  right: calc(1.7% + 0.5rem);
  width: 2.25rem;
  height: 2.25rem;
  min-width: 2.25rem;
  min-height: 2.25rem;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: none;
  color: var(--color-dark);
  cursor: pointer;
  z-index: 10;
  font-weight: 700;
  font-size: 1.15rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.moratoria-close:active {
  transform: scale(0.95);
}

.moratoria-img {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 80vh;
  object-fit: contain;
  display: block;
}

@media (max-width: 575.98px) {
  .moratoria-frame {
    max-width: 94vw;
    max-height: 92vh;
    border-radius: 0;
  }

  .moratoria-close {
    /* La caja es mas grande para el dedo: se compensa para que la X no baje hasta el texto. */
    top: calc(5.7% - 2px);
    right: calc(1.7% - 2px);
    width: 2.75rem;
    height: 2.75rem;
    min-width: 2.75rem;
    min-height: 2.75rem;
    font-size: 1.15rem;
  }

  .moratoria-img {
    max-height: 86vh;
  }
}

@media (min-width: 576px) and (max-width: 991.98px) {
  .moratoria-frame {
    max-width: 92vw;
    max-height: 90vh;
  }
  .moratoria-img {
    max-height: 84vh;
  }
}

@media (min-width: 992px) {
  .moratoria-frame {
    max-width: 760px;
  }

  .moratoria-close {
    width: 2.5rem;
    height: 2.5rem;
    min-width: 2.5rem;
    min-height: 2.5rem;
    font-size: 1rem;
  }

  .moratoria-img {
    max-width: 100%;
    max-height: 78vh;
  }
}
</style>

<style>
.moratoria-modal.show {
  display: block !important;
}

.moratoria-modal .modal-dialog {
  margin: 0.5rem;
  width: auto;
  max-width: calc(100vw - 1rem);
}

@media (min-width: 576px) {
  .moratoria-modal .modal-dialog {
    margin: 1.75rem auto;
    max-width: min(92vw, 760px);
  }
}

.moratoria-modal .modal-content {
  border: 0;
  background: transparent;
  box-shadow: none;
  background-color: transparent !important;
}

.moratoria-modal-body {
  padding: 0 !important;
  background: transparent;
  max-height: 90vh;
  overflow: hidden;
  -webkit-overflow-scrolling: touch;
}

@media (max-width: 575.98px) {
  .moratoria-modal-body {
    padding: 0 !important;
    max-height: 95vh;
  }
}

.moratoria-modal-content-wrapper {
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  border-radius: 0 !important;
}
</style>
