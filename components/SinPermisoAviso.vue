<template>
  <div class="container sin-permiso-aviso" role="alert" data-test="sin-permiso">
    <div class="alert alert-warning text-center shadow-card mb-0">
      <i class="bi bi-lock-fill" aria-hidden="true" />
      <strong class="d-block mt-1">No tenés permiso para ver esta sección.</strong>
      <span>Si necesitás acceso, comunicate con los administradores del sitio.</span>
    </div>
  </div>
</template>

<style scoped>
.sin-permiso-aviso {
  max-width: 720px;
  margin-top: 1.5rem;
  margin-bottom: 1rem;
}
</style>
