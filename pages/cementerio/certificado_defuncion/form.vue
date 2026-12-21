<template>
<div class="page main-background">
  <Banner :title="isEdit ? 'Editar fallecido' : 'Nuevo fallecido'" subtitle="Declaración jurada de cementerio" tutorial="cementerio-fallecido" />
  <LoadingOverlay :show="loadingRecord" message="Cargando datos del fallecido..." />

  <b-alert v-if="loadError" :model-value="true" variant="danger" class="col-8" style="margin: 1rem auto">
    {{ loadError }}
  </b-alert>

  <b-form v-if="!loadingRecord" @submit.prevent="onSubmitForm" class="my-3" style="margin-left:10px;margin-right:10px">
    <b-card no-body class="col-8 mt-1 section-card" data-tour="fallecido-responsable" style="margin: 0px auto 2rem">
      <fieldset>
        <legend><h3>Datos del responsable del óbito</h3></legend>
      </fieldset>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Tipo de documento *" label-for="resp-tipo-doc">
            <b-form-select id="resp-tipo-doc" v-model="responsable.tipoDocumento" @change="$v.responsable.tipoDocumento.$touch(); $v.responsable.numeroDocumento.$touch()">
              <option value="" disabled>Seleccioná un tipo</option>
              <option v-for="tipo in TIPOS_DOCUMENTO_RESPONSABLE" :key="tipo" :value="tipo">{{ tipo }}</option>
            </b-form-select>
            <div v-if="$v.responsable.tipoDocumento.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Nro de documento *" label-for="resp-nro-doc">
            <b-form-input
              id="resp-nro-doc"
              v-model="responsable.numeroDocumento"
              :placeholder="reglaDocumento ? reglaDocumento.placeholder : ''"
              :disabled="!responsable.tipoDocumento"
              @blur="$v.responsable.numeroDocumento.$touch()"
            ></b-form-input>
            <div v-if="$v.responsable.numeroDocumento.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i>
              {{ reglaDocumento && responsable.numeroDocumento ? reglaDocumento.mensaje : 'Campo requerido.' }}
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Nombre y apellido del responsable *" label-for="resp-nombre">
            <b-form-input id="resp-nombre" v-model="responsable.nombre" autocomplete="off" @blur="$v.responsable.nombre.$touch()"></b-form-input>
            <div v-if="$v.responsable.nombre.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Teléfono de contacto *" label-for="resp-tel">
            <b-form-input id="resp-tel" v-model="responsable.telefono" type="tel" inputmode="tel" autocomplete="off" @blur="$v.responsable.telefono.$touch()"></b-form-input>
            <div v-if="$v.responsable.telefono.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Debe ser numérico.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Correo electrónico *" label-for="resp-mail">
            <b-form-input id="resp-mail" v-model="responsable.mail" type="email" inputmode="email" autocomplete="off" @blur="$v.responsable.mail.$touch()"></b-form-input>
            <div v-if="$v.responsable.mail.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Email inválido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Repita el correo electrónico *" label-for="resp-mail2">
            <b-form-input id="resp-mail2" v-model="responsable.mail2" type="email" inputmode="email" autocomplete="off" @blur="$v.responsable.mail2.$touch()"></b-form-input>
            <div v-if="$v.responsable.mail2.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Los correos deben coincidir.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <h5 class="mt-2 text-success"><b>Domicilio</b></h5>
      <b-row>
        <b-col lg="6">
          <b-form-group label="País *" label-for="resp-pais">
            <b-form-select id="resp-pais" v-model="responsable.pais" @change="onCambioPais">
              <option value="" disabled>Seleccioná un país</option>
              <option v-for="pais in PAISES" :key="pais.value" :value="pais.value">{{ pais.text }}</option>
            </b-form-select>
            <div v-if="$v.responsable.pais.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6" v-if="esArgentina">
          <b-form-group label="Provincia *" label-for="resp-provincia">
            <b-form-select id="resp-provincia" v-model="responsable.provincia" @change="$v.responsable.provincia.$touch()">
              <option value="" disabled>Seleccioná una provincia</option>
              <option v-for="provincia in PROVINCIAS" :key="provincia" :value="provincia">{{ provincia }}</option>
            </b-form-select>
            <div v-if="$v.responsable.provincia.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Ciudad *" label-for="resp-ciudad">
            <b-form-input id="resp-ciudad" v-model="responsable.ciudad" @blur="$v.responsable.ciudad.$touch()"></b-form-input>
            <div v-if="$v.responsable.ciudad.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Código postal *" label-for="resp-cp">
            <b-form-input id="resp-cp" v-model="responsable.codigoPostal" :placeholder="reglaCodigoPostal.placeholder" @blur="$v.responsable.codigoPostal.$touch()"></b-form-input>
            <div v-if="$v.responsable.codigoPostal.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i>
              {{ responsable.codigoPostal ? reglaCodigoPostal.mensaje : 'Campo requerido.' }}
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="12">
          <b-form-group label="Dirección *" label-for="resp-direccion">
            <b-form-input id="resp-direccion" v-model="responsable.direccion" placeholder="Calle, número, piso y departamento" @blur="$v.responsable.direccion.$touch()"></b-form-input>
            <div v-if="$v.responsable.direccion.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
    </b-card>

    <b-card no-body class="col-8 mt-1 section-card" data-tour="fallecido-obito" style="margin: 0px auto 2rem">
      <fieldset>
        <legend><h3>Datos del óbito</h3></legend>
      </fieldset>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Apellido *" label-for="obi-apellido">
            <b-form-input id="obi-apellido" v-model="obito.apellido" @blur="$v.obito.apellido.$touch()"></b-form-input>
            <div v-if="$v.obito.apellido.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Nombre *" label-for="obi-nombre">
            <b-form-input id="obi-nombre" v-model="obito.nombre" @blur="$v.obito.nombre.$touch()"></b-form-input>
            <div v-if="$v.obito.nombre.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Tipo de documento *" label-for="obi-tipo">
            <b-form-select id="obi-tipo" v-model="obito.tipoDocumento" @change="$v.obito.tipoDocumento.$touch(); obito.numeroDocumento && $v.obito.numeroDocumento.$touch()">
              <option value="" disabled>Seleccioná un tipo</option>
              <option v-for="tipo in TIPOS_DOCUMENTO_OBITO" :key="tipo" :value="tipo">{{ tipo }}</option>
            </b-form-select>
            <div v-if="$v.obito.tipoDocumento.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group label="Nro de documento *" label-for="obi-num">
            <b-form-input
              id="obi-num"
              v-model="obito.numeroDocumento"
              :placeholder="reglaDocumentoObito ? reglaDocumentoObito.placeholder : ''"
              @blur="$v.obito.numeroDocumento.$touch()"
            ></b-form-input>
            <div v-if="$v.obito.numeroDocumento.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i>
              {{ reglaDocumentoObito && obito.numeroDocumento ? reglaDocumentoObito.mensaje : 'Campo requerido.' }}
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Fecha de defunción *" label-for="obi-fecha">
            <b-form-input id="obi-fecha" type="date" v-model="obito.fechaDefuncion" :max="fechaDeHoy" @blur="$v.obito.fechaDefuncion.$touch()"></b-form-input>
            <div v-if="$v.obito.fechaDefuncion.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i>
              {{ obito.fechaDefuncion ? 'La fecha no puede ser posterior a hoy.' : 'Campo requerido.' }}
            </div>
          </b-form-group>
        </b-col>
      </b-row>
    </b-card>

    <b-card no-body class="col-8 mt-1 section-card" data-tour="fallecido-sepultura" style="margin: 0px auto 2rem">
      <fieldset>
        <legend><h3>Sepultura</h3></legend>
      </fieldset>
      <b-row>
        <b-col lg="6">
          <b-form-group label="Tipo de sepultura *" label-for="tipo-sepultura">
            <b-form-select id="tipo-sepultura" v-model="tipoSepultura" @change="$v.tipoSepultura.$touch()">
              <option value="" disabled>Seleccioná un tipo</option>
              <option
                v-for="tipo in TIPOS_SEPULTURA"
                :key="tipo.value"
                :value="tipo.value"
                :disabled="tipoAgotado(tipo.value) && tipo.value !== tipoSepultura"
              >{{ tipo.text }}{{ tipoAgotado(tipo.value) ? ' (sin cupo disponible)' : '' }}</option>
            </b-form-select>
            <div v-if="$v.tipoSepultura.$error" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> Campo requerido.
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-alert v-if="tiposSinCupoTexto" :model-value="true" variant="warning" class="mb-0">
        No hay cupo disponible para: <strong>{{ tiposSinCupoTexto }}</strong>.
        Si tenés alguna duda, comunicate con <a href="mailto:recaudaciones@gesell.gob.ar">recaudaciones@gesell.gob.ar</a>.
      </b-alert>
    </b-card>

    <b-card no-body class="col-8 mt-1 section-card" data-tour="fallecido-documentacion" style="margin: 0px auto 2rem">
      <fieldset>
        <legend><h3>Documentación</h3></legend>
        <p v-if="!isEdit">Subí archivos legibles en formato imagen o PDF (máx. 15 Mb).</p>
        <p v-else>Los documentos no se pueden reemplazar desde esta pantalla. Si necesitás cambiarlos, eliminá el fallecido desde el listado del período y cargalo de nuevo.</p>
      </fieldset>

      <b-row>
        <b-col lg="12" style="margin-bottom: 1rem;">
          <b-form-checkbox v-model="exentoPagoTasa">
            Exento del pago de tasa
          </b-form-checkbox>
        </b-col>
      </b-row>
      <b-row v-if="!isEdit">
        <b-col lg="6">
          <b-form-group label="Certificado de defunción *" label-for="doc-cert">
            <b-form-file id="doc-cert" v-model="documentos.certificadoDefuncion" placeholder="No se seleccionó un archivo." browse-text="Examinar" accept=".pdf, image/*"
              @update:model-value="validarDocumento('certificadoDefuncion', $event)"></b-form-file>
            <div v-if="docErrors.certificadoDefuncion" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> {{ docErrors.certificadoDefuncion }}
            </div>
          </b-form-group>
        </b-col>
        <b-col lg="6">
          <b-form-group :label="exentoPagoTasa ? 'Comprobante de exento de pago *' : 'Comprobante de pago de Tasa Derecho de cementerio *'" label-for="doc-pago">
            <b-form-file id="doc-pago" v-model="documentos.comprobantePagoTasa" placeholder="No se seleccionó un archivo." browse-text="Examinar" accept=".pdf, image/*"
              @update:model-value="validarDocumento('comprobantePagoTasa', $event)"></b-form-file>
            <div v-if="docErrors.comprobantePagoTasa" class="validation-error">
              <i class="bi bi-exclamation-octagon text-danger"></i> {{ docErrors.comprobantePagoTasa }}
            </div>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row v-else>
        <b-col lg="6">
          <div class="mb-2"><strong>Certificado de defunción:</strong>
            <a v-if="documentosExistentes.certificadoDefuncion" :href="documentosExistentes.certificadoDefuncion.url" target="_blank">Ver archivo</a>
            <span v-else class="text-muted"> Sin archivo</span>
          </div>
        </b-col>
        <b-col lg="6">
          <div class="mb-2"><strong>Comprobante de pago/exención:</strong>
            <a v-if="documentosExistentes.comprobantePagoTasa" :href="documentosExistentes.comprobantePagoTasa.url" target="_blank">Ver archivo</a>
            <span v-else class="text-muted"> Sin archivo</span>
          </div>
        </b-col>
      </b-row>
    </b-card>

    <div class="centeredContainer">
      <fieldset class="btn-container" data-tour="fallecido-acciones">
        <b-button size="lg" @click="onCancel" variant="danger" class="btn-cancel" :disabled="enviando">Cancelar</b-button>
        <b-button size="lg" type="submit" variant="success" :disabled="enviando">
          <b-spinner v-if="enviando" small class="me-2" />
          {{ enviando ? 'Guardando...' : (isEdit ? 'Guardar cambios' : 'Enviar') }}
        </b-button>
      </fieldset>
      <div v-if="intentoEnvio && !areAllFieldsComplete" class="validation-error" role="alert">
        <i class="bi bi-exclamation-octagon text-danger"></i> Completá los campos marcados con (*) que tienen errores.
      </div>
    </div>
  </b-form>

  <BModal v-model="showOk" title="" ok-only :header-bg-variant="'success'" centered @hidden="onOkClosed">
    <template #header>
      <div class="centeredContainer"><h3>
        <i class="bi bi-check-circle-fill text-light"></i>
      </h3></div>
    </template>
    <div class="centeredContainer">
      <p class="modal-subtitle">¡El fallecido fue registrado!</p>
      <p class="">Ya podés verlo en la declaración jurada del período.</p>
    </div>
  </BModal>
</div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated', 'require-admin'],
  permissions: ['cementerio.read', 'cementerio.update', 'cementerio.admin'],
})
</script>

<script>
import { required, numeric, email } from '@vuelidate/validators';
import { TIPOS_SEPULTURA, TIPOS_DOCUMENTO_RESPONSABLE, REGLAS_DOCUMENTO_RESPONSABLE, TIPOS_DOCUMENTO_OBITO, REGLAS_DOCUMENTO_OBITO, REGLAS_CODIGO_POSTAL, PAIS_ARGENTINA, PROVINCIAS } from '~/config/cementerio';
import LoadingOverlay from '~/components/cementerio/LoadingOverlay.vue';
import { getErrorMessage, funerariaFaltantes, mensajeArchivoInvalido, opcionesPaises } from '~/utils/cementerio';

export default{
  components: { LoadingOverlay },
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  validations() {
    return {
      responsable: {
        tipoDocumento: { required },
        numeroDocumento: {
          required,
          formato: (valor) => {
            const regla = REGLAS_DOCUMENTO_RESPONSABLE[this.responsable.tipoDocumento];
            return !valor || !regla || regla.regex.test(valor);
          },
        },
        nombre: { required },
        telefono: { required, numeric },
        mail: { required, email },
        mail2: { required, email, sameAs: (valor) => valor === this.responsable.mail },
        pais: { required },
        // La provincia solo se pide (y se muestra) para Argentina.
        provincia: { requerida: (valor) => !this.esArgentina || Boolean(valor) },
        ciudad: { required },
        codigoPostal: { required, formato: (valor) => !valor || this.reglaCodigoPostal.regex.test(valor) },
        direccion: { required },
      },
      obito: {
        apellido: { required },
        nombre: { required },
        tipoDocumento: { required },
        numeroDocumento: {
          required,
          formato: (valor) => {
            const regla = REGLAS_DOCUMENTO_OBITO[this.obito.tipoDocumento];
            return !valor || !regla || regla.regex.test(valor);
          },
        },
        fechaDefuncion: { required, noFutura: (valor) => !valor || valor <= this.fechaDeHoy }
      },
      tipoSepultura: { required },
    }
  },
  data(){
    return{
      // Se completa en created(). Declararlo en data() hace que Vue desenvuelva el ref que devuelve Vuelidate.
      v$: null,
      TIPOS_SEPULTURA,
      TIPOS_DOCUMENTO_RESPONSABLE,
      TIPOS_DOCUMENTO_OBITO,
      PROVINCIAS,
      PAISES: opcionesPaises(),
      editId: null,
      loadingRecord: false,
      loadError: '',
      enviando: false,
      intentoEnvio: false,
      responsable: {
        tipoDocumento: '', numeroDocumento: '', nombre: '', telefono: '', mail: '', mail2: '',
        pais: PAIS_ARGENTINA, provincia: '', ciudad: '', codigoPostal: '', direccion: '',
      },
      obito: { apellido: '', nombre: '', tipoDocumento: '', numeroDocumento: '', fechaDefuncion: '' },
      tipoSepultura: '',
      documentos: { certificadoDefuncion: null, comprobantePagoTasa: null },
      documentosExistentes: {},
      docErrors: { certificadoDefuncion: null, comprobantePagoTasa: null },
      exentoPagoTasa: false,
      showOk: false,
      cupos: {},
      tipoSepulturaOriginal: '',
    }
  },
  computed:{
    isEdit(){
      return Boolean(this.editId);
    },
    // Fecha local de hoy (AAAA-MM-DD): tope para la fecha de defunción.
    fechaDeHoy(){
      const hoy = new Date();
      const dosDigitos = (numero) => String(numero).padStart(2, '0');
      return `${hoy.getFullYear()}-${dosDigitos(hoy.getMonth() + 1)}-${dosDigitos(hoy.getDate())}`;
    },
    esArgentina(){
      return this.responsable.pais === PAIS_ARGENTINA;
    },
    reglaCodigoPostal(){
      return this.esArgentina ? REGLAS_CODIGO_POSTAL.AR : REGLAS_CODIGO_POSTAL.EXTERIOR;
    },
    reglaDocumentoObito(){
      return REGLAS_DOCUMENTO_OBITO[this.obito.tipoDocumento] || null;
    },
    reglaDocumento(){
      return REGLAS_DOCUMENTO_RESPONSABLE[this.responsable.tipoDocumento] || null;
    },
    tiposSinCupoTexto(){
      return TIPOS_SEPULTURA
        .filter(tipo => this.tipoAgotado(tipo.value))
        .map(tipo => tipo.text)
        .join(', ');
    },
    areAllFieldsComplete(){
      if(this.$v.$invalid) return false;
      if(this.tipoSepultura && this.tipoAgotado(this.tipoSepultura) && this.tipoSepultura !== this.tipoSepulturaOriginal) return false;
      if(!this.isEdit){
        if(!this.documentos.certificadoDefuncion || !this.documentos.comprobantePagoTasa) return false;
        if(this.docErrors.certificadoDefuncion || this.docErrors.comprobantePagoTasa) return false;
      }
      return true;
    }
  },
  created(){
    // Al convivir con <script setup> el mixin de plugins/vuelidate.js no corre: sin esto `$v` queda vacío y no se valida nada.
    // Solo en el cliente: en SSR Vuelidate no calcula resultados y el render fallaría (el plugin ya cubre ese caso con un proxy vacío).
    if(import.meta.client) this.v$ = useOptionsVuelidate().v$;
  },
  async mounted(){
    // Quien solo consulta (por ejemplo, quien administra las funerarias) no carga ni edita fallecidos.
    if(!this.$can('cementerio.update')){
      this.showToast('No tenés permiso para cargar o modificar fallecidos.', { variant: 'warning', solid: true });
      this.$router.replace('/cementerio/certificado_defuncion');
      return;
    }
    this.editId = this.$route.query.id || null;
    this.cargarCupos();
    if(this.isEdit){
      await this.cargarFallecido();
    }else{
      await this.verificarDatosFuneraria();
    }
    this.$tutorial?.ofrecer('cementerio-fallecido');
  },
  methods:{
    blobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          resolve(reader.result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
      });
    },
    onCambioPais(){
      this.$v.responsable.pais.$touch();
      // La provincia solo aplica a Argentina; el formato del código postal depende del país.
      if(!this.esArgentina) this.responsable.provincia = '';
      if(this.responsable.codigoPostal) this.$v.responsable.codigoPostal.$touch();
    },
    async cargarFallecido(){
      this.loadingRecord = true;
      this.loadError = '';
      try{
        const record = await useCementerioStore().getSingle({ id: this.editId });
        if(!record) throw new Error('No se encontró el fallecido.');
        const responsable = record.responsableObito || {};
        this.responsable = {
          tipoDocumento: responsable.tipoDocumento || '',
          numeroDocumento: responsable.numeroDocumento || '',
          nombre: responsable.nombre || '',
          telefono: responsable.telefono || '',
          mail: responsable.mail || '',
          mail2: responsable.mail || '',
          // Los certificados anteriores a este campo solo admitían domicilios argentinos.
          pais: responsable.pais || PAIS_ARGENTINA,
          provincia: responsable.provincia || '',
          ciudad: responsable.ciudad || '',
          codigoPostal: responsable.codigoPostal || '',
          direccion: responsable.direccion || '',
        };
        this.obito = {
          apellido: (record.obito && record.obito.apellido) || '',
          nombre: (record.obito && record.obito.nombre) || '',
          tipoDocumento: (record.obito && record.obito.tipoDocumento) || '',
          numeroDocumento: (record.obito && record.obito.numeroDocumento) || '',
          fechaDefuncion: record.obito && record.obito.fechaDefuncion ? String(record.obito.fechaDefuncion).substring(0, 10) : '',
        };
        this.tipoSepultura = record.tipoSepultura || '';
        this.tipoSepulturaOriginal = record.tipoSepultura || '';
        this.exentoPagoTasa = record.condicionPago === 'EXENTO';
        this.documentosExistentes = await useCementerioStore().getDocumentos({ id: this.editId }) || {};
      }catch(e){
        this.loadError = getErrorMessage(e, 'No se pudo cargar el fallecido.');
        this.showToast(this.loadError, { variant: 'danger', solid: true });
      }finally{
        this.loadingRecord = false;
      }
    },
    // Los datos de la funeraria se piden antes de cargar fallecidos. Quien administra el cementerio carga
    // en nombre de cualquier funeraria: en ese caso valida el servidor sobre la funeraria elegida.
    async verificarDatosFuneraria(){
      if(this.$can('cementerio.admin')) return;
      try{
        const funeraria = await useCementerioStore().getMiFuneraria();
        if(funeraria && funeraria.activa === false){
          this.showToast('La funeraria está inactiva: no se pueden cargar fallecidos.', { variant: 'warning', solid: true });
          this.$router.replace('/cementerio/certificado_defuncion');
        }else if(funerariaFaltantes(funeraria).length){
          this.showToast('Completá los datos de la funeraria antes de cargar fallecidos.', { variant: 'warning', solid: true });
          this.$router.replace('/cementerio/certificado_defuncion');
        }
      }catch(e){
        // si no se pueden consultar, el servidor igual lo valida al guardar
      }
    },
    async cargarCupos(){
      try{
        this.cupos = await useCementerioStore().getCupos();
      }catch(e){
        console.error('Error al cargar los cupos de cementerio:', e);
      }
    },
    tipoAgotado(value){
      const cupo = this.cupos && this.cupos[value];
      return Boolean(cupo && cupo.agotado);
    },
    onCancel(){
      this.$router.push('/cementerio/certificado_defuncion')
    },
    onOkClosed(){
      this.$router.push('/cementerio/certificado_defuncion')
    },
    // `archivo` llega del evento del input; al enviar se valida el que ya está guardado en `documentos`.
    validarDocumento(campo, archivo = this.documentos[campo]){
      this.docErrors[campo] = mensajeArchivoInvalido(archivo);
    },
    async onSubmitForm(){
      this.$v.$touch();
      if(!this.isEdit){
        this.validarDocumento('certificadoDefuncion');
        this.validarDocumento('comprobantePagoTasa');
      }
      this.intentoEnvio = true;
      if(this.enviando) return;
      if(!this.areAllFieldsComplete){
        // Llevar a la persona hasta el primer campo con error en vez de dejar un botón deshabilitado sin explicación.
        await this.$nextTick();
        const primero = document.querySelector('form .validation-error');
        if(primero) primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      this.enviando = true;
      try{
        const certificado = {
          responsableObito: {
            tipoDocumento: this.responsable.tipoDocumento,
            numeroDocumento: this.responsable.numeroDocumento.trim(),
            nombre: this.responsable.nombre.trim(),
            telefono: this.responsable.telefono,
            mail: this.responsable.mail,
            pais: this.responsable.pais,
            // Fuera de Argentina no hay provincia: no se envía.
            ...(this.esArgentina ? { provincia: this.responsable.provincia } : {}),
            ciudad: this.responsable.ciudad.trim(),
            codigoPostal: this.responsable.codigoPostal.trim(),
            direccion: this.responsable.direccion.trim(),
          },
          obito: {
            apellido: this.obito.apellido,
            nombre: this.obito.nombre,
            tipoDocumento: this.obito.tipoDocumento,
            numeroDocumento: this.obito.numeroDocumento,
            fechaDefuncion: this.obito.fechaDefuncion,
          },
          tipoSepultura: this.tipoSepultura,
          condicionPago: this.exentoPagoTasa ? 'EXENTO' : 'PAGO',
        };

        if(this.isEdit){
          await useCementerioStore().update({ id: this.editId, certificado });
          this.showToast('El fallecido fue actualizado correctamente.', { variant: 'success', solid: true });
          this.$router.push('/cementerio/certificado_defuncion');
          return;
        }

        const documentosParaGuardar = {};
        for (const campo in this.documentos) {
          const file = this.documentos[campo];
          if (file instanceof Blob) {
            const fileBlob = new Blob([file], { type: file.type });
            documentosParaGuardar[campo] = {
              nombreDocumento: campo,
              contenido: {
                data: await this.blobToBase64(fileBlob),
                contentType: file.type,
              }
            };
          }
        }
        certificado.documentos = documentosParaGuardar;

        const funerariaId = this.$route.query.funerariaId;
        if (funerariaId) certificado.funerariaId = funerariaId;

        await useCementerioStore().create({ certificado });
        this.showOk = true;
      }catch(e){
        console.error('Error al enviar el formulario de cementerio:', e);
        this.showToast(getErrorMessage(e, 'No se pudo guardar el fallecido. Intentá nuevamente.'), { variant: 'danger', solid: true });
      }finally{
        this.enviando = false;
      }
    }
  }
}
</script>

<style scoped>
/* Tarjetas del formulario (mismo criterio que el formulario de trámites de comercio): con aire interno y bordes redondeados. */
form .card{
  padding: 20px;
  border-radius: 1rem;
}
/* col-8 solo fija el ancho en pantallas grandes: en el resto la tarjeta ocupa casi todo el ancho disponible. */
@media (max-width: 1200px) {
  .col-8{
    width: 80%;
    max-width: 80%;
  }
}
@media (max-width: 768px) {
  .col-8{
    width: 100%;
    max-width: 100%;
  }
  form .card{
    padding: 14px;
  }
}
.centeredContainer{
  width:  auto;
  margin: auto;
  text-align: center;
}
.validation-error {
  color: var(--bs-danger);
  font-size: 14px;
  margin-top: 5px;
}
.centeredContainer .btn-container .btn {
  min-width: 9rem;
}
.section-card{ box-shadow:0px 2px 5px 0px rgba(0,0,0,0.75); -webkit-box-shadow:0px 2px 5px 0px rgba(0,0,0,0.75); -moz-box-shadow:0px 2px 5px 0px rgba(0,0,0,0.75); }
h3{ font-weight:bold; color:#0c681a !important; margin:1rem 0; }
.modal h3{ color:white !important; font-weight:bold; font-size:1.5rem; }
.modal .modal-subtitle{ color:#0c681a !important; font-size:1.25rem; font-weight:bold; margin-bottom: 15px; }
.modal-content .bg-success{ background-color:#0c681a !important; }
</style>



