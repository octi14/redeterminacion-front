<template>
  <div class="page main-background automotor-page">
    <Banner title="Descargá tu boleta" />

    <main v-if="puedeVerModulo" class="container py-5">
      <section class="tax-selector">
        <h2>Seleccioná el tipo de tasa</h2>
        <div class="tax-options">
          <button
            v-for="tasa in tasasVisibles"
            :key="tasa.codigo"
            type="button"
            class="tax-option"
            :class="{ active: tasa.codigo === selectedTaxCode }"
            :disabled="buscando || descargando"
            @click="selectTax(tasa)"
          >
            <i :class="`bi bi-${tasa.icono}`"></i>
            <span>
              <strong>{{ tasa.nombre }}</strong>
            </span>
          </button>
        </div>
      </section>

      <section class="search-card">
        <div class="search-copy">
          <span class="eyebrow">Tasas municipales</span>
          <h1>{{ tituloDescarga }}</h1>
          <p>Consultá los períodos disponibles y descargá las boletas de pago.</p>
        </div>
        <form class="domain-form" @submit.prevent="buscar">
          <label for="identificador" class="domain-label-row">
            <i class="bi bi-caret-right-fill" aria-hidden="true"></i>
            <span class="domain-label-text">{{ identificadorLabel }}</span>
            <span class="domain-help-wrap">
              <i
                class="bi bi-question-circle-fill text-info field-help-icon"
                style="font-size: 1.15em"
                role="button"
                tabindex="0"
                :aria-label="ayudaIdentificador"
                :aria-expanded="showDominioAyuda ? 'true' : 'false'"
                aria-controls="identificador-ayuda"
                @click.stop.prevent="showDominioAyuda = !showDominioAyuda"
                @keydown.enter.stop.prevent="showDominioAyuda = !showDominioAyuda"
              ></i>
              <span
                v-show="showDominioAyuda"
                id="identificador-ayuda"
                class="domain-help-tooltip"
                role="tooltip"
              >
                {{ ejemploIdentificador }}
              </span>
            </span>
          </label>
          <div class="domain-input">
            <i :class="iconoIdentificador"></i>
            <input
              id="identificador"
              v-model="identificador"
              :maxlength="maxIdentificador"
              autocomplete="off"
              :placeholder="placeholderIdentificador"
              :disabled="buscando || descargando"
              @input="normalizarIdentificador"
            >
          </div>
          <RecaptchaField ref="captchaBuscar" container-id="captcha-buscar-automotor" />
          <button class="btn btn-search" type="submit" :disabled="!identificadorValido || buscando || descargando">
            <b-spinner v-if="buscando" small class="mr-2"></b-spinner>
            <i v-else class="bi bi-search mr-2"></i>
            {{ buscando ? 'Buscando...' : 'Buscar boletas' }}
          </button>
        </form>
      </section>

      <b-alert v-if="mensajeError && !showDominioNoEncontrado" show variant="danger" class="result-alert">
        <i class="bi bi-exclamation-circle-fill mr-2"></i>{{ mensajeError }}
      </b-alert>

      <section v-if="resultado" class="periods-card">
        <div class="vehicle-heading">
          <div class="vehicle-icon"><i :class="iconoIdentificador"></i></div>
          <div class="vehicle-copy">
            <span>{{ etiquetaCuenta }}</span>
            <h2>{{ identificadorResultado }}</h2>
            <p v-if="descripcionCuenta">{{ descripcionCuenta }}</p>
          </div>
          <button class="btn btn-other-domain" type="button" :disabled="descargando" @click="limpiar">
            <i class="bi bi-search mr-2"></i>
            {{ textoOtraBusqueda }}
          </button>
        </div>

        <div ref="periodosSection" class="periods-body">
          <div class="periods-heading">
            <h3>Seleccioná los períodos a descargar</h3>
            <p>Podés seleccionar hasta {{ maxPeriodosSeleccionados }} períodos a la vez.</p>
          </div>

          <div class="period-toolbar">
            <div class="period-toolbar-sort">
            <b-form-select v-model="ordenCampo" size="sm" :disabled="descargando">
              <option value="periodo">Ordenar por período</option>
              <option value="importe">Ordenar por importe</option>
            </b-form-select>
            <button
              class="btn btn-sort"
              type="button"
              :disabled="descargando"
              :title="ordenDescendente ? 'Orden descendente' : 'Orden ascendente'"
              @click="ordenDescendente = !ordenDescendente"
            >
              <i :class="ordenDescendente ? 'bi bi-sort-down' : 'bi bi-sort-up'"></i>
            </button>
            </div>
            <label class="select-all" :class="{ disabled: descargando }">
              <input
                type="checkbox"
                :checked="todosSeleccionados"
                :disabled="descargando"
                @change="seleccionarTodos($event.target.checked)"
              >
              Seleccionar todos
            </label>
          </div>

          <div class="period-grid">
            <label
              v-for="periodo in periodosPaginados"
              :key="periodo.periodo"
              class="period-card"
              :class="{ selected: seleccionados.includes(periodo.periodo), disabled: descargando }"
            >
              <input
                type="checkbox"
                :checked="seleccionados.includes(periodo.periodo)"
                :disabled="descargando"
                @change="cambiarSeleccion(periodo.periodo, $event.target.checked)"
              >
              <div class="period-main">
                <span>Cuota {{ String(periodo.cuota).padStart(2, '0') }}</span>
                <strong>{{ periodo.periodo }}</strong>
                <small>{{ textoVencimiento(periodo) }}</small>
              </div>
              <div class="period-amount">
                <span>Importe</span>
                <strong>{{ formatMoney(periodo.importeCentavos) }}</strong>
              </div>
            </label>
          </div>

          <div v-if="paginasPeriodos > 1" class="period-pagination">
            <span>Mostrando {{ primeraFilaPeriodo }}-{{ ultimaFilaPeriodo }} de {{ periodosOrdenados.length }}</span>
            <b-pagination
              v-model="paginaPeriodos"
              :total-rows="periodosOrdenados.length"
              :per-page="periodosPorPagina"
              size="sm"
              class="mb-0"
            ></b-pagination>
          </div>
        </div>

        <span v-if="esUrbana" class="tasas-mail-aviso">
          <i class="bi bi-exclamation-circle tasas-mail-aviso-icon" aria-hidden="true"></i>
          <span class="tasas-mail-aviso-text">
            Recordá que por Decreto 1417/26 (Proyecto de Despapelización Municipal), a partir del 1/1/27 no se emitirán más tasas en papel, por lo que deberás adherirte a Tasas por Mail ingresando en
            <a href="https://mail.arvige.gob.ar/boleta" target="_blank" rel="noopener noreferrer">mail.arvige.gob.ar/boleta</a>
            y completando tus datos.
          </span>
        </span>

        <div class="download-bar">
          <div>
            <strong>{{ seleccionados.length }} de {{ maxPeriodosSeleccionados }} períodos seleccionados</strong>
            <span>Las boletas se descargarán en un único archivo pdf y podrá incluir hasta dos talones de pago por página.</span>
          </div>
          <div class="download-actions">
            <button class="btn btn-download" :disabled="!seleccionados.length || descargando" @click="descargar">
              <b-spinner v-if="descargando" small class="mr-2"></b-spinner>
              <i v-else class="bi bi-download mr-2"></i>
              {{ descargando ? 'Generando PDF...' : 'Descargar boleta' }}
            </button>
            <button
              v-if="!esBalneario"
              type="button"
              class="btn btn-pay"
              :disabled="!pagoTasaUrbanaPublico"
              @click="irAPagar"
            >
              Ir a pagar
            </button>
          </div>
        </div>
      </section>

      <div class="page-btn-volver-wrap">
        <NuxtLink to="/tasas">
          <b-button variant="primary" size="sm" class="page-btn-volver" :disabled="buscando || descargando">
            Volver
          </b-button>
        </NuxtLink>
      </div>
    </main>
    <main v-else class="container py-5">
      <section class="search-card unavailable-card">
        <div class="search-copy">
          <span class="eyebrow">Tasas municipales</span>
          <h1>Servicio no disponible</h1>
          <p>La descarga de boletas no se encuentra disponible en este momento.</p>
        </div>
        <div class="page-btn-volver-wrap">
          <NuxtLink to="/tasas">
            <b-button variant="primary" size="sm" class="page-btn-volver">Volver</b-button>
          </NuxtLink>
        </div>
      </section>
    </main>

    <b-modal
      :model-value="operacionActiva"
      centered
      hide-header
      hide-footer
      no-header-close
      no-close-on-backdrop
      no-close-on-esc
      modal-class="automotor-wait-modal"
    >
      <div class="wait-dialog">
        <div class="wait-dialog-bar">
          <button type="button" class="btn-close btn-close-white" aria-label="Cerrar" disabled></button>
        </div>
        <div class="wait-content" role="status" aria-live="polite">
          <b-spinner
            class="wait-spinner"
            variant="success"
            label="Esperando respuesta del servidor"
          ></b-spinner>
          <h3>{{ mensajeEspera }}</h3>
          <p>{{ detalleEspera }}</p>
          <small>No cierres esta ventana mientras completamos la operación</small>
        </div>
      </div>
    </b-modal>

    <b-modal
      v-model="showDominioNoEncontrado"
      modal-class="consulta-error-modal"
      centered
      :header-bg-variant="'danger'"
      @click-outside="showDominioNoEncontrado = false"
    >
      <template #header>
        <div class="consulta-error-header">
          <i class="bi bi-exclamation-circle text-light" aria-hidden="true"></i>
        </div>
      </template>
      <div class="consulta-error-body">
        <p class="consulta-error-title text-danger">{{ tituloNoEncontrado }}</p>
        <p>{{ detalleNoEncontrado }}</p>
        <p class="consulta-error-help">
          Si tenés dudas o necesitás verificar la información, comunicate con el Dto. Recaudaciones:
          <a href="mailto:recaudaciones@gesell.gob.ar">recaudaciones@gesell.gob.ar</a>
        </p>
      </div>
      <template #footer>
        <b-button variant="danger" class="btn-cancel" @click="showDominioNoEncontrado = false">Aceptar</b-button>
      </template>
    </b-modal>
  </div>
</template>

<script setup>
useHead({ title: 'Descargar boletas - Hacienda Villa Gesell' })
</script>

<script>
import ProvinciaNetService from '~/service/provinciaNet.js'

const PERIODOS_POR_PAGINA = 12

export default {
  name: 'DescargarBoletas',
  data() {
    return {
      selectedTaxCode: 'AUTOMOTORES',
      tasasDisponibles: [
        {
          codigo: 'AUTOMOTORES',
          nombre: 'Tasa automotor',
          descripcion: 'Boletas por dominio',
          icono: 'car-front',
        },
        {
          codigo: 'URBANA',
          nombre: 'Tasa urbana',
          descripcion: 'Boletas por partida',
          icono: 'buildings',
        },
        {
          codigo: 'BALNEARIO',
          nombre: 'Canon de balneario',
          descripcion: 'Boleta anual por legajo',
          icono: 'umbrella',
        },
      ],
      identificador: '',
      buscando: false,
      descargando: false,
      mensajeError: '',
      resultado: null,
      seleccionados: [],
      ordenCampo: 'periodo',
      ordenDescendente: false,
      paginaPeriodos: 1,
      periodosPorPagina: PERIODOS_POR_PAGINA,
      maxPeriodosSeleccionados: 20,
      tasaAutomotorPublicaHabilitada: true,
      canonBalnearioPublico: false,
      pagoTasaUrbanaPublico: false,
      showDominioNoEncontrado: false,
      showDominioAyuda: false,
    }
  },
  computed: {
    esUrbana() {
      return this.selectedTaxCode === 'URBANA'
    },
    esBalneario() {
      return this.selectedTaxCode === 'BALNEARIO'
    },
    tituloDescarga() {
      if (this.esBalneario) return 'Descargá tu boleta de canon de balneario'
      if (this.esUrbana) return 'Descargá tus boletas de tasa urbana'
      return 'Descargá tus boletas de tasa automotor'
    },
    identificadorLabel() {
      if (this.esBalneario) return 'Ingresá el número de legajo sin espacios'
      if (this.esUrbana) return 'Ingresá el número de partida sin espacios'
      return 'Ingresá el dominio de tu vehículo sin espacios'
    },
    ejemploIdentificador() {
      if (this.esBalneario) return 'Ejemplo: 99900032 o 9990007X. Sin espacios.'
      if (this.esUrbana) return 'Ejemplo: 12345678. Sin espacios.'
      return 'Ejemplo: ABC123 o AB123CD. Sin espacios ni guiones.'
    },
    ayudaIdentificador() {
      if (this.esBalneario) return 'Ayuda sobre el legajo'
      if (this.esUrbana) return 'Ayuda sobre la partida'
      return 'Ayuda sobre el dominio'
    },
    placeholderIdentificador() {
      if (this.esBalneario) return '99900032'
      if (this.esUrbana) return '12345678'
      return 'AB123CD'
    },
    maxIdentificador() {
      if (this.esBalneario) return 12
      if (this.esUrbana) return 16
      return 9
    },
    iconoIdentificador() {
      if (this.esBalneario) return 'bi bi-umbrella'
      if (this.esUrbana) return 'bi bi-buildings'
      return 'bi bi-car-front-fill'
    },
    etiquetaCuenta() {
      if (this.esBalneario) return 'Legajo'
      if (this.esUrbana) return 'Partida'
      return 'Dominio'
    },
    textoOtraBusqueda() {
      if (this.esBalneario) return 'Buscar otro legajo'
      if (this.esUrbana) return 'Buscar otra partida'
      return 'Buscar otro dominio'
    },
    tituloNoEncontrado() {
      if (this.esBalneario) return 'No hemos podido encontrar tu legajo'
      if (this.esUrbana) return 'No hemos podido encontrar tu partida'
      return 'No hemos podido encontrar tu dominio'
    },
    detalleNoEncontrado() {
      if (this.esBalneario) return 'El legajo ingresado no se encuentra disponible en el sistema'
      if (this.esUrbana) return 'La partida ingresada no se encuentra disponible en el sistema'
      return 'El dominio ingresado no se encuentra disponible en el sistema'
    },
    identificadorValido() {
      if (this.esBalneario) return /^[A-Z0-9]{4,12}$/.test(this.identificador)
      if (this.esUrbana) return /^[A-Z0-9]{3,16}$/.test(this.identificador)
      return /^[A-Z0-9]{5,9}$/.test(this.identificador)
    },
    usuarioInternoBoletas() {
      const role = String(useUserStore().admin || '').trim().toLowerCase()
      return ['admin', 'master', 'true', 'boletas', 'hacienda'].includes(role)
    },
    puedeVerAutomotor() {
      return this.usuarioInternoBoletas || this.tasaAutomotorPublicaHabilitada
    },
    puedeVerBalneario() {
      return this.usuarioInternoBoletas || this.canonBalnearioPublico
    },
    puedeVerModulo() {
      return this.puedeVerAutomotor || this.puedeVerBalneario
    },
    tasasVisibles() {
      return this.tasasDisponibles.filter((tasa) => {
        if (tasa.codigo === 'AUTOMOTORES') return this.puedeVerAutomotor
        if (tasa.codigo === 'BALNEARIO') return this.puedeVerBalneario
        return this.puedeVerAutomotor
      })
    },
    identificadorResultado() {
      if (!this.resultado) return ''
      return this.resultado.partida || this.resultado.dominio || this.resultado.legajo || this.identificador
    },
    descripcionCuenta() {
      if (!this.resultado) return ''
      if (this.esBalneario) return [this.resultado.balneario, this.resultado.contribuyente].filter(Boolean).join(' · ')
      if (this.esUrbana) {
        return (this.resultado.contribuyente || {}).domicilio || ''
      }
      const vehiculo = this.resultado.vehiculo || {}
      return [vehiculo.marca, vehiculo.modelo, vehiculo.anioModelo].filter(Boolean).join(' - ')
    },
    todosSeleccionados() {
      return Boolean(this.resultado && this.seleccionados.length === Math.min(this.resultado.periodos.length, this.maxPeriodosSeleccionados))
    },
    operacionActiva() {
      return this.buscando || this.descargando
    },
    mensajeEspera() {
      return this.descargando ? 'Estamos generando tu archivo PDF' : 'Estamos buscando los períodos disponibles'
    },
    detalleEspera() {
      return this.descargando
        ? `Preparando ${this.seleccionados.length} ${this.seleccionados.length === 1 ? 'boleta' : 'boletas'}`
        : `Consultando boleta para ${this.etiquetaCuenta.toLowerCase()} ${this.identificador}`
    },
    periodosOrdenados() {
      if (!this.resultado) return []
      return [...this.resultado.periodos].sort((a, b) => {
        const comparison = this.ordenCampo === 'importe'
          ? a.importeCentavos - b.importeCentavos
          : ((a.anio * 100) + a.cuota) - ((b.anio * 100) + b.cuota)
        return this.ordenDescendente ? -comparison : comparison
      })
    },
    periodosPaginados() {
      const start = (this.paginaPeriodos - 1) * this.periodosPorPagina
      return this.periodosOrdenados.slice(start, start + this.periodosPorPagina)
    },
    paginasPeriodos() {
      return Math.ceil(this.periodosOrdenados.length / this.periodosPorPagina)
    },
    primeraFilaPeriodo() {
      return this.periodosOrdenados.length ? ((this.paginaPeriodos - 1) * this.periodosPorPagina) + 1 : 0
    },
    ultimaFilaPeriodo() {
      return Math.min(this.paginaPeriodos * this.periodosPorPagina, this.periodosOrdenados.length)
    }
  },
  watch: {
    ordenCampo() {
      this.paginaPeriodos = 1
    },
    ordenDescendente() {
      this.paginaPeriodos = 1
    }
  },
  mounted() {
    const tipo = String(this.$route.query.tipoTasa || '').toUpperCase()
    if (tipo === 'URBANA' || tipo === 'AUTOMOTORES' || tipo === 'BALNEARIO') this.selectedTaxCode = tipo
    Promise.all([this.loadTasaAutomotorConfig(), this.loadBalnearioConfig(), this.loadPagoUrbanaConfig()]).then(() => {
      if (!this.tasasVisibles.some((tasa) => tasa.codigo === this.selectedTaxCode) && this.tasasVisibles[0]) {
        this.selectedTaxCode = this.tasasVisibles[0].codigo
      }
    })
  },
  methods: {
    selectTax(tasa) {
      if (this.selectedTaxCode === tasa.codigo) return
      this.selectedTaxCode = tasa.codigo
      this.limpiar()
      this.showDominioAyuda = false
    },
    async loadPagoUrbanaConfig() {
      try {
        const response = await ProvinciaNetService.getConfiguracion(this.$axios)
        const data = response?.data || response
        this.pagoTasaUrbanaPublico = data?.habilitada === true
      } catch (_) {
        this.pagoTasaUrbanaPublico = false
      }
    },
    irAPagar() {
      if (!this.pagoTasaUrbanaPublico || !this.identificadorResultado) return
      this.$router.push({
        path: '/tasas/pagar-tasas',
        query: { tipoTasa: this.selectedTaxCode, objetoClave: this.identificadorResultado },
      })
    },
    async loadBalnearioConfig() {
      try {
        const response = await this.$axios.get('/tasas/balneario/configuracion')
        this.canonBalnearioPublico = response.data.data.habilitada === true
      } catch (_) {
        this.canonBalnearioPublico = false
      }
    },
    async loadTasaAutomotorConfig() {
      try {
        const response = await this.$axios.get('/tasas/automotores/configuracion')
        this.tasaAutomotorPublicaHabilitada = response.data.data.habilitada !== false
      } catch (_) {
        this.tasaAutomotorPublicaHabilitada = true
      }
    },
    normalizarIdentificador() {
      if (this.esBalneario) {
        this.identificador = String(this.identificador || '').replace(/[\s-]/g, '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
        return
      }
      if (this.esUrbana) {
        this.identificador = String(this.identificador || '').replace(/\s/g, '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
        return
      }
      this.identificador = String(this.identificador || '').replace(/[\s-]/g, '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    },
    tipoConsulta() {
      if (this.esBalneario) return { label: 'legajo', actividad: 'Canon de Balneario', url: `/tasas/balneario/${this.claveConsulta()}`, archivo: `canon-balneario-${this.identificadorResultado || this.claveConsulta()}.pdf` }
      if (this.esUrbana) return { label: 'partida', actividad: 'Tasa Urbana', url: `/tasas/urbana/${this.claveConsulta()}`, archivo: `tasa-urbana-${this.identificadorResultado || this.claveConsulta()}.pdf` }
      return { label: 'dominio', actividad: 'Tasa Automotor', url: `/tasas/automotores/${this.claveConsulta()}`, archivo: `tasa-automotor-${this.identificadorResultado || this.claveConsulta()}.pdf` }
    },
    usuarioActividad() {
      return useUserStore().username || 'Usuario Anónimo'
    },
    claveConsulta() {
      const clave = String(this.identificador || '')
      if (!this.esUrbana || !clave || clave.length >= 8) return clave
      return clave.padStart(8, '0')
    },
    async buscar() {
      if (!this.puedeVerModulo) return
      if (!this.identificadorValido) return
      if (!this.$refs.captchaBuscar?.validate()) return
      this.buscando = true
      this.mensajeError = ''
      this.showDominioNoEncontrado = false
      this.resultado = null
      this.seleccionados = []
      try {
        const tipo = this.tipoConsulta()
        await this.$logUserActivity(
          this.usuarioActividad(),
          `Consulta de ${tipo.actividad}`,
          `Consulta de ${tipo.label} ${this.claveConsulta()}`
        )
        const response = await this.$axios.get(tipo.url, { headers: this.authHeaders() })
        this.resultado = response.data.data
        this.maxPeriodosSeleccionados = this.resultado.maxPeriodosPorDescarga || 20
        this.seleccionados = this.esBalneario && this.resultado.periodos.length === 1
          ? [this.resultado.periodos[0].periodo]
          : []
        this.paginaPeriodos = 1
        this.$nextTick(() => {
          this.$refs.periodosSection?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        })
      } catch (error) {
        if (error.response?.status === 404) {
          this.showDominioNoEncontrado = true
          this.mensajeError = ''
        } else {
          this.mensajeError = error.response?.data?.message || 'No se pudieron consultar las boletas.'
        }
      } finally {
        this.buscando = false
        this.$refs.captchaBuscar?.reset()
      }
    },
    seleccionarTodos(value) {
      this.seleccionados = value
        ? this.periodosOrdenados.slice(0, this.maxPeriodosSeleccionados).map(item => item.periodo)
        : []
      if (value && this.resultado.periodos.length > this.maxPeriodosSeleccionados) this.mostrarLimiteSeleccion()
    },
    cambiarSeleccion(periodo, checked) {
      if (!checked) {
        this.seleccionados = this.seleccionados.filter(item => item !== periodo)
        return
      }
      if (this.seleccionados.length >= this.maxPeriodosSeleccionados) {
        this.mostrarLimiteSeleccion()
        return
      }
      this.seleccionados = [...this.seleccionados, periodo]
    },
    mostrarLimiteSeleccion() {
      this.showToast(
        `Podés descargar hasta ${this.maxPeriodosSeleccionados} períodos por vez. Desmarcá alguno para seleccionar otro.`,
        { title: 'Límite de períodos alcanzado', variant: 'warning', solid: true, autoHideDelay: 7000 }
      )
    },
    limpiar() {
      this.resultado = null
      this.seleccionados = []
      this.mensajeError = ''
      this.showDominioNoEncontrado = false
      this.identificador = ''
      this.paginaPeriodos = 1
    },
    async descargar() {
      if (!this.puedeVerModulo) return
      if (!this.seleccionados.length) return
      if (this.seleccionados.length > this.maxPeriodosSeleccionados) {
        this.mensajeError = `Seleccionaste ${this.seleccionados.length} períodos. El máximo permitido por descarga es ${this.maxPeriodosSeleccionados}.`
        return
      }
      this.descargando = true
      this.mensajeError = ''
      const tipo = this.tipoConsulta()
      try {
        await this.$logUserActivity(
          this.usuarioActividad(),
          `Descarga de ${tipo.actividad}`,
          `Descarga de ${tipo.label} ${this.identificadorResultado} (${this.seleccionados.join(', ')})`
        )
        const response = await this.$axios.post(
          `${tipo.url}/pdf`,
          { periodos: this.seleccionados },
          { responseType: 'blob', headers: this.authHeaders() }
        )
        const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
        const link = document.createElement('a')
        link.href = url
        link.download = tipo.archivo
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        this.showToast('El PDF fue generado y la descarga debería comenzar automáticamente.', {
          title: 'Descarga preparada',
          variant: 'success',
          solid: true
        })
      } catch (error) {
        this.mensajeError = error.response?.data?.message || 'No se pudo generar el PDF. Volvé a intentarlo.'
      } finally {
        this.descargando = false
      }
    },
    textoVencimiento(periodo) {
      if (!this.esBalneario || !periodo.vencimiento) return 'Consultá el vencimiento una vez descargada la boleta'
      const fecha = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(periodo.vencimiento))
      return `Vencimiento ${fecha}`
    },
    formatMoney(centavos) {
      return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format((centavos || 0) / 100)
    },
    authHeaders() {
      const token = useUserStore().token
      return token ? { Authorization: `Bearer ${token}` } : {}
    }
  }
}
</script>

<style scoped>
.tax-selector {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  max-width: 1040px;
  margin: 0 auto 1.5rem;
}
.tax-selector h2 {
  margin: 0;
  color: #0c681a;
  font-size: 1.45rem;
  font-weight: 800;
}
.tax-options {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.75rem;
}
.tax-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 220px;
  padding: 0.85rem 1rem;
  border: 1px solid #d9e4d4;
  border-radius: 14px;
  background: #fff;
  color: #353535;
  text-align: left;
  cursor: pointer;
}
.tax-option i { font-size: 1.35rem; color: #0c681a; }
.tax-option strong { display: block; }
.tax-option small { display: block; color: #6c757d; }
.tax-option.active {
  border-color: #15571f;
  background: var(--green-fill);
  box-shadow: 0px 2px 5px 0px var(--shadow-card);
}
.tax-option:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.automotor-page {
  min-height: 100vh;
}
.search-card,
.periods-card {
  max-width: 1040px;
  margin: 0 auto;
  border-radius: 24px;
  background: var(--color-white);
  box-shadow: 0px 2px 5px 0px var(--shadow-card);
}
.search-card {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 3rem;
  align-items: center;
  padding: 2.75rem 3rem;
  margin: 0 auto 1.5rem;
}
.unavailable-card {
  grid-template-columns: 1fr;
}
.eyebrow {
  color: #666;
  font-size: 0.8rem;
  font-weight: 700;
}
.search-copy h1 {
  margin: 0.45rem 0 0.75rem;
  color: #0c681a;
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.2;
}
.search-copy p,
.periods-heading p,
.vehicle-copy p {
  margin: 0;
  color: #666;
}
.domain-form :deep(.recaptcha-field) {
  margin: 0.65rem 0 0.85rem;
}
.domain-label-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.65rem;
  color: #353535;
  font-weight: 600;
  line-height: 1.35;
}
.domain-label-text {
  flex: 1 1 12rem;
  min-width: 0;
}
.domain-label-row .bi-caret-right-fill {
  color: #E27910;
  font-size: 0.85rem;
}
.domain-help-wrap {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
}
.domain-help-tooltip {
  position: absolute;
  top: calc(100% + 0.35rem);
  right: 0;
  left: auto;
  z-index: 20;
  width: max-content;
  max-width: min(16rem, calc(100vw - 2rem));
  padding: 0.55rem 0.7rem;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  color: #353535;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  white-space: normal;
}
.domain-input {
  display: flex;
  align-items: center;
  border: 1px solid #dee2e6;
  border-radius: 10px;
  background: var(--color-white);
}
.domain-input:focus-within {
  border-color: #0c681a;
  box-shadow: 0 0 0 3px var(--green-fill);
}
.domain-input i {
  padding-left: 0.9rem;
  color: #0c681a;
  font-size: 1.15rem;
}
.domain-input input {
  width: 100%;
  border: 0;
  outline: 0;
  padding: 0.85rem 0.9rem;
  background: transparent;
  color: #353535;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.btn-search,
.btn-other-domain {
  border: 0;
  border-radius: 10px;
  color: var(--color-white);
  font-weight: 700;
}
.btn-search {
  width: 100%;
  margin-top: 0.85rem;
  padding: 0.75rem 1rem;
  background: #19a02d;
}
.btn-other-domain {
  background: #0c681a;
}
.btn-search:hover {
  background: #0c681a;
  color: var(--color-white);
}
.btn-other-domain:hover {
  background: #0c681a;
  color: var(--color-white);
  filter: brightness(0.95);
}
.result-alert {
  max-width: 1040px;
  margin: 1.5rem auto 0;
  border-radius: 12px;
}
.periods-card {
  overflow: hidden;
}
.vehicle-heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 2rem;
  background: var(--green-fill);
}
.vehicle-copy span {
  color: #666;
  font-size: 0.75rem;
}
.vehicle-copy h2 {
  margin: 0;
  color: #0c681a;
  font-weight: 800;
  letter-spacing: 0.06em;
}
.vehicle-copy p {
  font-size: 0.85rem;
  text-transform: uppercase;
}
.vehicle-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: var(--color-white);
  background: #0c681a;
  font-size: 1.4rem;
}
.btn-other-domain {
  margin-left: auto;
  padding: 0.55rem 1rem;
  white-space: nowrap;
}
.periods-body {
  padding: 1.75rem 2rem 1.5rem;
}
.periods-heading h3 {
  margin: 0 0 0.35rem;
  color: #0c681a;
  font-weight: 800;
}
.period-toolbar {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin: 1.25rem 0 1rem;
}
.period-toolbar-sort {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}
.period-toolbar-sort .form-select,
.period-toolbar-sort :deep(.form-select) {
  width: 220px;
  border: 1px solid #6c757d;
  border-radius: 8px;
}
.btn-sort {
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid #0c681a;
  border-radius: 8px;
  color: #0c681a;
  background: var(--color-white);
}
.select-all {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0 0 0 auto;
  padding: 0.45rem 0.85rem;
  border: 1px solid #6c757d;
  border-radius: 8px;
  background: #dee2e6;
  color: #6c757d;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}
.select-all.disabled {
  cursor: wait;
  opacity: 0.7;
}
.select-all input {
  accent-color: #0c681a;
}
.period-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.85rem;
}
.period-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: start;
  gap: 0.85rem;
  margin: 0;
  padding: 1rem 1.1rem;
  border: 1px solid #6c757d;
  border-radius: 12px;
  cursor: pointer;
  font-family: var(--font-montserrat);
}
.period-card:hover,
.period-card.selected {
  border-color: #0c681a;
}
.period-card.selected {
  background: var(--green-fill);
}
.period-card.disabled {
  cursor: wait;
  opacity: 0.7;
}
.period-card input {
  margin-top: 0.2rem;
  accent-color: #0c681a;
}
.period-main,
.period-amount {
  display: flex;
  flex-direction: column;
}
.period-main span,
.period-amount span,
.period-main small {
  color: #666;
  font-size: 0.75rem;
}
.period-main strong {
  color: #0c681a;
  font-size: 1.15rem;
  font-weight: 800;
}
.period-main small {
  margin-top: 0.35rem;
}
.period-amount {
  text-align: right;
}
.period-amount strong {
  color: #0c681a;
  font-weight: 800;
}
.period-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-top: 1.25rem;
  padding-top: 1rem;
  border-top: 1px solid #dee2e6;
  color: #666;
  font-size: 0.78rem;
}
.download-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  padding: 1.35rem 2rem;
  background: #0c681a;
  color: var(--color-white);
}
.tasas-mail-aviso {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin: 0 2rem 1.15rem;
  padding: 1.1rem 1.25rem;
  border-radius: 1rem;
  background: #ffce56;
  color: #353535;
  font-family: var(--font-montserrat);
  font-size: 0.95rem;
  line-height: 1.5;
}
.tasas-mail-aviso-icon {
  flex-shrink: 0;
  color: #353535;
  font-size: 2.35rem;
  line-height: 1;
  background: none;
}
.tasas-mail-aviso-text {
  flex: 1;
  min-width: 0;
  font-weight: 700;
}
.tasas-mail-aviso a {
  display: inline;
  color: #1d4a12;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.15em;
  white-space: nowrap;
}
.download-bar > div:first-child {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.download-bar strong {
  font-size: 1.05rem;
}
.download-bar span {
  color: var(--color-white);
  font-size: 0.82rem;
  opacity: 0.9;
}
.download-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.btn-download,
.btn-pay {
  padding: 0.7rem 1.15rem;
  border: 0;
  border-radius: 8px;
  color: var(--color-white);
  background: #E27910;
  font-weight: 700;
  white-space: nowrap;
}
.btn-download:hover,
.btn-pay:hover {
  color: var(--color-white);
  background: #E27910;
  filter: brightness(0.95);
}
.btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
@media (max-width: 767px) {
  .tax-selector {
    flex-direction: column;
    align-items: stretch;
  }
  .tax-options {
    width: 100%;
    flex-wrap: wrap;
  }
  .tax-option {
    flex: 1 1 100%;
    min-width: 0;
    padding: 0.7rem 0.65rem;
    gap: 0.45rem;
  }
  .tax-option i { font-size: 1.15rem; }
  .tax-option strong { font-size: 0.88rem; }
  .automotor-page {
    overflow-x: hidden;
  }
  .search-card {
    grid-template-columns: 1fr;
    gap: 1.5rem;
    padding: 1.5rem;
  }
  .domain-label-row {
    position: relative;
    font-size: 0.95rem;
  }
  .domain-help-wrap {
    position: static;
  }
  .domain-help-tooltip {
    right: 0;
    left: auto;
    max-width: calc(100% - 0.5rem);
    width: auto;
  }
  .vehicle-heading,
  .periods-body,
  .download-bar {
    padding: 1.25rem;
  }
  .tasas-mail-aviso {
    margin: 0 1.25rem 1rem;
    padding: 1rem 1rem;
    gap: 0.7rem;
  }
  .tasas-mail-aviso a {
    display: inline-block;
    white-space: nowrap;
  }
  .vehicle-heading {
    flex-wrap: wrap;
  }
  .btn-other-domain {
    width: 100%;
    margin-left: 0;
  }
  .period-toolbar,
  .download-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .period-toolbar-sort {
    width: 100%;
  }
  .period-toolbar-sort .form-select,
  .period-toolbar-sort :deep(.form-select) {
    flex: 1;
    width: auto;
    min-width: 0;
  }
  .select-all {
    width: 100%;
    margin-left: 0;
  }
  .period-grid {
    grid-template-columns: 1fr;
  }
  .download-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

<style>
.automotor-wait-modal .modal-content {
  overflow: hidden;
  border: 0;
  border-radius: 16px;
  box-shadow: 0px 2px 5px 0px var(--shadow-card);
}
.automotor-wait-modal .modal-header,
.automotor-wait-modal .modal-content > .btn-close {
  display: none;
}
.automotor-wait-modal .modal-body { padding: 0; }
.wait-dialog-bar {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  min-height: 3.15rem;
  padding: 0.45rem 0.85rem;
  background: #19a02d;
}
.wait-dialog-bar .btn-close { justify-self: end; }
.wait-content {
  padding: 1.75rem 1.6rem 1.7rem;
  text-align: center;
  font-family: var(--font-inter);
}
.wait-spinner {
  width: 2.75rem;
  height: 2.75rem;
  margin: 0.35rem auto 1.15rem;
  color: #19a02d;
}
.wait-content h3 {
  margin: 0 auto 0.85rem;
  max-width: 22rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #dee2e6;
  color: #0c681a;
  font-family: var(--font-montserrat);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.25;
}
.wait-content p {
  margin: 0 0 0.85rem;
  color: #353535;
  font-size: 0.9rem;
  font-weight: 600;
}
.wait-content small {
  display: block;
  max-width: 16rem;
  margin: 0 auto;
  color: #666;
  font-size: 0.8rem;
  line-height: 1.4;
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
