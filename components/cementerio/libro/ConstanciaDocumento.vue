<template>
  <article class="hoja">
    <header class="cab">
      <div class="cab__logo"><img :src="logo" alt="Villa Gesell"></div>
      <div class="cab__entidad">
        PROVINCIA DE BUENOS AIRES<br>MUNICIPALIDAD DE VILLA GESELL<br>CEMENTERIO MUNICIPAL
      </div>
      <div class="cab__numero">
        Constancia Nº
        <strong>{{ constancia.numero }}</strong>
        <span>Emitida el {{ formatFechaLibro(constancia.emitidaEn) }}</span>
        <span v-if="constancia.reimpresion" class="cab__reimpresion">Reimpresión</span>
      </div>
    </header>

    <div class="titulo">
      <h3>{{ titulo }}</h3>
    </div>

    <div class="acto">
      <div class="acto__sello">{{ sello }}</div>
      <div class="acto__texto">{{ frase }}</div>
    </div>

    <!-- Entrada libre: solo lo que se completó, tal como se escribió -->
    <template v-if="esLibre">
      <section v-for="grupo in gruposLibres" :key="grupo.titulo" class="bloque">
        <h4>{{ grupo.titulo }}</h4>
        <div class="campos">
          <Campo v-for="campo in grupo.campos" :key="campo.key" :label="campo.label" :value="campo.value" :class="campo.clase" />
        </div>
      </section>
    </template>

    <template v-else>
      <section class="bloque">
        <h4>Datos del libro y del fallecido</h4>
        <div class="campos">
          <Campo label="Orden Nº" :value="String(obito.numeroOrden)" class="c4" destacado />
          <Campo label="Foja Nº" :value="String(obito.foja)" class="c4" destacado />
          <Campo label="Libreta de cementerio Nº" :value="obito.libretaNumero" class="c4" />
          <Campo label="Apellido y nombre" :value="nombre" class="c8" destacado />
          <Campo label="Edad" :value="obito.fallecido.edad" class="c4" />
          <Campo label="Domicilio" :value="obito.fallecido.domicilio" class="c8" />
          <Campo label="Nacionalidad" :value="obito.fallecido.nacionalidad" class="c4" />
          <Campo label="Estado civil" :value="estadoCivil" class="c4" />
          <Campo label="Fecha de fallecimiento" :value="fechaFallecimiento" class="c4" />
          <Campo label="Causa" :value="fallecimiento.causa" class="c4" />
          <Campo label="Registro Civil, acta Nº" :value="fallecimiento.registroCivilActa" class="c4" />
          <Campo label="Facultativo" :value="fallecimiento.facultativo" class="c4" />
        </div>
      </section>

      <section class="bloque">
        <h4>Ubicación y datos catastrales</h4>
        <div v-if="!tieneDesdeHacia" class="campos">
          <Campo v-for="item in ubicacionHacia" :key="item.label" :label="item.label" :value="item.value" class="c3" destacado />
        </div>
        <div v-else class="desdehacia">
          <div class="caja">
            <h5>Desde</h5>
            <div v-if="ubicacionDesde.length" class="caja__campos">
              <Campo v-for="item in ubicacionDesde" :key="item.label" :label="item.label" :value="item.value" class="c-caja" destacado />
            </div>
            <p v-else class="caja__vacio">Sin ubicación previa registrada</p>
          </div>
          <div class="flecha">&#10140;</div>
          <div class="caja">
            <h5>{{ movimiento.tipo === 'TRASLADO' ? 'Hacia' : 'Situación actual' }}</h5>
            <div v-if="ubicacionHacia.length" class="caja__campos">
              <Campo v-for="item in ubicacionHacia" :key="item.label" :label="item.label" :value="item.value" class="c-caja" destacado />
            </div>
            <p v-else class="caja__vacio">{{ destinoSinUbicacion }}</p>
          </div>
        </div>
      </section>

      <section v-if="familiar.nombre || familiar.domicilio || familiar.telefono" class="bloque">
        <h4>Familiar responsable</h4>
        <div class="campos">
          <Campo label="Apellido y nombre" :value="familiar.nombre" class="c4" />
          <Campo label="Domicilio" :value="familiar.domicilio" class="c6" />
          <Campo label="Teléfono" :value="familiar.telefono" class="c2" />
        </div>
      </section>
    </template>

    <section v-if="movimiento.observaciones || observacionesObito" class="bloque">
      <h4>Observaciones</h4>
      <div class="obs">
        <p v-if="movimiento.observaciones">{{ movimiento.observaciones }}</p>
        <p v-if="observacionesObito"><small>Del óbito:</small> {{ observacionesObito }}</p>
      </div>
    </section>

    <section v-if="constancia.historial.length > 1" class="bloque">
      <h4>Historial del óbito</h4>
      <table class="hist">
        <thead>
          <tr><th>Fecha</th><th>Movimiento</th><th>Detalle</th></tr>
        </thead>
        <tbody>
          <tr v-for="item in constancia.historial" :key="item._id" :class="{ 'hist__actual': item._id === movimiento._id }">
            <td>{{ formatFechaLibro(item.fecha) }}</td>
            <td>{{ tipoInfo(item.tipo).text }}</td>
            <td>{{ detalleMovimiento(item) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <div class="empuje"></div>

    <!-- Firmas y pie van juntos: si no entran en la hoja, pasan todos a la siguiente -->
    <div class="cierre">
      <div class="firmas">
        <div class="firma">Firma y sello de la administración</div>
        <div class="firma">
          Registrado por
          <small>{{ movimiento.registradoPor || '-' }} · {{ formatFechaHoraLibro(movimiento.createdAt) }}</small>
        </div>
      </div>

      <div class="transcripcion">
        <span class="transcripcion__caja"></span>
        <span>Pasado en limpio al libro</span>
        <span class="transcripcion__linea">Fecha:</span>
        <span class="transcripcion__linea">Por:</span>
      </div>

      <footer class="pie">
        Teléfono 02255 457448 · cementeriogesell@yahoo.com.ar<br>
        Constancia emitida por el sistema del Cementerio Municipal. Se completa con la firma y sello de la administración.
      </footer>
    </div>
  </article>
</template>

<script>
import { h } from 'vue'
import logo from '~/assets/logoVGheader2.png'
import { ENTRADA_LIBRE_GRUPOS, ESTADOS_CIVILES } from '~/config/cementerioLibro'
import {
  camposUbicacion, formatFechaHoraLibro, formatFechaLibro, formatUbicacion, nombreCompleto, tipoMovimientoInfo,
} from '~/utils/cementerioLibro'

// Campo de la hoja: no se dibuja si no tiene valor (salvo que sea destacado, que deja el renglón para completar a mano).
const Campo = {
  props: { label: String, value: { type: String, default: '' }, destacado: Boolean },
  render() {
    if (!this.value && !this.destacado) return null
    return h('div', { class: ['campo', { 'campo--destacado': this.destacado }] }, [
      h('small', this.label),
      h('span', this.value || ' '),
    ])
  },
}

export default {
  components: { Campo },
  props: {
    constancia: { type: Object, required: true },
  },
  data: () => ({ logo }),
  computed: {
    movimiento() {
      return this.constancia.movimiento
    },
    obito() {
      return this.constancia.obito
    },
    fallecimiento() {
      return this.obito.fallecimiento || {}
    },
    familiar() {
      return this.obito.familiarResponsable || {}
    },
    esLibre() {
      return this.movimiento.tipo === 'LIBRE'
    },
    // Campos completados de la entrada libre. "Movimiento" va aparte, en el recuadro de arriba.
    gruposLibres() {
      const libre = this.movimiento.libre || {}
      return ENTRADA_LIBRE_GRUPOS
        .map(({ titulo, campos }) => ({
          titulo: titulo === 'Registro' ? 'Datos del libro' : titulo,
          campos: campos
            .filter((campo) => campo.key !== 'movimiento' && libre[campo.key])
            .map((campo) => ({ key: campo.key, label: campo.label, value: libre[campo.key], clase: titulo === 'Registro' ? 'c3' : `c${Math.max(3, campo.md)}` })),
        }))
        .filter((grupo) => grupo.campos.length)
    },
    observacionesObito() {
      return this.obito ? this.obito.observaciones : ''
    },
    sello() {
      return this.esLibre ? 'REGISTRO' : this.tipoInfo(this.movimiento.tipo).text.toUpperCase()
    },
    titulo() {
      if (this.esLibre) return 'Constancia de registro'
      return `Constancia de ${this.tipoInfo(this.movimiento.tipo).text.toLowerCase()}`
    },
    nombre() {
      return nombreCompleto(this.obito.fallecido)
    },
    estadoCivil() {
      const civil = this.obito.fallecido.estadoCivil
      return (ESTADOS_CIVILES.find((item) => item.value === civil) || {}).text || ''
    },
    fechaFallecimiento() {
      return this.fallecimiento.fecha ? formatFechaLibro(this.fallecimiento.fecha) : ''
    },
    ubicacionDesde() {
      return camposUbicacion(this.movimiento.ubicacionDesde)
    },
    ubicacionHacia() {
      return camposUbicacion(this.movimiento.ubicacionHacia)
    },
    tieneDesdeHacia() {
      return this.movimiento.tipo !== 'INHUMACION'
    },
    destinoSinUbicacion() {
      if (this.movimiento.destinoExterno) return `Fuera del cementerio: ${this.movimiento.destinoExterno}`
      return 'Sin ubicación: el óbito figura exhumado'
    },
    frase() {
      if (this.esLibre) {
        const anotado = (this.movimiento.libre || {}).movimiento
        return anotado ? `Se registró en el libro del cementerio: ${anotado.replace(/[.\s]+$/, '')}.` : 'Se registró en el libro del cementerio lo que se detalla a continuación.'
      }
      const fecha = formatFechaLibro(this.movimiento.fecha)
      const nombre = this.nombre
      if (this.movimiento.tipo === 'INHUMACION') return `Se inhumó el cuerpo de ${nombre} el ${fecha} en la sepultura indicada.`
      if (this.movimiento.tipo === 'EXHUMACION') return `Se exhumó el cuerpo de ${nombre} el ${fecha}. La sepultura queda disponible.`
      if (this.movimiento.destinoExterno) return `Se trasladó el cuerpo de ${nombre} el ${fecha} fuera del cementerio.`
      return `Se trasladó el cuerpo de ${nombre} el ${fecha} dentro del cementerio.`
    },
  },
  methods: {
    formatFechaLibro,
    formatFechaHoraLibro,
    tipoInfo: tipoMovimientoInfo,
    detalleMovimiento(item) {
      const desde = formatUbicacion(item.ubicacionDesde)
      const hacia = formatUbicacion(item.ubicacionHacia)
      if (item.tipo === 'INHUMACION') return hacia
      if (item.tipo === 'TRASLADO') return `${desde || 'Sin ubicación previa'} → ${hacia || item.destinoExterno}`
      if (item.tipo === 'EXHUMACION') return desde ? `Desde: ${desde}` : ''
      return item.observaciones || ''
    },
  },
}
</script>

<style scoped>
/* Hoja A4 pensada para imprimir: texto grande y renglones claros para que se pase en limpio al libro. */
.hoja {
  --linea: #222;
  --crema: #f0efba;
  --gris: #555;
  width: 210mm;
  min-height: 295mm; /* un poco menos que A4 para que el redondeo no genere una hoja en blanco */
  background: #fff;
  color: #111;
  margin: 0 auto 24px;
  padding: 8mm 12mm 7mm;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10pt;
  box-sizing: border-box;
  break-after: page;
}
.hoja:last-child { break-after: auto; }
/* Página con nombre: el margen cero solo rige para estas hojas y no para el resto de las impresiones del sitio. */
.hoja { page: constancia; }
@page constancia { size: A4; margin: 0; }

.cab { display: grid; grid-template-columns: 34mm 1fr 52mm; border: 1.5px solid var(--linea); }
.cab > div { padding: 2mm 3mm; }
.cab__logo { border-right: 1.5px solid var(--linea); display: flex; align-items: center; justify-content: center; }
.cab__logo img { max-width: 100%; max-height: 19mm; }
.cab__entidad { font-size: 10.5pt; line-height: 1.5; font-weight: 600; align-self: center; }
.cab__numero { border-left: 1.5px solid var(--linea); font-size: 9pt; text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 1mm; }
.cab__numero strong { font-size: 12.5pt; }
.cab__reimpresion { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid var(--linea); padding: 0 2mm; align-self: center; }

.titulo { text-align: center; margin: 4mm 0 3mm; }
.titulo h3 { margin: 0; font-size: 14pt; letter-spacing: 0.06em; text-transform: uppercase; }
.titulo small { color: var(--gris); }

.acto { display: flex; align-items: center; gap: 4mm; border: 1.5px solid var(--linea); padding: 2mm 4mm; }
.acto__sello { font-weight: 800; font-size: 12pt; border: 2px solid var(--linea); padding: 1mm 4mm; border-radius: 3px; letter-spacing: 0.05em; white-space: nowrap; }
.acto__texto { line-height: 1.45; }

.bloque { margin-top: 3mm; break-inside: avoid; }
.bloque h4 { margin: 0 0 1.5mm; padding: 0.6mm 2.5mm; background: var(--crema); border: 1px solid #cfcf8a; font-size: 9.5pt; letter-spacing: 0.07em; text-transform: uppercase; color: #444; }
.campos { display: grid; grid-template-columns: repeat(12, 1fr); gap: 0.8mm 4mm; padding: 0 1mm; }
.campos :deep(.campo) { grid-column: span 6; border-bottom: 1px dotted #888; padding-bottom: 0.5mm; min-height: 7.5mm; }
.campos :deep(.c2) { grid-column: span 2; }
.campos :deep(.c3) { grid-column: span 3; }
.campos :deep(.c4) { grid-column: span 4; }
.campos :deep(.c5) { grid-column: span 5; }
.campos :deep(.c6) { grid-column: span 6; }
.campos :deep(.c8) { grid-column: span 8; }
.campos :deep(.c12) { grid-column: span 12; }
.campos :deep(.campo small), .caja :deep(.campo small) { display: block; font-size: 7.5pt; color: var(--gris); text-transform: uppercase; letter-spacing: 0.04em; }
.campos :deep(.campo span), .caja :deep(.campo span) { font-weight: 600; font-size: 10.5pt; }
.campos :deep(.campo--destacado span), .caja :deep(.campo--destacado span) { font-size: 12pt; }

.desdehacia { display: grid; grid-template-columns: 1fr 12mm 1fr; align-items: stretch; gap: 2mm; }
.flecha { display: flex; align-items: center; justify-content: center; font-size: 18pt; }
.caja { border: 1px solid #888; padding: 1.8mm 2.5mm; }
.caja h5 { margin: 0 0 1.5mm; font-size: 8.5pt; text-transform: uppercase; color: var(--gris); letter-spacing: 0.05em; }
.caja__campos { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8mm 3mm; }
.caja :deep(.campo) { border-bottom: 1px dotted #888; padding-bottom: 0.8mm; }
.caja__vacio { margin: 0; line-height: 1.5; }

.obs { border: 1px solid #888; padding: 1.5mm 2.5mm; min-height: 8mm; line-height: 1.45; }
.obs p { margin: 0 0 1mm; white-space: pre-line; }

.hist { width: 100%; border-collapse: collapse; font-size: 9pt; }
.hist th { background: var(--crema); text-align: left; padding: 1.2mm 2mm; border: 1px solid #cfcf8a; color: #444; font-size: 8pt; text-transform: uppercase; }
.hist td { padding: 1.2mm 2mm; border: 1px solid #bbb; }
.hist__actual td { background: #eee; font-weight: 700; }

.empuje { flex: 1; min-height: 2mm; }

.cierre { break-inside: avoid; }
.firmas { display: grid; grid-template-columns: 1fr 1fr; gap: 14mm; margin-top: 9mm; break-inside: avoid; }
.firma { text-align: center; font-size: 9pt; padding-top: 1.5mm; border-top: 1px solid var(--linea); }
.firma small { display: block; color: var(--gris); }

.transcripcion { display: flex; align-items: flex-end; gap: 4mm; margin-top: 4mm; font-size: 9pt; break-inside: avoid; }
.transcripcion__caja { width: 5mm; height: 5mm; border: 1.5px solid var(--linea); flex: none; }
.transcripcion__linea { flex: 1; border-bottom: 1px solid var(--linea); min-height: 5mm; }

.pie { margin-top: 3mm; border-top: 1.5px solid var(--linea); padding-top: 1.5mm; font-size: 8pt; color: #444; line-height: 1.5; }

@media print {
  .hoja { box-shadow: none; margin: 0 auto; }
}
</style>
