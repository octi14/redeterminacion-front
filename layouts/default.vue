<template>
  <div id="app-layout">
    <div id="app-navbar">
      <Navbar />
    </div>
    <div id="app-content" class="mt-5">
      <SinPermisoAviso v-if="sinPermisoDeSeccion" />
      <MantenimientoPuerta>
        <slot />
      </MantenimientoPuerta>
      <ModalSessionTimeout :mostrarModal="showSessionTimeoutModal" />
      <ModalTasasHome v-model:mostrar-modal="mostrarPopupTasas" @close="cerrarPopupTasas" />
    </div>
    <Foot />
  </div>
</template>

<script>
import { forceCloseAllModals } from '~/utils/modalCleanup'
import ProvinciaNetService from '~/service/provinciaNet.js'

const POPUP_TASAS_CLAVE = 'popupTasasHomeCerradoEn'
const POPUP_TASAS_PAUSA_MS = 24 * 60 * 60 * 1000

export default {
  name: 'Default',
  provide() {
    return {
      closeHomePopup: () => {
        this.cerrarPopupTasas()
      },
    }
  },
  data() {
    return {
      sessionExpired: false,
      manualLogout: false,
      mostrarPopupTasas: false,
      pagoTasaUrbanaPublico: false,
    };
  },
  computed: {
    token() {
      return useUserStore().token
    },
    // Pantalla interna a la que se llega por el perfil viejo pero sin ninguno de
    // los permisos que pide: el backend no devuelve datos, asi que se avisa.
    sinPermisoDeSeccion() {
      const permisos = this.$route?.meta?.permissions
      if (!this.token || !Array.isArray(permisos) || !permisos.length) return false
      return !permisos.some((permiso) => this.$can(permiso))
    },
    showSessionTimeoutModal() {
      const path = this.$route?.path || ''
      return this.sessionExpired && path !== '/login'
    },
  },
  watch: {
    token(newToken) {
      if (newToken) {
        const expired = this.checkTokenExpired(newToken)
        this.sessionExpired = expired
        if (!expired) {
          this.manualLogout = false
        }
      } else if (this.$route?.path !== '/login') {
        // Solo mostrar el popup si NO fue un logout manual (nunca en /login)
        this.sessionExpired = !this.manualLogout;
      } else {
        this.sessionExpired = false;
      }
    },
    '$route.path'(newPath) {
      if (!import.meta.client) return
      // Ya en el login el aviso cumplió su función: sin esto reaparece al volver al inicio sin loguearse.
      if (newPath === '/login') this.sessionExpired = false
      if (newPath === '/' && this.debeMostrarPopupTasas()) {
        this.mostrarPopupTasas = true
      } else {
        this.mostrarPopupTasas = false
      }
      forceCloseAllModals()
    },
  },
  mounted() {
    // La sesión ya se hidrata desde la cookie en plugins/session.js.
    // Chequeamos si el token ya está vencido al cargar.
    if (this.token) {
      this.sessionExpired = this.checkTokenExpired(this.token);
    }

    if (import.meta.client) {
      this.loadPagoUrbanaConfig()
    }

    // Escuchar el evento de logout manual
    useNuxtApp().hook('manual-logout', () => {
      this.manualLogout = true;
    });
  },
  methods: {
    async loadPagoUrbanaConfig() {
      try {
        const response = await ProvinciaNetService.getConfiguracion(this.$axios)
        const data = response?.data || response
        this.pagoTasaUrbanaPublico = data?.habilitada === true
      } catch (_) {
        this.pagoTasaUrbanaPublico = false
      }
      if (this.$route?.path === '/' && this.debeMostrarPopupTasas()) {
        this.mostrarPopupTasas = true
      }
    },
    debeMostrarPopupTasas() {
      if (!import.meta.client) return false
      if (!this.pagoTasaUrbanaPublico) return false
      // Una vez visto o cerrado, el aviso no vuelve por 24 horas.
      const cerradoEn = Number(localStorage.getItem(POPUP_TASAS_CLAVE))
      return !cerradoEn || Date.now() - cerradoEn >= POPUP_TASAS_PAUSA_MS
    },
    cerrarPopupTasas() {
      this.mostrarPopupTasas = false
      if (import.meta.client) {
        localStorage.setItem(POPUP_TASAS_CLAVE, String(Date.now()))
      }
    },
    checkTokenExpired(token) {
      if (!token) return true;

      try {
        const payload = JSON.parse(atob(token.split(".")[1])); // Decodificar JWT
        const now = Math.floor(Date.now() / 1000);

        if (payload.exp > now) {
          const timeLeft = (payload.exp - now) / 3600; // Convertir segundos a horas
          console.log(`🔹 El token expira en aproximadamente ${timeLeft.toFixed(2)} horas.`);
        }

        return payload.exp < now; // Comparar con la fecha actual
      } catch (e) {
        console.error("❌ Error al decodificar el token:", e);
        return true; // Si hay un error, asumimos que está vencido
      }
    }
  },
}
</script>
