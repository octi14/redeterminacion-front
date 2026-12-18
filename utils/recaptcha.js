/**
 * El script de reCAPTCHA se carga async (ver nuxt.config.js), así que al montarse
 * una página puede no estar disponible todavía: pasa al entrar directo por la URL
 * o al recargar. Llamar a `grecaptcha` sin esperar rompe la página entera.
 *
 * Ejecuta `callback` cuando reCAPTCHA está listo y devuelve una función para
 * cancelar la espera (usarla en beforeUnmount).
 */
export function cuandoRecaptchaListo(callback, { intervaloMs = 200, maxIntentos = 150 } = {}) {
  const listo = () => typeof grecaptcha !== 'undefined' && typeof grecaptcha.ready === 'function'

  if (listo()) {
    grecaptcha.ready(callback)
    return () => {}
  }

  let intentos = 0
  const timer = setInterval(() => {
    intentos += 1
    if (listo()) {
      clearInterval(timer)
      grecaptcha.ready(callback)
    } else if (intentos >= maxIntentos) {
      clearInterval(timer)
    }
  }, intervaloMs)

  return () => clearInterval(timer)
}
