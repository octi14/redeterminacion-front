<template>
  <div class="balneario-admin">
    <section class="upload-hero">
      <div class="hero-copy">
        <span class="eyebrow">Canon de balneario</span>
        <h1>Importar boleta anual</h1>
        <p>
          Subí el Excel de Hacienda. La boleta se emite una vez por año y se abona en enero y febrero. Esta pantalla solo habilita la descarga, sin pago online.
        </p>
      </div>

      <div class="upload-card">
        <div
          class="drop-zone"
          :class="{ dragging: isDragging, selected: selectedFile }"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
          @click="$refs.fileInput.click()"
        >
          <input ref="fileInput" type="file" accept=".xlsx" class="d-none" @change="onFileSelected">
          <i :class="selectedFile ? 'bi bi-file-earmark-check-fill' : 'bi bi-cloud-arrow-up-fill'"></i>
          <template v-if="selectedFile">
            <strong>{{ selectedFile.name }}</strong>
            <small>{{ formatFileSize(selectedFile.size) }}</small>
            <button class="btn btn-link btn-sm" type="button" @click.stop="clearFile">Elegir otro archivo</button>
          </template>
          <template v-else>
            <strong>Seleccioná el archivo o arrastralo hasta aquí</strong>
            <small>Solamente archivos .xlsx</small>
          </template>
        </div>

        <button class="btn btn-analyze" type="button" :disabled="!selectedFile || analyzing || publishing" @click="analizar">
          <b-spinner v-if="analyzing" small class="mr-2"></b-spinner>
          {{ analyzing ? 'Analizando...' : 'Subir y analizar archivo' }}
        </button>

        <div v-if="puedePublicar" class="storage-option">
          <b-form-checkbox v-model="publicaHabilitada" switch :disabled="configLoading" @update:model-value="updatePublicConfig">
            Mostrar descarga pública de canon de balneario
          </b-form-checkbox>
          <small>{{ configLoading ? 'Guardando...' : 'Muestra la opción en Descargar boletas. No habilita el pago online.' }}</small>
        </div>
      </div>
    </section>

    <section v-if="analysis" class="result-card">
      <h2>{{ analysis.listo ? 'Listo para publicar' : 'El archivo necesita correcciones' }}</h2>
      <p>{{ analysis.legajos }} legajos · {{ analysis.filas }} filas · {{ (analysis.anios || []).join(', ') || 'sin año' }}</p>
      <p v-if="analysis.conAdicional">{{ analysis.conAdicional }} legajos incluyen la línea adicional (cuota 1).</p>
      <ul v-if="analysis.errores.length">
        <li v-for="(item, index) in analysis.errores" :key="`e-${index}`">
          {{ item.fila ? `Fila ${item.fila}: ` : '' }}{{ item.mensaje }}
        </li>
      </ul>
      <ul v-if="analysis.advertencias.length" class="warnings">
        <li v-for="(item, index) in analysis.advertencias" :key="`a-${index}`">
          {{ item.fila ? `Fila ${item.fila}: ` : '' }}{{ item.mensaje }}
        </li>
      </ul>
      <button class="btn btn-publish" type="button" :disabled="!analysis.listo || publishing" @click="publicar">
        <b-spinner v-if="publishing" small class="mr-2"></b-spinner>
        {{ publishing ? 'Publicando...' : 'Publicar boletas' }}
      </button>
    </section>

    <section class="history-card">
      <h2>Cargas publicadas</h2>
      <p v-if="historyLoading">Cargando...</p>
      <p v-else-if="!importaciones.length">Todavía no hay un canon publicado.</p>
      <article v-for="item in importaciones" :key="item._id" class="import-card">
        <strong>{{ item.fileName }}</strong>
        <span>Año {{ (item.anios || []).join(', ') }} · {{ item.legajos }} legajos</span>
        <span>{{ item.estado === 'publicada' ? 'Publicada' : 'Reemplazada' }}</span>
        <small>{{ formatDate(item.createdAt) }}<template v-if="item.uploadedBy"> · {{ item.uploadedBy }}</template></small>
      </article>
    </section>
  </div>
</template>

<script>
export default {
  name: 'BoletasBalnearioPanel',
  data() {
    return {
      selectedFile: null,
      isDragging: false,
      analyzing: false,
      publishing: false,
      analysis: null,
      importaciones: [],
      historyLoading: false,
      publicaHabilitada: false,
      configLoading: false,
    }
  },
  computed: {
    puedePublicar() {
      return ['admin', 'master', 'true'].includes(String(useUserStore().admin || '').trim().toLowerCase())
    },
  },
  mounted() {
    this.loadHistory()
    this.loadConfig()
  },
  methods: {
    authHeaders() {
      const token = useUserStore().token
      return token ? { Authorization: `Bearer ${token}` } : {}
    },
    fileHeaders() {
      return {
        ...this.authHeaders(),
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'X-File-Name': encodeURIComponent(this.selectedFile.name),
      }
    },
    onFileSelected(event) {
      const file = event.target.files && event.target.files[0]
      this.setFile(file)
    },
    onDrop(event) {
      this.isDragging = false
      this.setFile(event.dataTransfer.files && event.dataTransfer.files[0])
    },
    setFile(file) {
      if (!file) return
      if (!file.name.toLowerCase().endsWith('.xlsx')) {
        this.showToast('Solamente se aceptan archivos .xlsx.', { title: 'Archivo inválido', variant: 'warning', solid: true })
        return
      }
      this.selectedFile = file
      this.analysis = null
    },
    clearFile() {
      this.selectedFile = null
      this.analysis = null
      if (this.$refs.fileInput) this.$refs.fileInput.value = ''
    },
    async analizar() {
      if (!this.selectedFile) return
      this.analyzing = true
      try {
        const response = await this.$axios.post('/tasas/balneario/importaciones/analizar', this.selectedFile, {
          headers: this.fileHeaders(),
        })
        this.analysis = response.data.data
      } catch (error) {
        this.showToast(error.response?.data?.message || 'No se pudo analizar el archivo.', { title: 'Error', variant: 'danger', solid: true })
      } finally {
        this.analyzing = false
      }
    },
    async publicar() {
      if (!this.selectedFile || !this.analysis?.listo) return
      this.publishing = true
      try {
        await this.$axios.post('/tasas/balneario/importaciones/publicar', this.selectedFile, {
          headers: this.fileHeaders(),
        })
        this.showToast('El canon de balneario quedó publicado.', { title: 'Publicado', variant: 'success', solid: true })
        this.clearFile()
        await this.loadHistory()
      } catch (error) {
        this.showToast(error.response?.data?.message || 'No se pudo publicar.', { title: 'Error', variant: 'danger', solid: true })
      } finally {
        this.publishing = false
      }
    },
    async loadHistory() {
      this.historyLoading = true
      try {
        const response = await this.$axios.get('/tasas/balneario/importaciones', { headers: this.authHeaders() })
        this.importaciones = response.data.data || []
      } catch (_) {
        this.importaciones = []
      } finally {
        this.historyLoading = false
      }
    },
    async loadConfig() {
      try {
        const response = await this.$axios.get('/tasas/balneario/configuracion')
        this.publicaHabilitada = response.data.data.habilitada === true
      } catch (_) {
        this.publicaHabilitada = false
      }
    },
    async updatePublicConfig(value) {
      if (!this.puedePublicar) return
      this.configLoading = true
      try {
        await this.$axios.put('/tasas/balneario/configuracion', { habilitada: value }, { headers: this.authHeaders() })
      } catch (error) {
        this.publicaHabilitada = !value
        this.showToast(error.response?.data?.message || 'No se pudo guardar.', { title: 'Error', variant: 'danger', solid: true })
      } finally {
        this.configLoading = false
      }
    },
    formatFileSize(size) {
      if (size < 1024) return `${size} B`
      if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`
      return `${(size / (1024 * 1024)).toFixed(1)} MB`
    },
    formatDate(value) {
      if (!value) return ''
      return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
    },
  },
}
</script>

<style scoped>
.balneario-admin { display: flex; flex-direction: column; gap: 1rem; }
.upload-hero, .result-card, .history-card {
  background: #fff;
  border: 1px solid #d7ebe3;
  border-radius: 16px;
  padding: 1rem;
}
.eyebrow { color: #13875e; font-size: .8rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
h1, h2 { color: #0c681a; font-size: 1.35rem; margin: .2rem 0 .5rem; }
p, small { color: #355e4a; }
.drop-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .35rem;
  min-height: 140px;
  padding: 1rem;
  border: 1.5px dashed #8dcead;
  border-radius: 14px;
  text-align: center;
  background: #f4fbf7;
}
.drop-zone i { font-size: 1.8rem; color: #13875e; }
.drop-zone.dragging, .drop-zone.selected { border-color: #0c681a; background: #e7f6ee; }
.btn {
  width: 100%;
  min-height: 44px;
  margin-top: .75rem;
  border: 0;
  border-radius: 12px;
  font-weight: 700;
}
.btn-analyze, .btn-publish { background: #13875e; color: #fff; }
.btn:disabled { opacity: .55; }
.storage-option { margin-top: .9rem; }
.storage-option small, .import-card small { display: block; }
.result-card ul { margin: .5rem 0 0; padding-left: 1.1rem; }
.result-card li { margin: .25rem 0; }
.warnings { color: #8a5a00; }
.import-card {
  display: flex;
  flex-direction: column;
  gap: .15rem;
  padding: .75rem 0;
  border-top: 1px solid #e5f2eb;
}
@media (min-width: 768px) {
  .upload-hero { display: grid; grid-template-columns: 1.1fr .9fr; gap: 1.25rem; align-items: start; }
  .upload-card .btn { width: 100%; }
}
</style>
