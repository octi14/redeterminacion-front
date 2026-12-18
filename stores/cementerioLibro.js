import CementerioLibroService from '../service/cementerioLibro.js'
import { defineStore } from 'pinia'

export const useCementerioLibroStore = defineStore('cementerioLibro', {
  state: () => ({
    movimientos: [],
    total: 0,
    totalPages: 1,
    espacios: [],
  }),

  actions: {
    async getMovimientos(params) {
      const response = await CementerioLibroService.listarMovimientos(useApi(), params)
      this.movimientos = response.data || []
      this.total = response.total || 0
      this.totalPages = response.totalPages || 1
      return response
    },

    async buscarObitos(params) {
      return await CementerioLibroService.listarObitos(useApi(), params)
    },

    async buscarDeclaraciones(params) {
      return await CementerioLibroService.buscarDeclaraciones(useApi(), params)
    },

    async getObito({ id }) {
      return await CementerioLibroService.obtenerObito(useApi(), { id })
    },

    async actualizarObito({ id, payload }) {
      return await CementerioLibroService.actualizarObito(useApi(), { id, payload })
    },

    async emitirConstancias({ ids }) {
      return await CementerioLibroService.emitirConstancias(useApi(), { ids })
    },

    async getSiguienteNumeroOrden() {
      return await CementerioLibroService.siguienteNumeroOrden(useApi())
    },

    async registrarMovimiento(payload) {
      return await CementerioLibroService.registrarMovimiento(useApi(), payload)
    },

    async getEspacios() {
      this.espacios = await CementerioLibroService.obtenerEspacios(useApi())
      return this.espacios
    },

    async ajustarEspacios(payload) {
      const resultado = await CementerioLibroService.ajustarEspacios(useApi(), payload)
      this.espacios = resultado.espacios
      return resultado
    },

    async getAjustesEspacios(params) {
      return await CementerioLibroService.listarAjustesEspacios(useApi(), params)
    },
  },
})
