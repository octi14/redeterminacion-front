/**
 * Refresca roles y permisos de la sesion contra el backend (GET /users/me)
 * cada vez que se carga la app con una sesion activa.
 *
 * La cookie guarda los permisos tal como estaban al iniciar sesion y dura 48 h.
 * Sin este refresco, un rol asignado o quitado desde "Roles y permisos" no se
 * ve en el menu hasta que el usuario cierra sesion y vuelve a entrar, y las
 * sesiones viejas migradas desde localStorage (que no traen permisos) quedan
 * sin menu. El backend ya valida cada pedido contra la base; esto solo alinea
 * lo que muestra la pantalla.
 *
 * Corre despues de montar la app para no generar diferencias de hidratacion,
 * y ante cualquier error (sin red, token vencido) deja la sesion como estaba:
 * del vencimiento ya se ocupa el layout y el cliente HTTP.
 */
export default defineNuxtPlugin({
  name: 'session-refresh',
  dependsOn: ['pinia', 'session', 'auth-hydrate-legacy-migration'],
  setup(nuxtApp) {
    const iguales = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

    const refrescar = async () => {
      const userStore = useUserStore()
      const token = userStore.token
      if (!token) return

      try {
        const config = useRuntimeConfig()
        const respuesta = await $fetch('/users/me', {
          baseURL: config.public.apiBase,
          headers: { Authorization: `Bearer ${token}` },
        })
        const actual = respuesta?.data
        // Si mientras tanto cambio la sesion (logout u otro login), no se pisa nada.
        if (!actual || userStore.token !== token) return

        const nuevo = {
          admin: actual.admin ?? null,
          roles: actual.roles || [],
          permissions: actual.permissions || [],
          accessSource: actual.accessSource || 'legacy',
        }
        const sinCambios =
          iguales(nuevo.admin, userStore.admin) &&
          iguales(nuevo.roles, userStore.roles) &&
          iguales(nuevo.permissions, userStore.permissions) &&
          iguales(nuevo.accessSource, userStore.accessSource)
        if (sinCambios) return

        userStore.setAuthenticated({
          id: userStore.id,
          username: userStore.username,
          token,
          ...nuevo,
        })
      } catch {
        /* sin red o token vencido: la sesion queda como estaba */
      }
    }

    nuxtApp.hook('app:mounted', refrescar)
  },
})
