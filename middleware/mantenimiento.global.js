// Consulta si el sitio esta en modo mantenimiento (GET /config/estado, publico) y lo deja en
// el estado comun. En el servidor espera la respuesta para que la pagina ya salga con el aviso;
// en el navegador no demora la navegacion y repite la consulta como mucho cada 10 segundos.
const INTERVALO_MS = 10 * 1000
let ultimaConsulta = 0

async function consultar(apiBase, activo) {
  try {
    const estado = await $fetch('/config/estado', { baseURL: apiBase, timeout: 4000 })
    activo.value = estado?.maintenanceMode === true
  } catch (error) {
    // Un 503 de mantenimiento tambien lo confirma; cualquier otra falla no cambia nada.
    if ((error?.statusCode ?? error?.status) === 503 && error?.data?.maintenance) activo.value = true
  }
}

export default defineNuxtRouteMiddleware(async () => {
  const activo = useState('mantenimientoActivo', () => false)
  const apiBase = useRuntimeConfig().public.apiBase

  if (import.meta.server) {
    await consultar(apiBase, activo)
    return
  }

  const ahora = Date.now()
  if (ahora - ultimaConsulta < INTERVALO_MS) return
  ultimaConsulta = ahora
  consultar(apiBase, activo)
})
