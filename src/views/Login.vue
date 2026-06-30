<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div 
      :class="['w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8 transition-transform', { 'shake-animation': shakeClass }]"
    >
      
      <div class="text-center mb-8 flex flex-col items-center">
        <div class="h-16 w-16 bg-emerald-50 rounded-2xl p-3 flex items-center justify-center mb-4 shadow-sm border border-emerald-100">
          <img src="/logo.svg" alt="Logo GuauMatch" class="h-full w-full object-contain" />
        </div>
        
        <h1 class="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent tracking-tight font-poppins pb-1">
          GuauMatch
        </h1>
        <p class="text-slate-500 mt-2">Bienvenido de nuevo a tu comunidad</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Correo electrónico</label>
          <input v-model="email" type="email" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="correo@ejemplo.com">
        </div>
        
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
          <input v-model="password" type="password" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="••••••••">
        </div>

        <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <p class="text-red-700 text-sm font-medium">{{ errorMsg }}</p>
        </div>

        <button type="submit" :disabled="isLoading" class="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 mt-6">
          <span v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          {{ isLoading ? 'Entrando...' : 'Iniciar Sesión' }}
        </button>
      </form>

      <div class="mt-6 text-center space-y-2">
        
        <router-link to="/forgot-password" class="block text-sm text-slate-500 hover:text-emerald-600 transition-colors">
          ¿Has olvidado tu contraseña?
        </router-link>
        <p class="text-sm text-slate-500">
          ¿No tienes cuenta? 
          <router-link to="/register" class="text-emerald-600 font-medium hover:underline">Regístrate</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMsg = ref('')

// Variable reactiva para controlar la animación
const shakeClass = ref(false)

// Función para disparar el temblor (dura 500ms)
const triggerShake = () => {
  shakeClass.value = true
  setTimeout(() => {
    shakeClass.value = false
  }, 500)
}

const handleLogin = async () => {
  try {
    isLoading.value = true
    errorMsg.value = ''
    await authStore.login(email.value, password.value)
    router.push('/home')
  } catch (error) {
    // Si hay un error, hacemos temblar la caja
    triggerShake()
    
    if (error.message === "NO_DOG_FOUND") {
      errorMsg.value = "No tienes ninguna mascota asociada. Por favor, registra a tu perro para poder entrar."
      // Le mandamos a registrar su perro
      setTimeout(() => {
        router.push('/register-dog')
      }, 2500)
    } else {
      errorMsg.value = "Credenciales incorrectas. Verifica tu correo y contraseña."
      password.value = '' // Borramos la contraseña por comodidad del usuario
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Definimos la animación clave tal y como la tenías en TrendyShop */
.shake-animation {
  animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
}

@keyframes shake {
  10%, 90% { transform: translate3d(-2px, 0, 0); }
  20%, 80% { transform: translate3d(4px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-6px, 0, 0); }
  40%, 60% { transform: translate3d(6px, 0, 0); }
}
</style>