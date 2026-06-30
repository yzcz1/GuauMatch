<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      
      <div class="text-center mb-8 flex flex-col items-center">
        <div class="h-16 w-16 bg-emerald-50 rounded-2xl p-3 flex items-center justify-center mb-4 shadow-sm border border-emerald-100">
          <img src="/logo.svg" alt="Logo GuauMatch" class="h-full w-full object-contain" />
        </div>
        
        <h1 class="text-3xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent tracking-tight font-poppins pb-1">
          Recuperar acceso
        </h1>
        <p class="text-slate-500 mt-2 text-sm">Introduce tu correo y te enviaremos un enlace seguro para entrar a tu cuenta.</p>
      </div>

      <form v-if="!emailSent" @submit.prevent="handleReset" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Correo electrónico</label>
          <input v-model="email" type="email" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="correo@ejemplo.com">
        </div>

        <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <p class="text-red-700 text-sm font-medium">{{ errorMsg }}</p>
        </div>

        <button type="submit" :disabled="isLoading" class="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 mt-6">
          <span v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          {{ isLoading ? 'Enviando...' : 'Enviar enlace de acceso' }}
        </button>
      </form>

      <div v-else class="text-center space-y-4">
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
          <svg class="w-12 h-12 text-emerald-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76"></path></svg>
          <h3 class="text-lg font-bold text-slate-800 mb-1">¡Correo enviado!</h3>
          <p class="text-sm text-slate-600">Revisa tu bandeja de entrada o spam. Al hacer clic en el enlace, accederás directamente a tu cuenta.</p>
        </div>
      </div>

      <div class="mt-6 text-center">
        <router-link to="/login" class="text-sm font-medium text-emerald-600 hover:underline flex items-center justify-center gap-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Volver a iniciar sesión
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()

const email = ref('')
const isLoading = ref(false)
const errorMsg = ref('')
const emailSent = ref(false)

const handleReset = async () => {
  try {
    isLoading.value = true
    errorMsg.value = ''
    await authStore.resetPassword(email.value)
    emailSent.value = true
  } catch (error) {
    errorMsg.value = "Ocurrió un error al enviar el correo. Verifica que la dirección sea correcta."
  } finally {
    isLoading.value = false
  }
}
</script>