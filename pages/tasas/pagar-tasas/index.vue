<template>
  <div class="page main-background urbana-page">
    <Banner title="Tasas" />

    <div
      class="col-10 d-none d-md-block pagar-tasas-hero"
      style="margin: auto; margin-top: 2rem"
    >
      <img
        :src="heroDesktop"
        class="pagar-tasas-hero__img"
        alt="Pagá tus tasas desde donde estés"
      >
    </div>
    <div class="pagar-tasas-hero pagar-tasas-hero--mobile d-md-none">
      <img
        :src="heroMobile"
        class="pagar-tasas-hero__img"
        alt="Pagá tus tasas desde donde estés"
      >
    </div>

    <main
      class="container py-5 urbana-main"
      :class="{ 'urbana-main--compact': !(deuda && itemsPagables.length) }"
    >
      <section v-if="puedeAcceder" class="urbana-card">
        <header class="urbana-header">
          <h1>Pago online de tasas</h1>
          <p>
            Consultá el saldo, completá los datos del pagador y continuá con el pago.
          </p>
        </header>

        <b-form
          class="urbana-form"
          :class="{ 'urbana-form--consulta': !(deuda && itemsPagables.length) }"
          novalidate
          @submit.prevent="iniciarPago"
        >
          <div class="form-section">
            <h2>Datos de la cuenta</h2>
            <b-form-group label="Tipo de tasa *" label-for="tipoTasa" class="mb-3">
              <b-form-select
                id="tipoTasa"
                :model-value="tipoTasa"
                :options="tipoTasaOptions"
                required
                @update:model-value="seleccionarTipoTasa"
              />
            </b-form-group>
            <b-form-group :label="identificadorLabel + ' *'" label-for="objetoClave" class="mb-0">
              <div class="clave-row">
                <b-form-input
                  id="objetoClave"
                  v-model="objetoClave"
                  required
                  autocomplete="off"
                  :placeholder="identificadorPlaceholder"
                  @input="normalizarClave"
                />
                <b-button
                  variant="success"
                  :disabled="consultando || !claveValida"
                  @click="consultarDeuda"
                >
                  <b-spinner v-if="consultando" small></b-spinner>
                  <span v-else>Consultar</span>
                </b-button>
              </div>
            </b-form-group>
          </div>

          <div v-if="deuda" class="form-section deuda-section">
            <div class="deuda-header">
              <h2>Saldo a pagar</h2>
              <strong class="deuda-total">{{ formatMoney(saldoSeleccionado) }}</strong>
            </div>
            <div class="deuda-meta">
              <span v-if="deuda.contribuyente?.domicilio">
                <b>Domicilio:</b> {{ deuda.contribuyente.domicilio }}
              </span>
              <span>
                <b>{{ identificadorLabel }}:</b> {{ deuda.objetoClave }}
              </span>
            </div>

            <div v-if="itemsPagables.length" class="deuda-group">
              <p class="deuda-group-title">Seleccioná los períodos que querés abonar</p>
              <div class="deuda-items">
                <label
                  v-for="item in itemsPagables"
                  :key="item.id"
                  class="deuda-item"
                  :class="{ selected: seleccionados.includes(item.id) }"
                >
                  <input
                    v-model="seleccionados"
                    type="checkbox"
                    :value="item.id"
                  >
                  <div class="deuda-item-body">
                    <strong>Período {{ item.periodo }}</strong>
                    <small v-if="vencimientoActivo(item)">
                      {{ etiquetaVencimiento(vencimientoActivo(item).orden) }}:
                      {{ formatDate(vencimientoActivo(item).fecha) }}
                      ·
                      {{ formatMoney(vencimientoActivo(item).importe) }}
                    </small>
                    <small v-if="usaSegundoVencimiento(item)" class="deuda-item-hint">
                      El 1er vencimiento ya pasó; el importe corresponde al 2do.
                    </small>
                  </div>
                  <span class="deuda-item-amount">{{ formatMoney(item.importe) }}</span>
                </label>
              </div>
            </div>

            <div v-else class="deuda-empty">
              <p class="mb-0">
                Por el momento no hay períodos disponibles para abonar online.
              </p>
            </div>

            <div v-if="itemsVencidos.length" class="deuda-group deuda-group--info">
              <p class="deuda-group-title">Períodos fuera de término</p>
              <p class="deuda-group-help">
                <i class="bi bi-exclamation-circle-fill deuda-help-icon" aria-hidden="true"></i>
                <span>
                  <template v-if="itemsVencidos.length === 1">
                    Este período no puede ser abonado por este medio.
                  </template>
                  <template v-else>
                    Estos períodos no pueden ser abonados por este medio.
                  </template>
                  Si tenés dudas, podés comunicarte con
                  <a href="mailto:recaudaciones@gesell.gob.ar">recaudaciones@gesell.gob.ar</a>.
                </span>
              </p>
              <ul class="deuda-vencidos">
                <li
                  v-for="item in itemsVencidos"
                  :key="item.id"
                  class="deuda-vencido-row"
                >
                  <div class="deuda-item-body">
                    <strong>Período {{ item.periodo }}</strong>
                    <small v-if="ultimoVencimiento(item)">
                      Venció el {{ formatDate(ultimoVencimiento(item).fecha) }}
                    </small>
                  </div>
                  <span class="deuda-item-amount">{{ formatMoney(item.importe) }}</span>
                </li>
              </ul>
            </div>

            <div v-if="itemsPagados.length" class="deuda-group deuda-group--pagado">
              <p class="deuda-group-title">Períodos ya abonados online</p>
              <p class="deuda-group-help">
                <i class="bi bi-check-circle-fill deuda-help-icon deuda-help-icon--pagado" aria-hidden="true"></i>
                <span>
                  <template v-if="itemsPagados.length === 1">
                    Este período ya fue abonado por este medio.
                  </template>
                  <template v-else>
                    Estos períodos ya fueron abonados por este medio.
                  </template>
                </span>
              </p>
              <ul class="deuda-vencidos">
                <li
                  v-for="item in itemsPagados"
                  :key="item.id"
                  class="deuda-pagado-row"
                >
                  <div class="deuda-item-body">
                    <strong>Período {{ item.periodo }}</strong>
                    <small v-if="item.pagadoAt">
                      Abonado el {{ formatDate(item.pagadoAt) }}
                    </small>
                  </div>
                  <span class="deuda-item-amount">{{ formatMoney(item.importe) }}</span>
                </li>
              </ul>
            </div>
          </div>

          <b-alert v-else-if="deudaMsg" :model-value="true" :variant="deudaVariant" class="mb-0">
            {{ deudaMsg }}
          </b-alert>

          <div v-if="deuda && itemsPagables.length" ref="pagadorSection" class="form-section pagador-section">
            <h2>Datos del pagador</h2>
            <div class="payer-grid">
              <b-form-group label="Nombre *" label-for="first_name" class="mb-0" :state="estadoPagador('first_name')" :invalid-feedback="payerErrors.first_name">
                <b-form-input
                  id="first_name"
                  v-model="payer.first_name"
                  :state="estadoPagador('first_name')"
                  required
                  autocomplete="given-name"
                />
              </b-form-group>
              <b-form-group label="Apellido *" label-for="last_name" class="mb-0" :state="estadoPagador('last_name')" :invalid-feedback="payerErrors.last_name">
                <b-form-input
                  id="last_name"
                  v-model="payer.last_name"
                  :state="estadoPagador('last_name')"
                  required
                  autocomplete="family-name"
                />
              </b-form-group>
              <b-form-group
                label="Email *"
                label-for="email"
                class="mb-0 payer-field--full"
                :state="estadoPagador('email')"
                :invalid-feedback="payerErrors.email"
              >
                <b-form-input
                  id="email"
                  v-model="payer.email"
                  :state="estadoPagador('email')"
                  type="email"
                  required
                  autocomplete="email"
                />
              </b-form-group>
              <b-form-group label="Tipo de documento *" label-for="document_type" class="mb-0" :state="estadoPagador('document_type')" :invalid-feedback="payerErrors.document_type">
                <b-form-select
                  id="document_type"
                  v-model="payer.document_type"
                  :options="documentTypeOptions"
                  required
                />
              </b-form-group>
              <b-form-group label="Número de documento *" label-for="document_number" class="mb-0" :state="estadoPagador('document_number')" :invalid-feedback="payerErrors.document_number">
                <b-form-input
                  id="document_number"
                  v-model="payer.document_number"
                  :state="estadoPagador('document_number')"
                  :maxlength="payer.document_type === '1' ? 8 : 20"
                  required
                  inputmode="numeric"
                  autocomplete="off"
                />
              </b-form-group>
              <b-form-group label="Género (como en DNI) *" label-for="gender" class="mb-0" :state="estadoPagador('gender')" :invalid-feedback="payerErrors.gender">
                <b-form-select
                  id="gender"
                  v-model="payer.gender"
                  :options="genderOptions"
                  required
                />
              </b-form-group>
            </div>
          </div>

          <b-alert v-if="errorMsg" :model-value="true" variant="danger" class="mb-0">
            <i class="bi bi-exclamation-octagon text-danger mr-1"></i>{{ errorMsg }}
          </b-alert>

          <div v-if="deuda && itemsPagables.length" class="pay-footer">
            <p class="pay-hint mb-0">
              Te vamos a redirigir al sitio seguro de pago en una nueva pestaña.
            </p>
            <b-button
              type="submit"
              variant="success"
              class="urbana-go-pay-btn"
              :disabled="pagando || !puedePagar"
            >
              Ir a pagar
            </b-button>
          </div>
        </b-form>
      </section>

      <section v-else-if="accesoResuelto" class="urbana-card urbana-card--simple">
        <h1>Acceso restringido</h1>
        <p class="mb-0">
          El pago de tasas no está disponible en este momento.
        </p>
      </section>

      <div class="page-btn-volver-wrap">
        <NuxtLink to="/tasas">
          <b-button variant="primary" size="sm" class="page-btn-volver">Volver</b-button>
        </NuxtLink>
      </div>
    </main>

    <b-modal
      v-model="showRedirectModal"
      modal-class="pn-redirect-modal"
      header-bg-variant="success"
      header-class="border-0"
      body-class="pn-redirect-body"
      size="lg"
      centered
      hide-footer
      :no-close-on-backdrop="pagando"
      :no-close-on-esc="pagando"
    >
      <template #header>
        <div class="pn-redirect-header">
          <span class="pn-redirect-header-spacer"></span>
          <i class="bi bi-info-circle-fill pn-redirect-header-info" aria-hidden="true"></i>
          <button
            type="button"
            class="btn-close btn-close-white"
            :disabled="pagando"
            aria-label="Cerrar"
            @click="showRedirectModal = false"
          ></button>
        </div>
      </template>
      <div class="pn-redirect-content">
        <h2 class="pn-redirect-title">Redirección a Sitio de Pago Seguro</h2>
        <p>
          Estás a punto de ser redirigida/o a nuestro sitio de pago bancario seguro.
        </p>
        <p class="pn-redirect-lead">Por favor, tené en cuenta lo siguiente:</p>
        <ul class="pn-redirect-list">
          <li>
            <i class="bi bi-exclamation-circle-fill" aria-hidden="true"></i>
            <span>Es posible que tu navegador o dispositivo intente bloquear la ventana emergente.</span>
          </li>
          <li>
            <i class="bi bi-lock-fill" aria-hidden="true"></i>
            <span>
              Para continuar el trámite, no aceptes el bloqueo y permití que se abra una nueva ventana para realizar el pago.
            </span>
          </li>
          <li>
            <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
            <span>
              Si ves un mensaje de bloqueo o aún no se abre la ventana nueva, verificá tu navegador y habilitá las ventanas emergentes para este sitio.
            </span>
          </li>
        </ul>
        <p class="pn-redirect-cta">
          Hacé clic en el botón para acceder al sitio de pago.
        </p>
        <button
          type="button"
          class="pn-redirect-pn-btn"
          :disabled="pagando"
          :aria-busy="pagando ? 'true' : 'false'"
          @click="confirmarYPagar"
        >
          <span v-if="pagando" class="urbana-pay-loading">
            <b-spinner small variant="success"></b-spinner>
            Generando link...
          </span>
          <img
            v-else
            :src="btnHorizontalVerde"
            alt="Pagar con Cuenta DNI, homebanking, tarjeta o QR"
            class="urbana-pay-img"
          >
        </button>
      </div>
    </b-modal>

    <b-modal
      v-model="showConsultaModal"
      modal-class="consulta-error-modal"
      centered
      :header-bg-variant="consultaModal.variant === 'danger' ? 'danger' : 'success'"
      @click-outside="showConsultaModal = false"
    >
      <template #header>
        <div class="consulta-error-header">
          <i
            class="bi text-light"
            :class="consultaModal.variant === 'danger' ? 'bi-exclamation-circle' : 'bi-info-circle'"
            aria-hidden="true"
          ></i>
        </div>
      </template>
      <div
        class="consulta-error-body"
        :class="{ 'consulta-error-body--ok': consultaModal.variant !== 'danger' }"
      >
        <p
          class="consulta-error-title"
          :class="consultaModal.variant === 'danger' ? 'text-danger' : ''"
        >{{ consultaModal.title }}</p>
        <p>{{ consultaModal.message }}</p>
        <p class="consulta-error-help">
          Si tenés dudas o necesitás verificar la información, comunicate con el Dto. Recaudaciones:
          <a href="mailto:recaudaciones@gesell.gob.ar">recaudaciones@gesell.gob.ar</a>
        </p>
      </div>
      <template #footer>
        <b-button
          class="btn-cancel"
          :variant="consultaModal.variant === 'danger' ? 'danger' : 'success'"
          @click="showConsultaModal = false"
        >
          Aceptar
        </b-button>
      </template>
    </b-modal>
  </div>
</template>

<script>
import ProvinciaNetService from '~/service/provinciaNet.js'
import btnHorizontalVerde from '~/assets/provincianet/boton-cuenta-dni-horizontal-verde.svg'
import heroDesktop from '~/assets/03. paga tus tasas desde donde estes.png?url'
import heroMobile from '~/assets/2. Pagá online Mobile.png?url'

const STORAGE_KEY = 'provinciaNetUUID'

export default {
  setup() {
    const { showToast } = useProjectToast()
    return { showToast }
  },
  data() {
    return {
      heroDesktop,
      heroMobile,
      btnHorizontalVerde,
      pagando: false,
      pollEstadoTimer: null,
      consultando: false,
      errorMsg: '',
      deudaMsg: '',
      deudaVariant: 'info',
      showRedirectModal: false,
      showConsultaModal: false,
      consultaModal: {
        title: '',
        message: '',
        variant: 'info',
      },
      accesoResuelto: false,
      pagoUrbanaPublico: false,
      tipoTasa: 'URBANA',
      objetoClave: '',
      deuda: null,
      seleccionados: [],
      payer: {
        first_name: '',
        last_name: '',
        email: '',
        document_number: '',
        gender: '1',
        document_type: '1',
        locked_payer: false,
      },
      payerErrors: {},
      tipoTasaOptions: [
        { value: 'URBANA', text: 'Tasa urbana' },
        { value: 'AUTOMOTORES', text: 'Tasa automotor' },
      ],
      documentTypeOptions: [
        { value: '1', text: 'DNI' },
        { value: '2', text: 'Pasaporte' },
        { value: '3', text: 'CUIT / CUIL' },
      ],
      genderOptions: [
        { value: '1', text: 'Masculino' },
        { value: '2', text: 'Femenino' },
        { value: '3', text: 'X' },
      ],
    }
  },
  computed: {
    usuarioInterno() {
      return this.$can('boletas.manage')
    },
    puedeAcceder() {
      return this.usuarioInterno || this.pagoUrbanaPublico
    },
    identificadorLabel() {
      return this.tipoTasa === 'AUTOMOTORES' ? 'Dominio' : 'Partida'
    },
    identificadorPlaceholder() {
      return this.tipoTasa === 'AUTOMOTORES' ? 'Dominio del vehículo' : 'Número de partida'
    },
    claveValida() {
      if (this.tipoTasa === 'AUTOMOTORES') {
        return /^[A-Z0-9]{5,9}$/.test(this.objetoClave)
      }
      return /^[A-Z0-9]{3,16}$/.test(this.objetoClave)
    },
    itemsPagables() {
      return (this.deuda?.items || []).filter(
        (item) => !item.pagado && !this.esPeriodoVencido(item)
      )
    },
    itemsVencidos() {
      return (this.deuda?.items || []).filter(
        (item) => !item.pagado && this.esPeriodoVencido(item)
      )
    },
    itemsPagados() {
      return (this.deuda?.items || []).filter((item) => item.pagado)
    },
    soloPeriodosVencidos() {
      return Boolean(this.deuda?.items?.length) && this.itemsPagables.length === 0
    },
    saldoSeleccionado() {
      if (!this.deuda?.items?.length) return 0
      return this.deuda.items
        .filter(
          (item) =>
            this.seleccionados.includes(item.id) && !this.esPeriodoVencido(item)
        )
        .reduce((acc, item) => acc + Number(item.importe || 0), 0)
        .toFixed(2)
    },
    puedePagar() {
      if (!this.claveValida) return false
      return this.seleccionados.some((id) =>
        this.itemsPagables.some((item) => item.id === id)
      )
    },
  },
  watch: {
    // Al corregir un dato se limpian los avisos; se vuelven a calcular al continuar.
    payer: {
      deep: true,
      handler() {
        if (Object.keys(this.payerErrors).length) this.payerErrors = {}
      },
    },
  },
  mounted() {
    this.loadAccess()
  },
  beforeDestroy() {
    this.detenerPollEstado()
  },
  methods: {
    detenerPollEstado() {
      if (this.pollEstadoTimer) {
        clearInterval(this.pollEstadoTimer)
        this.pollEstadoTimer = null
      }
    },
    async consultarRutaEstado(uuid) {
      const res = await ProvinciaNetService.getEstado(this.$axios, uuid)
      const data = res?.data || res
      return ProvinciaNetService.rutaSegunStatus(data?.status)
    },
    iniciarPollEstado(uuid) {
      this.detenerPollEstado()
      const tick = async () => {
        try {
          const ruta = await this.consultarRutaEstado(uuid)
          if (!ruta) return
          this.detenerPollEstado()
          ProvinciaNetService.marcarRedirectResultado(ruta)
          this.$router.push(ruta)
        } catch (e) {
          console.error(e)
        }
      }
      tick()
      this.pollEstadoTimer = setInterval(tick, 4000)
    },
    async loadAccess() {
      try {
        const response = await ProvinciaNetService.getConfiguracion(this.$axios)
        const data = response?.data || response
        this.pagoUrbanaPublico = data?.habilitada === true
      } catch (_) {
        this.pagoUrbanaPublico = false
      } finally {
        this.accesoResuelto = true
        await this.aplicarQueryInicial()
      }
    },
    async aplicarQueryInicial() {
      if (!this.puedeAcceder) return
      const tipo = String(this.$route.query.tipoTasa || '').toUpperCase()
      const clave = String(this.$route.query.objetoClave || '').trim()
      if (tipo === 'AUTOMOTORES' || tipo === 'URBANA') {
        this.tipoTasa = tipo
      }
      if (!clave) return
      this.objetoClave = clave
      this.normalizarClave()
      if (this.claveValida) {
        await this.consultarDeuda()
      }
    },
    seleccionarTipoTasa(value) {
      if (this.tipoTasa === value) return
      this.tipoTasa = value
      this.onTipoTasaChange()
    },
    onTipoTasaChange() {
      this.objetoClave = ''
      this.deuda = null
      this.seleccionados = []
      this.deudaMsg = ''
      this.errorMsg = ''
    },
    normalizarClave() {
      if (this.tipoTasa === 'AUTOMOTORES') {
        this.objetoClave = String(this.objetoClave || '')
          .replace(/[\s-]/g, '')
          .toUpperCase()
      } else {
        this.objetoClave = String(this.objetoClave || '')
          .replace(/\s/g, '')
          .toUpperCase()
      }
    },
    claveParaConsulta() {
      const clave = String(this.objetoClave || '')
      if (this.tipoTasa === 'AUTOMOTORES') return clave
      if (!clave || clave.length >= 8) return clave
      return clave.padStart(8, '0')
    },
    formatMoney(value) {
      const n = Number(value || 0)
      return n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })
    },
    formatDate(value) {
      if (!value) return '-'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '-'
      return date.toLocaleDateString('es-AR')
    },
    finDelDia(value) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return NaN
      date.setHours(23, 59, 59, 999)
      return date.getTime()
    },
    esVencimientoPasado(vto) {
      if (!vto) return false
      if (typeof vto.vencido === 'boolean') return vto.vencido
      if (typeof vto.vigente === 'boolean') return !vto.vigente
      const fin = this.finDelDia(vto.fecha)
      return Number.isNaN(fin) || fin < Date.now()
    },
    vencimientosOrdenados(item) {
      return [...(item?.vencimientos || [])].sort(
        (a, b) => Number(a.orden || 0) - Number(b.orden || 0)
      )
    },
    etiquetaVencimiento(orden) {
      return Number(orden) === 2 ? '2do vto' : '1er vto'
    },
    vencimientoActivo(item) {
      if (item?.vencimientoActivo) return item.vencimientoActivo
      const vtos = this.vencimientosOrdenados(item)
      return vtos.find((vto) => !this.esVencimientoPasado(vto)) || null
    },
    ultimoVencimiento(item) {
      const vtos = this.vencimientosOrdenados(item)
      return vtos[vtos.length - 1] || null
    },
    usaSegundoVencimiento(item) {
      if (this.esPeriodoVencido(item)) return false
      const activo = this.vencimientoActivo(item)
      if (activo) return Number(activo.orden) === 2
      const vtos = this.vencimientosOrdenados(item)
      const primero = vtos.find((vto) => Number(vto.orden) === 1) || vtos[0]
      const segundo = vtos.find((vto) => Number(vto.orden) === 2)
      return Boolean(
        primero &&
          this.esVencimientoPasado(primero) &&
          segundo &&
          !this.esVencimientoPasado(segundo)
      )
    },
    esPeriodoVencido(item) {
      if (!item || item.pagado) return false
      if (typeof item.vencido === 'boolean') return item.vencido
      if (typeof item.pagable === 'boolean') return !item.pagable
      const vtos = this.vencimientosOrdenados(item)
      if (!vtos.length) return false
      return vtos.every((vto) => this.esVencimientoPasado(vto))
    },
    async consultarDeuda() {
      this.errorMsg = ''
      this.deudaMsg = ''
      this.deuda = null
      this.seleccionados = []
      this.showConsultaModal = false

      if (!this.claveValida) return

      this.consultando = true
      try {
        const userId = useUserStore().username || 'Usuario Anónimo'
        const tipoLabel = this.tipoTasa === 'URBANA' ? 'partida' : 'dominio'
        await this.$logUserActivity(
          userId,
          'Consulta de deuda',
          `Consulta de ${tipoLabel} ${this.claveParaConsulta()} (${this.tipoTasa})`
        )
        const response = await ProvinciaNetService.getDeuda(this.$axios, {
          tipoTasa: this.tipoTasa,
          objetoClave: this.claveParaConsulta(),
        })
        const data = response?.data || response
        this.deuda = data
        this.seleccionados = (data.items || [])
          .filter((item) => !item.pagado && !this.esPeriodoVencido(item))
          .map((item) => item.id)
        this.deudaMsg = ''

        if (!(data.items || []).length) {
          this.abrirConsultaModal({
            code: 'SIN_DEUDA',
            message: 'La cuenta existe, pero no tiene deuda para abonar online.',
          })
          return
        }

        if (this.itemsPagables.length) {
          this.$nextTick(() => {
            this.$refs.pagadorSection?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          })
        }
      } catch (e) {
        const payload = e?.response?.data || e?.data || {}
        const message = this.mensajeDeError(e, 'No se pudo consultar la deuda. Volvé a intentarlo en unos minutos.')
        const code = payload.code || ''
        if (code === 'CUENTA_NO_ENCONTRADA' || code === 'SIN_DEUDA' || e?.status === 404 || e?.response?.status === 404) {
          this.abrirConsultaModal({ code, message })
          this.deudaMsg = ''
        } else {
          this.deudaMsg = message
          this.deudaVariant = 'danger'
        }
      } finally {
        this.consultando = false
      }
    },
    abrirConsultaModal({ code, message }) {
      const esUrbana = this.tipoTasa === 'URBANA'
      const cuentaLabel = esUrbana ? 'partida' : 'dominio'
      if (code === 'SIN_DEUDA') {
        this.consultaModal = {
          title: 'Sin deuda para abonar',
          message:
            message ||
            `La ${cuentaLabel} existe, pero no tiene deuda activa para abonar online.`,
          variant: 'info',
        }
      } else {
        this.consultaModal = {
          title: esUrbana
            ? 'No hemos podido encontrar tu partida'
            : 'No hemos podido encontrar tu dominio',
          message: esUrbana
            ? 'La partida ingresada no se encuentra disponible en el sistema'
            : 'El dominio ingresado no se encuentra disponible en el sistema',
          variant: 'danger',
        }
      }
      this.showConsultaModal = true
    },
    mostrarCargandoCheckout(win) {
      if (!win || win.closed) return
      try {
        win.document.open()
        win.document.write(`<!DOCTYPE html>
<html lang="es"><head>
<meta charset="utf-8">
<title>Preparando el pago</title>
<style>
  html,body{height:100%;margin:0;font-family:system-ui,sans-serif;background:#f4f6f8;color:#1a2a3a}
  body{display:flex;align-items:center;justify-content:center}
  .box{text-align:center;padding:2rem}
  .spin{width:40px;height:40px;margin:0 auto 1rem;border:3px solid #d0d7de;border-top-color:#0d6efd;border-radius:50%;animation:r .8s linear infinite}
  @keyframes r{to{transform:rotate(360deg)}}
  p{margin:0;font-size:1.05rem}
</style>
</head><body>
<div class="box"><div class="spin"></div><p>Preparando el sitio de pago…</p></div>
</body></html>`)
        win.document.close()
      } catch (_) {
        /* la pestaña sigue en blanco hasta la URL de PN */
      }
    },
    mensajeDeError(e, porDefecto) {
      const delServidor = e?.response?.data?.message || e?.data?.message
      if (delServidor) return delServidor
      // Sin respuesta del servidor el mensaje del cliente HTTP trae el método y la URL interna: no mostrarlo.
      const propio = e?.message || ''
      const esTecnico = /^\[(GET|POST|PUT|PATCH|DELETE)\]|Failed to fetch|Network Error|<no response>/i.test(propio)
      return propio && !esTecnico ? propio : porDefecto
    },
    estadoPagador(campo) {
      return this.payerErrors[campo] ? false : null
    },
    // Mismas reglas que valida el backend al crear la orden de pago.
    validarPagador() {
      const errores = {}
      const texto = (value) => String(value ?? '').trim()
      const nombreValido = /^[\p{L}][\p{L}\s.'-]*$/u
      for (const [campo, etiqueta] of [['first_name', 'El nombre'], ['last_name', 'El apellido']]) {
        const valor = texto(this.payer[campo])
        if (!valor) errores[campo] = `${etiqueta} es obligatorio.`
        else if (valor.length < 2 || valor.length > 60) errores[campo] = `${etiqueta} debe tener entre 2 y 60 caracteres.`
        else if (!nombreValido.test(valor)) errores[campo] = `${etiqueta} solo puede tener letras, espacios, puntos, apóstrofos y guiones.`
      }
      const email = texto(this.payer.email)
      if (!email) errores.email = 'El email es obligatorio.'
      else if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errores.email = 'Ingresá un email válido.'
      const tipo = texto(this.payer.document_type)
      const numero = texto(this.payer.document_number)
      if (!numero) errores.document_number = 'El número de documento es obligatorio.'
      else if (tipo === '1' && !/^\d{7,8}$/.test(numero)) errores.document_number = 'El DNI debe tener 7 u 8 números, sin puntos.'
      else if (tipo === '2' && !/^[A-Za-z0-9]{5,20}$/.test(numero)) errores.document_number = 'El pasaporte debe tener entre 5 y 20 letras o números.'
      else if (tipo === '3' && !this.cuitValido(numero)) errores.document_number = 'El CUIT / CUIL debe tener 11 números, sin guiones, y ser válido.'
      this.payerErrors = errores
      return Object.keys(errores).length === 0
    },
    cuitValido(value) {
      if (!/^\d{11}$/.test(value)) return false
      const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]
      const suma = pesos.reduce((acc, peso, i) => acc + peso * Number(value[i]), 0)
      const resto = 11 - (suma % 11)
      const digito = resto === 11 ? 0 : resto === 10 ? 9 : resto
      return digito === Number(value[10])
    },
    iniciarPago() {
      this.errorMsg = ''
      if (!this.puedePagar) {
        if (this.soloPeriodosVencidos) {
          this.errorMsg =
            'Los períodos consultados están vencidos y no se pueden abonar online. Acercate a Recaudaciones para regularizarlos.'
        } else {
          this.errorMsg = 'Consultá la deuda y seleccioná al menos un período vigente.'
        }
        return
      }
      if (!this.validarPagador()) {
        this.errorMsg = 'Revisá los datos del pagador marcados en rojo.'
        return
      }
      this.showRedirectModal = true
    },
    async confirmarYPagar() {
      this.errorMsg = ''
      this.pagando = true

      let checkoutWindow = null
      if (import.meta.client) {
        checkoutWindow = window.open('about:blank', '_blank')
        this.mostrarCargandoCheckout(checkoutWindow)
      }

      try {
        const body = {
          payer: this.payer,
          objetoClave: this.objetoClave,
          tipoTasa: this.tipoTasa,
          itemIds: this.seleccionados.filter((id) =>
            this.itemsPagables.some((item) => item.id === id)
          ),
        }

        const res = await ProvinciaNetService.createPreorder(this.$axios, body)
        const data = res?.data || res
        const url = data?.url
        const uuid = data?.preorder_uuid
        if (!url || !uuid) {
          throw new Error('La respuesta no incluye url o preorder_uuid')
        }
        if (import.meta.client) {
          localStorage.setItem(STORAGE_KEY, uuid)
        }

        if (checkoutWindow && !checkoutWindow.closed) {
          checkoutWindow.location.href = url
          this.iniciarPollEstado(uuid)
          this.showToast('Se abrió el sitio de pago en una nueva pestaña', {
            variant: 'success',
          })
        } else {
          this.errorMsg =
            'El navegador bloqueó la nueva pestaña. Permití ventanas emergentes e intentá de nuevo.'
          this.showToast(this.errorMsg, { variant: 'warning' })
        }
        this.showRedirectModal = false
      } catch (e) {
        console.error(e)
        if (checkoutWindow && !checkoutWindow.closed) {
          checkoutWindow.close()
        }
        const erroresServidor = e?.response?.data?.errores || e?.response?.data?.data?.errores || []
        if (erroresServidor.length) {
          this.payerErrors = erroresServidor.reduce((acc, item) => ({ ...acc, [item.campo]: item.mensaje }), {})
        }
        this.errorMsg = this.mensajeDeError(e, 'No se pudo generar el link de pago. Volvé a intentarlo en unos minutos.')
        this.showToast(this.errorMsg, { variant: 'danger' })
        this.showRedirectModal = false
      } finally {
        this.pagando = false
      }
    },
  },
}
</script>

<style scoped>
.pagar-tasas-hero {
  line-height: 0;
}
.pagar-tasas-hero__img {
  display: block;
  width: 100%;
  height: auto;
}
.pagar-tasas-hero--mobile {
  width: 100%;
  margin: 0 auto 0.5rem;
  padding-left: 15px;
  padding-right: 15px;
}

.urbana-main--compact {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}
.urbana-form--consulta {
  padding-bottom: 1.15rem;
}

.urbana-card {
  max-width: 820px;
  margin: 0 auto;
  border-radius: 1rem;
  background: #fff;
  box-shadow: 0px 2px 5px 0px var(--shadow-card);
  overflow: hidden;
}
.urbana-card--simple {
  padding: 1.75rem 2rem;
}
.urbana-card--simple h1 {
  margin: 0 0 0.75rem;
  color: #0c681a;
  font-size: 1.75rem;
  font-weight: bold;
}
.urbana-card--simple p {
  color: #666;
  font-weight: 600;
}

.urbana-header {
  padding: 1.75rem 2rem 1.35rem;
  border-bottom: 1px solid #dee2e6;
  background: var(--green-fill);
}
.urbana-header h1 {
  margin: 0 0 0.55rem;
  color: #0c681a;
  font-size: 2rem;
  font-weight: bold;
  line-height: 1.2;
}
.urbana-header p {
  margin: 0;
  color: #666;
  font-weight: 600;
  line-height: 1.5;
}

.urbana-form {
  padding: 1.5rem 2rem 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.form-section h2 {
  margin: 0 0 1rem;
  color: #0c681a;
  font-size: 1.15rem;
  font-weight: bold;
}
.clave-row {
  display: flex;
  gap: 0.6rem;
}
.clave-row .form-control,
.clave-row input {
  flex: 1;
}

.deuda-section {
  padding: 1rem 1.1rem;
  border: 1px solid #dee2e6;
  border-radius: 0.85rem;
  background: var(--green-fill);
}
.deuda-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}
.deuda-header h2 {
  margin: 0;
}
.deuda-total {
  color: #0c681a;
  font-size: 1.25rem;
}
.deuda-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 1rem;
  margin-bottom: 1rem;
  color: #666666;
  font-size: 0.92rem;
}
.deuda-group + .deuda-group {
  margin-top: 1.1rem;
  padding-top: 1rem;
  border-top: 1px solid #dee2e6;
}
.deuda-group-title {
  margin: 0 0 0.55rem;
  color: #0c681a;
  font-size: 0.95rem;
  font-weight: 700;
}
.deuda-group-help {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0 0 0.7rem;
  color: #666666;
  font-size: 0.9rem;
  font-weight: 400;
  line-height: 1.45;
}
.deuda-help-icon {
  flex-shrink: 0;
  margin-top: 0.15rem;
  color: #E27910;
  font-size: 1rem;
}
.deuda-group-help a {
  color: #0c681a;
  font-weight: 400;
  text-decoration: underline;
}
.deuda-group--info .deuda-group-title {
  color: #E27910;
}
.deuda-group--pagado .deuda-group-title {
  color: #0c681a;
}
.deuda-help-icon--pagado {
  color: #0c681a;
}
.deuda-empty {
  padding: 0.85rem 0.95rem;
  border-radius: 0.65rem;
  background: #fff;
  border: 1px dashed #dee2e6;
  color: #666666;
  font-weight: 600;
}
.deuda-items {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.deuda-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.7rem 0.85rem;
  border: 1px solid #dee2e6;
  border-radius: 0.65rem;
  background: #fff;
  cursor: pointer;
  margin: 0;
}
.deuda-item.selected {
  border-color: #0c681a;
  box-shadow: inset 0 0 0 1px #0c681a;
}
.deuda-item-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.deuda-item-body strong {
  color: #0c681a;
}
.deuda-item-body small {
  color: #666666;
}
.deuda-item-hint {
  color: #666666 !important;
  font-weight: 600;
}
.deuda-item-amount {
  font-weight: 700;
  color: #0c681a;
}
.deuda-vencidos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.deuda-vencido-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.65rem 0.85rem;
  border-radius: 0.65rem;
  background: var(--gray-bs-200);
  border: 1px solid #dee2e6;
}
.deuda-vencido-row .deuda-item-body strong,
.deuda-vencido-row .deuda-item-body small,
.deuda-vencido-row .deuda-item-amount {
  color: #6c757d;
}
.deuda-vencido-row .deuda-item-amount {
  font-weight: 600;
}
.deuda-pagado-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.65rem 0.85rem;
  border-radius: 0.65rem;
  background: var(--green-fill);
  border: 1px solid #dee2e6;
}
.deuda-pagado-row .deuda-item-body strong {
  color: #0c681a;
}
.deuda-pagado-row .deuda-item-body small,
.deuda-pagado-row .deuda-item-amount {
  color: #0c681a;
}
.deuda-pagado-row .deuda-item-amount {
  font-weight: 600;
}

.payer-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem 1.15rem;
}
.payer-field--full {
  grid-column: 1 / -1;
}
.pagador-section {
  scroll-margin-top: 1rem;
}

.pay-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  padding-top: 0.35rem;
  border-top: 1px solid #dee2e6;
}
.pay-hint {
  color: #666;
  font-size: 0.9rem;
  font-weight: 600;
  max-width: 22rem;
  line-height: 1.4;
}
.urbana-go-pay-btn {
  flex-shrink: 0;
  min-width: 10.5rem;
  padding: 0.55rem 1.35rem;
  font-weight: 600;
}
.urbana-pay-img {
  display: block;
  width: 260px;
  max-width: 100%;
  height: auto;
}
.urbana-pay-loading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #0c681a;
  font-weight: 600;
  font-size: 0.95rem;
  min-height: 48px;
  line-height: 1.2;
}

.pn-redirect-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
}
.pn-redirect-header-info {
  font-size: 1.35rem;
  color: #fff;
  line-height: 1;
}
.pn-redirect-header .btn-close {
  justify-self: end;
}
.pn-redirect-content {
  text-align: center;
  color: #212529;
  font-size: 0.95rem;
  line-height: 1.5;
}
.pn-redirect-content p {
  margin-bottom: 1rem;
}
.pn-redirect-title {
  margin: 0 0 1.15rem;
  color: #0c681a;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.35;
}
.pn-redirect-lead {
  font-weight: 600;
  margin-bottom: 1rem;
}
.pn-redirect-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.35rem;
  text-align: left;
}
.pn-redirect-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.95rem;
  line-height: 1.45;
}
.pn-redirect-list li:last-child {
  margin-bottom: 0;
}
.pn-redirect-list i {
  color: #E27910;
  font-size: 1.05rem;
  line-height: 1.45;
  flex-shrink: 0;
  margin-top: 0.1rem;
}
.pn-redirect-cta {
  font-weight: 700;
  margin: 0 0 1.35rem;
}
.pn-redirect-pn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  line-height: 0;
}
.pn-redirect-pn-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 767px) {
  .urbana-header,
  .urbana-form,
  .urbana-card--simple {
    padding-left: 1.25rem;
    padding-right: 1.25rem;
  }
  .urbana-header h1 {
    font-size: 1.65rem;
  }
  .payer-grid {
    grid-template-columns: 1fr;
  }
  .clave-row {
    flex-direction: column;
  }
  .pay-footer {
    flex-direction: column-reverse;
    align-items: stretch;
  }
  .pay-hint {
    max-width: none;
    text-align: center;
  }
  .urbana-go-pay-btn {
    width: 100%;
  }
  .urbana-pay-img {
    width: 100%;
  }
}
</style>

<style>
.pn-redirect-modal .modal-header {
  padding: 0.9rem 1.15rem;
}
.pn-redirect-modal .modal-body {
  padding: 1.75rem 2rem 2.15rem;
}
@media (max-width: 767px) {
  .pn-redirect-modal .modal-body {
    padding: 1.35rem 1.25rem 1.65rem;
  }
}
.consulta-error-modal .modal-header {
  justify-content: center;
}
.consulta-error-header {
  width: 100%;
  text-align: center;
}
.consulta-error-header i {
  font-size: 1.6rem;
  line-height: 1;
}
.consulta-error-body {
  text-align: center;
}
.consulta-error-body p {
  margin: 0 0 0.75rem;
  color: #353535;
  font-weight: 500;
}
.consulta-error-body .consulta-error-title {
  margin: 0 0 0.85rem;
  color: var(--bs-danger, #dc3545);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
}
.consulta-error-body--ok .consulta-error-title {
  color: #0c681a;
}
.consulta-error-help {
  color: #666 !important;
  font-size: 0.8rem;
  font-weight: 400 !important;
}
.consulta-error-help a {
  display: block;
  margin-top: 0.35rem;
  color: #0c681a;
}
.consulta-error-modal .modal-footer {
  justify-content: center;
}
</style>
