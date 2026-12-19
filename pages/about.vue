<template>
  <div class="page main-background">
    <Banner title="Acerca del sitio" />
    <div class="container acerca">
      <div class="card shadow-card acerca-card">
        <h2 class="acerca-titulo">Hacienda Villa Gesell</h2>
        <p class="acerca-texto">
          Sitio web de la Secretaría de Hacienda de la Municipalidad de Villa Gesell. Reúne los
          trámites y consultas que los vecinos, comercios y proveedores pueden hacer en línea, y
          las herramientas de uso interno del personal municipal.
        </p>

        <h3 class="acerca-subtitulo">Qué podés hacer acá</h3>
        <ul class="acerca-lista">
          <li><i class="bi bi-caret-right-fill icon-orange" aria-hidden="true" /> Pagar tasas e informar pagos dobles.</li>
          <li><i class="bi bi-caret-right-fill icon-orange" aria-hidden="true" /> Iniciar y consultar trámites comerciales.</li>
          <li><i class="bi bi-caret-right-fill icon-orange" aria-hidden="true" /> Consultar la normativa vigente y el presupuesto.</li>
          <li><i class="bi bi-caret-right-fill icon-orange" aria-hidden="true" /> Ver licitaciones e inscribirte como proveedor.</li>
        </ul>

        <h3 class="acerca-subtitulo">Desarrollo</h3>
        <p class="acerca-texto mb-2">
          Desarrollado por Octavio Gonzalez y Nicolás Confetto para la Secretaría de Hacienda.
        </p>
        <ul class="acerca-lista">
          <li>
            <i class="bi bi-github" aria-hidden="true" />
            <a href="https://github.com/octi14/redeterminacion-front" target="_blank" rel="noopener">Sitio web</a>
            <span class="acerca-detalle">Nuxt · Vue · Bootstrap</span>
          </li>
          <li>
            <i class="bi bi-github" aria-hidden="true" />
            <a href="https://github.com/octi14/redeterminacion" target="_blank" rel="noopener">Servidor</a>
            <span class="acerca-detalle">Node.js · Express · MongoDB</span>
          </li>
        </ul>
      </div>
      <div class="page-btn-volver-wrap">
        <NuxtLink to="/">
          <b-button variant="primary" size="sm" class="page-btn-volver"> Volver </b-button>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.acerca {
  max-width: 760px;
  margin-top: 2.5rem;
}

.acerca-card {
  padding: 2rem 2.25rem;
}

.acerca-titulo {
  color: #0c681a;
  font-weight: bold;
  font-size: 1.6rem;
  margin-bottom: 1rem;
}

.acerca-subtitulo {
  color: #0c681a;
  font-weight: bold;
  font-size: 1.1rem;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}

.acerca-texto {
  color: #505050;
  line-height: 1.55;
}

.acerca-lista {
  list-style: none;
  padding-left: 0;
  margin-bottom: 0;
  color: #505050;
}

.acerca-lista li {
  margin-bottom: 0.5rem;
}

.acerca-lista i {
  margin-right: 0.4rem;
}

.acerca-detalle {
  display: block;
  margin-left: 1.5rem;
  font-size: 0.9rem;
  color: #6c757d;
}

@media (max-width: 575.98px) {
  .acerca-card {
    padding: 1.25rem 1rem;
  }
}
</style>
