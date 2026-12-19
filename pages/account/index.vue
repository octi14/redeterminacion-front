<template>
  <div class="page main-background">
    <Banner title="Mi cuenta"/>
    <div class="text-center col-md-4 col-sm-8 card shadow-card mt-4 mx-auto">
      <div class="text-center mt-5">
        <p class="h4" style="color:#0c681a"><b>Cambiar contraseña</b></p>
      </div> <hr/>
      <b-form class="mt-4" @submit.prevent="onResetPassword" @reset="onCancel">
        <h6 style="color:#0c681a"><b> Contraseña anterior </b></h6>
        <div class="col-10 mx-auto mb-3 position-relative">
          <b-form-input v-model="oldPassword" :type="visibleOldPass ? 'text' : 'password'"
                        class="position-relative">
          </b-form-input>
          <div class="position-absolute end-0 top-50 translate-middle-y"
               @mousedown="showOldPassword" @mouseup="hideOldPassword" @mouseleave="hideOldPassword"
               style="cursor: pointer; right: 25px; top: 5px">
            <i v-if="visibleOldPass" class="far fa-eye-slash"></i>
            <i v-else class="far fa-eye"></i>
          </div>
        </div>
        <h6 style="color:#0c681a"><b> Nueva contraseña </b></h6>
        <div class="col-10 mx-auto mb-3 position-relative">
          <b-form-input v-model="newPassword" :type="visibleNewPass ? 'text' : 'password'"
                        class="position-relative">
          </b-form-input>
          <div class="position-absolute end-0 top-50 translate-middle-y"
               @mousedown="showNewPassword" @mouseup="hideNewPassword" @mouseleave="hideNewPassword"
               style="cursor: pointer; right: 25px; top: 5px">
            <i v-if="visibleNewPass" class="far fa-eye-slash"></i>
            <i v-else class="far fa-eye"></i>
          </div>
        </div>
        <h6 style="color:#0c681a"><b> Repetir contraseña </b></h6>
        <div class="col-10 mx-auto mb-3 position-relative">
          <b-form-input v-model="repeatNewPassword" :type="visibleRepeat ? 'text' : 'password'"
                        class="position-relative">
          </b-form-input>
          <div class="position-absolute end-0 top-50 translate-middle-y"
               @mousedown="showRepeatNewPassword" @mouseup="hideRepeatNewPassword" @mouseleave="hideRepeatNewPassword"
               style="cursor: pointer; right: 25px; top: 5px">
            <i v-if="visibleRepeat" class="far fa-eye-slash"></i>
            <i v-else class="far fa-eye"></i>
          </div>
        </div>
      </b-form>
      <div class="row mb-3 mx-auto">
        <b-button class="mt-4 mr-1" variant="success" @click="onResetPassword">Cambiar</b-button>
        <NuxtLink to="/">
          <b-button class="mt-4" variant="danger" type="reset">Salir</b-button>
        </NuxtLink>
      </div>
    </div>

    <!--Modal contraseña cambiada con éxito-->
    <BModal v-model="showPopupChanged" header-bg-variant="success" centered>
      <template #header>
        <div class="mx-auto text-center">
          <i class="bi bi-check-circle"></i>
        </div>
      </template>
      <div class="text-center">
        <h4 class="text-success"><b>¡Contraseña cambiada con éxito!</b></h4>
      </div>
      <template #footer>
        <div class="mx-auto">
          <b-button @click="logout" variant="primary"> Aceptar </b-button>
        </div>
      </template>
    </BModal>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['authenticated'],
})
</script>

<script>

export default{
  setup(){ const { showToast } = useProjectToast(); return { showToast } },
  data(){
    return{
      oldPassword: '',
      visibleOldPass: false,
      visibleNewPass: false,
      visibleRepeat: false,
      newPassword: '',
      repeatNewPassword: '',
      showPopupChanged: false,
    }
  },
  methods: {
    async onResetPassword() {
      if (!this.oldPassword || !this.newPassword || !this.newPassword.trim()) {
        this.showToast('Completá la contraseña actual y la nueva contraseña', {
          appendToast: true,
          solid: true,
          variant: 'danger',
        });
      } else if (this.newPassword !== this.repeatNewPassword) {
        this.showToast('Las nuevas contraseñas no coinciden', {
          appendToast: true,
          solid: true,
          variant: 'danger',
        });
      } else {
        const userId = useUserStore().id;
        const success = await useUserStore().changePassword({
          userId,
          oldPassword: this.oldPassword,
          newPassword: this.newPassword,
        });

        if (success) {
          // Mostrar el popup o realizar otras acciones después de cambiar la contraseña y cerrar la sesión
          this.showPopupChanged = true;
        }
      }
    },
    async logout(){
      // Emitir evento para indicar que es un logout manual
      useNuxtApp().callHook('manual-logout');
      await useUserStore().logout()
      await this.$router.push('/login')
      this.showPopupChanged = false
    },
    async onCancel(){
      await this.$router.push('/')
    },
    showOldPassword() {
      this.visibleOldPass = true;
    },
    hideOldPassword() {
      this.visibleOldPass = false;
    },
    showNewPassword() {
      this.visibleNewPass = true;
    },
    hideNewPassword() {
      this.visibleNewPass = false;
    },
    showRepeatNewPassword() {
      this.visibleRepeat = true;
    },
    hideRepeatNewPassword() {
      this.visibleRepeat = false;
    },
  }
}
</script>

<style>
 @import "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css";

</style>
