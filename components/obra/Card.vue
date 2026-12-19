<template>
  <b-card no-body class="shadow-card">
    <b-card-body>
      <NuxtLink :to="{ name: 'obras-id', params: { id: obra.id } }">
        <h5 class="text-success"><b>{{ obra.objeto }}</b></h5>
      </NuxtLink>
      <p style="margin-bottom: 1%">{{ obra.adjudicado }}</p>
      <strong>{{ fechaObra(obra.fecha_contrato) }}</strong>
    </b-card-body>
  </b-card>
</template>

<script>
export default {
  props: {
    obra: {
      type: Object,
      required: true,
    },
  },
  methods: {
    fechaObra(valor) {
      return fechaObra(valor)
    },
  },
}
</script>
