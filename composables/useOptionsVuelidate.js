import { useVuelidate } from '@vuelidate/core'

/**
 * Activa `validations()` + `$v` (ver plugins/vuelidate.js) en un componente donde el mixin del plugin no corre:
 * el mixin aporta su `setup` solo si el componente no tiene uno propio (ni un `<script setup>`).
 * Con `<script setup>` los bindings no se ven desde `this`, así que se llama desde `created()`:
 * `this.v$ = useOptionsVuelidate().v$`. Los resultados se calculan en `beforeMount`: no usar en SSR.
 */
export function useOptionsVuelidate() {
  return { v$: useVuelidate() }
}
