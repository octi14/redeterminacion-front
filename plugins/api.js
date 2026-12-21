import { createApiClient } from '~/utils/api-client.js'
import { getAuthToken } from '~/utils/auth-token.js'
import { pedidoPermitidoEnMantenimiento } from '~/utils/mantenimiento.js'

/**
 * Cliente HTTP compatible con @nuxtjs/axios.
 * Nuxt 3 reserva $api (solo lectura); exponemos el cliente como $axios.
 */
export default defineNuxtPlugin({
  name: 'api',
  dependsOn: ['pinia'],
  setup(nuxtApp) {
    const api = createApiClient({
      getToken: () => nuxtApp.runWithContext(() => getAuthToken()),
      // Modo mantenimiento: el backend responde 503 con maintenance: true. Se avisa al estado
      // comun para que el layout muestre la pantalla (ver utils/mantenimiento.js).
      onMaintenance: () => nuxtApp.runWithContext(() => {
        useState('mantenimientoActivo', () => false).value = true
      }),
      // Un pedido comun que responde bien indica que el mantenimiento termino.
      onAvailable: (url) => nuxtApp.runWithContext(() => {
        const activo = useState('mantenimientoActivo', () => false)
        if (activo.value && !pedidoPermitidoEnMantenimiento(url)) activo.value = false
      }),
      onUnauthorized: () => nuxtApp.runWithContext(async () => {
        const userStore = useUserStore()
        userStore.clearSession()
        if (useRoute().path !== '/login') {
          await navigateTo('/login')
        }
      }),
    })

    // Nuxt 3 registra $axios como getter al hacer provide; no asignar globalProperties.
    return {
      provide: {
        axios: api,
      },
    }
  },
})
