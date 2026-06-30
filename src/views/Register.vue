<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      
      <div class="text-center mb-8 flex flex-col items-center">
        <!-- Logo -->
        <div class="h-12 w-12 bg-emerald-50 rounded-xl p-2 flex items-center justify-center mb-3 shadow-sm border border-emerald-100">
          <img src="/logo.svg" alt="Logo GuauMatch" class="h-full w-full object-contain" />
        </div>
        
        <!-- Título con degradado y fuente Poppins -->
        <h1 class="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent font-poppins pb-1">
          Crear cuenta
        </h1>
        <p class="text-slate-500 text-sm mt-1">Únete a GuauMatch hoy mismo</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-5">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
            <input v-model="form.firstName" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Tu nombre">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Apellido</label>
            <input v-model="form.lastName" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Tu apellido">
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Correo electrónico</label>
          <input v-model="form.email" type="email" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="correo@ejemplo.com">
        </div>
        
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
          <input v-model="form.password" type="password" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Mínimo 6 caracteres">
        </div>

        <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <p class="text-red-700 text-sm font-medium">{{ errorMsg }}</p>
        </div>

        <button type="submit" :disabled="isLoading" class="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2">
          <span v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          {{ isLoading ? 'Creando cuenta...' : 'Registrarse' }}
        </button>
      </form>

      <p class="text-center text-sm text-slate-500 mt-6">
        ¿Ya tienes cuenta? 
        <router-link to="/login" class="text-emerald-600 font-medium hover:underline">Inicia sesión aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: ''
})

const isLoading = ref(false)
const errorMsg = ref('')

const handleRegister = async () => {
  try {
    isLoading.value = true
    errorMsg.value = ''
    await authStore.register(form.email, form.password, form.firstName, form.lastName)
    // Tras registrar a la persona, pasamos al formulario del perro
    router.push('/register-dog')
  } catch (error) {
    errorMsg.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>