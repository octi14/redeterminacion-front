<template>
  <b-modal
    :model-value="modelValue"
    title="Datos de la funeraria"
    title-class="text-light"
    header-bg-variant="success"
    centered
    size="lg"
    no-close-on-backdrop
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <b-alert v-if="faltantesTexto" :model-value="true" variant="warning">
      Antes de cargar fallecidos tenés que completar los datos de la funeraria. Falta: <strong>{{ faltantesTexto }}</strong>.
    </b-alert>
    <b-alert v-if="error" :model-value="true" variant="danger">{{ error }}</b-alert>

    <b-row>
      <b-col md="6" class="mb-2">
        <b-form-group label="Nombre" label-for="funeraria-nombre">
          <b-form-input id="funeraria-nombre" :model-value="funeraria && funeraria.nombre" disabled />
        </b-form-group>
      </b-col>
      <b-col md="6" class="mb-2">
        <b-form-group label="CUIT" label-for="funeraria-cuit">
          <b-form-input id="funeraria-cuit" :model-value="funeraria && funeraria.cuit" disabled />
        </b-form-group>
      </b-col>
      <b-col cols="12">
        <small class="text-muted">El nombre y el CUIT los define el municipio. Si hay un error, comunicate con Recaudaciones.</small>
      </b-col>
      <b-col md="6" class="mt-3 mb-2">
        <b-form-group label="Nombre del responsable *" label-for="funeraria-responsable">
          <b-form-input id="funeraria-responsable" v-model="form.responsable" maxlength="120" :disabled="enviando" />
        </b-form-group>
      </b-col>
      <b-col md="6" class="mt-md-3 mb-2">
        <b-form-group label="Teléfono de contacto *" label-for="funeraria-telefono">
          <b-form-input
            id="funeraria-telefono"
            v-model="form.telefono"
            maxlength="25"
            :state="form.telefono && !telefonoValido ? false : null"
            :disabled="enviando"
          />
          <small v-if="form.telefono && !telefonoValido" class="text-danger">Solo números, espacios, +, - y paréntesis.</small>
        </b-form-group>
      </b-col>
      <b-col md="6" class="mb-2">
        <b-form-group label="Correo electrónico *" label-for="funeraria-mail">
          <b-form-input
            id="funeraria-mail"
            v-model="form.mail"
            maxlength="120"
            :state="form.mail && !mailValido ? false : null"
            :disabled="enviando"
          />
          <small v-if="form.mail && !mailValido" class="text-danger">Correo electrónico inválido.</small>
        </b-form-group>
      </b-col>
    </b-row>

    <template #footer>
      <div class="btn-container w-100">
        <b-button variant="secondary" :disabled="enviando" @click="$emit('update:modelValue', false)">
          {{ faltantesTexto ? 'Completar más tarde' : 'Cancelar' }}
        </b-button>
        <b-button variant="success" :disabled="!puedeGuardar" @click="guardar">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Guardando...' : 'Guardar datos' }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>
import { funerariaFaltantes, getErrorMessage } from '~/utils/cementerio'

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEFONO = /^[\d\s+()-]{6,25}$/

export default {
  emits: ['update:modelValue', 'guardado'],
  props: {
    modelValue: { type: Boolean, default: false },
    funeraria: { type: Object, default: null },
  },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data: () => ({
    form: { responsable: '', telefono: '', mail: '' },
    enviando: false,
    error: '',
  }),
  computed: {
    faltantesTexto() {
      return funerariaFaltantes(this.funeraria).map((campo) => campo.label).join(', ')
    },
    telefonoValido() {
      return TELEFONO.test(this.form.telefono.trim())
    },
    mailValido() {
      return MAIL.test(this.form.mail.trim())
    },
    puedeGuardar() {
      return !this.enviando && Boolean(this.form.responsable.trim()) && this.telefonoValido && this.mailValido
    },
  },
  watch: {
    modelValue(abierto) {
      if (!abierto) return
      this.error = ''
      this.form = {
        responsable: (this.funeraria && this.funeraria.responsable) || '',
        telefono: (this.funeraria && this.funeraria.telefono) || '',
        mail: (this.funeraria && this.funeraria.mail) || '',
      }
    },
  },
  methods: {
    async guardar() {
      if (!this.puedeGuardar) return
      this.enviando = true
      this.error = ''
      try {
        const actualizada = await useCementerioStore().actualizarMiFuneraria({
          responsable: this.form.responsable.trim(),
          telefono: this.form.telefono.trim(),
          mail: this.form.mail.trim(),
        })
        this.showToast('Los datos de la funeraria fueron guardados.', { variant: 'success', solid: true })
        this.$emit('guardado', actualizada)
        this.$emit('update:modelValue', false)
      } catch (error) {
        this.error = getErrorMessage(error, 'No se pudieron guardar los datos de la funeraria.')
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>
