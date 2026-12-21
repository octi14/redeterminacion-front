<template>
  <div>
    <h6 class="section-title">Datos del registro</h6>
    <b-row>
      <b-col md="4" class="mb-2">
        <b-form-group label="Nº de orden *" :label-for="`${uid}-orden`">
          <b-form-input
            :id="`${uid}-orden`"
            type="number"
            min="1"
            :model-value="modelValue.numeroOrden"
            :disabled="disabled"
            @update:model-value="set('numeroOrden', $event)"
          />
          <small v-if="sugerenciaNumeroOrden && !disabled" class="text-muted">
            Siguiente número sugerido: {{ sugerenciaNumeroOrden }}
          </small>
        </b-form-group>
      </b-col>
      <b-col md="4" class="mb-2">
        <b-form-group label="Foja *" :label-for="`${uid}-foja`">
          <b-form-input
            :id="`${uid}-foja`"
            type="number"
            min="1"
            :model-value="modelValue.foja"
            :disabled="disabled"
            @update:model-value="set('foja', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="4" class="mb-2">
        <b-form-group label="Libreta de cementerio Nº" :label-for="`${uid}-libreta`">
          <b-form-input
            :id="`${uid}-libreta`"
            :model-value="modelValue.libretaNumero"
            :disabled="disabled"
            maxlength="40"
            @update:model-value="set('libretaNumero', $event)"
          />
        </b-form-group>
      </b-col>
    </b-row>

    <h6 class="section-title">Fallecido</h6>
    <b-row>
      <b-col md="4" class="mb-2">
        <b-form-group label="Apellido *" :label-for="`${uid}-apellido`">
          <b-form-input
            :id="`${uid}-apellido`"
            :model-value="modelValue.fallecido.apellido"
            :disabled="disabled"
            maxlength="120"
            @update:model-value="set('fallecido.apellido', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="4" class="mb-2">
        <b-form-group label="Nombre *" :label-for="`${uid}-nombre`">
          <b-form-input
            :id="`${uid}-nombre`"
            :model-value="modelValue.fallecido.nombre"
            :disabled="disabled"
            maxlength="120"
            @update:model-value="set('fallecido.nombre', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="2" class="mb-2">
        <b-form-group label="Tipo de documento" :label-for="`${uid}-tipo-documento`">
          <b-form-select
            :id="`${uid}-tipo-documento`"
            :model-value="modelValue.fallecido.tipoDocumento"
            :options="tipoDocumentoOptions"
            :disabled="disabled"
            @update:model-value="set('fallecido.tipoDocumento', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="2" class="mb-2">
        <b-form-group label="Nro de documento" :label-for="`${uid}-numero-documento`">
          <b-form-input
            :id="`${uid}-numero-documento`"
            :model-value="modelValue.fallecido.numeroDocumento"
            :disabled="disabled"
            maxlength="30"
            @update:model-value="set('fallecido.numeroDocumento', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="6" class="mb-2">
        <b-form-group label="Domicilio" :label-for="`${uid}-domicilio`">
          <b-form-input
            :id="`${uid}-domicilio`"
            :model-value="modelValue.fallecido.domicilio"
            :disabled="disabled"
            @update:model-value="set('fallecido.domicilio', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="2" class="mb-2">
        <b-form-group label="Nacionalidad" :label-for="`${uid}-nacionalidad`">
          <b-form-input
            :id="`${uid}-nacionalidad`"
            :model-value="modelValue.fallecido.nacionalidad"
            :disabled="disabled"
            maxlength="60"
            @update:model-value="set('fallecido.nacionalidad', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="2" class="mb-2">
        <b-form-group label="Edad" :label-for="`${uid}-edad`">
          <b-form-input
            :id="`${uid}-edad`"
            :model-value="modelValue.fallecido.edad"
            :disabled="disabled"
            maxlength="30"
            placeholder="Ej: 25, 3 meses"
            @update:model-value="set('fallecido.edad', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="2" class="mb-2">
        <b-form-group label="Estado civil" :label-for="`${uid}-estado-civil`">
          <b-form-select
            :id="`${uid}-estado-civil`"
            :model-value="modelValue.fallecido.estadoCivil"
            :options="estadoCivilOptions"
            :disabled="disabled"
            @update:model-value="set('fallecido.estadoCivil', $event)"
          />
        </b-form-group>
      </b-col>
    </b-row>

    <h6 class="section-title">Fallecimiento</h6>
    <b-row>
      <b-col md="3" class="mb-2">
        <b-form-group :label="exigirFechaFallecimiento ? 'Fecha de fallecimiento *' : 'Fecha de fallecimiento'" :label-for="`${uid}-fecha`">
          <b-form-input
            :id="`${uid}-fecha`"
            type="date"
            :max="hoy"
            :state="fechaFutura ? false : null"
            :model-value="modelValue.fallecimiento.fecha"
            :disabled="disabled"
            @update:model-value="set('fallecimiento.fecha', $event)"
          />
          <small v-if="fechaFutura" class="text-danger" role="alert">La fecha no puede ser posterior a hoy.</small>
        </b-form-group>
      </b-col>
      <b-col md="3" class="mb-2">
        <b-form-group label="Registro Civil, acta Nº" :label-for="`${uid}-acta`">
          <b-form-input
            :id="`${uid}-acta`"
            :model-value="modelValue.fallecimiento.registroCivilActa"
            :disabled="disabled"
            maxlength="60"
            @update:model-value="set('fallecimiento.registroCivilActa', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="3" class="mb-2">
        <b-form-group label="Causa del fallecimiento" :label-for="`${uid}-causa`">
          <b-form-input
            :id="`${uid}-causa`"
            :model-value="modelValue.fallecimiento.causa"
            :disabled="disabled"
            maxlength="200"
            @update:model-value="set('fallecimiento.causa', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="3" class="mb-2">
        <b-form-group label="Facultativo que extendió el certificado" :label-for="`${uid}-facultativo`">
          <b-form-input
            :id="`${uid}-facultativo`"
            :model-value="modelValue.fallecimiento.facultativo"
            :disabled="disabled"
            maxlength="120"
            @update:model-value="set('fallecimiento.facultativo', $event)"
          />
        </b-form-group>
      </b-col>
    </b-row>

    <h6 class="section-title">Familiar responsable</h6>
    <b-row>
      <b-col md="4" class="mb-2">
        <b-form-group label="Apellido y nombre" :label-for="`${uid}-fam-nombre`">
          <b-form-input
            :id="`${uid}-fam-nombre`"
            :model-value="modelValue.familiarResponsable.nombre"
            :disabled="disabled"
            maxlength="120"
            @update:model-value="set('familiarResponsable.nombre', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="5" class="mb-2">
        <b-form-group label="Domicilio" :label-for="`${uid}-fam-domicilio`">
          <b-form-input
            :id="`${uid}-fam-domicilio`"
            :model-value="modelValue.familiarResponsable.domicilio"
            :disabled="disabled"
            @update:model-value="set('familiarResponsable.domicilio', $event)"
          />
        </b-form-group>
      </b-col>
      <b-col md="3" class="mb-2">
        <b-form-group label="Teléfono" :label-for="`${uid}-fam-telefono`">
          <b-form-input
            :id="`${uid}-fam-telefono`"
            :model-value="modelValue.familiarResponsable.telefono"
            :disabled="disabled"
            maxlength="40"
            @update:model-value="set('familiarResponsable.telefono', $event)"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </div>
</template>

<script>
import { ESTADOS_CIVILES, TIPOS_DOCUMENTO_FALLECIDO } from '~/config/cementerioLibro'
import { hoyInputDate } from '~/utils/cementerioLibro'

let secuencia = 0

export default {
  emits: ['update:modelValue'],
  props: {
    modelValue: { type: Object, required: true },
    disabled: { type: Boolean, default: false },
    exigirFechaFallecimiento: { type: Boolean, default: false },
    sugerenciaNumeroOrden: { type: Number, default: null },
  },
  data() {
    secuencia += 1
    return {
      uid: `obito-${secuencia}`,
      hoy: hoyInputDate(),
      estadoCivilOptions: [{ value: '', text: 'Sin dato' }, ...ESTADOS_CIVILES],
      tipoDocumentoOptions: [{ value: '', text: 'Sin dato' }, ...TIPOS_DOCUMENTO_FALLECIDO],
      // Último valor emitido (ver UbicacionFields): evita perder cambios seguidos.
      ultimo: this.modelValue,
    }
  },
  computed: {
    fechaFutura() {
      const fecha = this.modelValue.fallecimiento.fecha
      return !this.disabled && Boolean(fecha) && fecha > this.hoy
    },
  },
  watch: {
    modelValue(valor) {
      this.ultimo = valor
    },
  },
  methods: {
    set(path, valor) {
      const siguiente = JSON.parse(JSON.stringify(this.ultimo))
      const claves = path.split('.')
      let destino = siguiente
      claves.slice(0, -1).forEach((clave) => { destino = destino[clave] })
      destino[claves[claves.length - 1]] = valor
      this.ultimo = siguiente
      this.$emit('update:modelValue', siguiente)
    },
  },
}
</script>

<style scoped>
.section-title {
  color: #0c681a;
  font-weight: 700;
  margin: 1rem 0 0.5rem;
}
.section-title:first-child {
  margin-top: 0;
}
</style>
