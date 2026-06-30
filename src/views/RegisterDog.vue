<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6 py-12">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      
      <div class="text-center mb-8 flex flex-col items-center">
        <div class="h-12 w-12 bg-emerald-50 rounded-xl p-2 flex items-center justify-center mb-3 shadow-sm border border-emerald-100">
          <span class="text-2xl">🐕</span>
        </div>
        <h1 class="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent font-poppins pb-1">
          Registra a tu peludo
        </h1>
        <p class="text-slate-500 text-sm mt-1">Es necesario tener una mascota para entrar a GuauMatch</p>
      </div>

      <form @submit.prevent="handleDogRegister" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nombre del perro</label>
          <input v-model="form.name" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Ej. Toby">
        </div>
        
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Raza</label>
          <input v-model="form.breed" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Ej. Golden Retriever">
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Sexo</label>
            <select v-model="form.gender" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm">
              <option value="" disabled>Selecciona</option>
              <option value="male">Macho</option>
              <option value="female">Hembra</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Tamaño</label>
            <select v-model="form.size" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm">
              <option value="" disabled>Selecciona</option>
              <option value="small">Pequeño</option>
              <option value="medium">Mediano</option>
              <option value="large">Grande</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nivel de energía</label>
          <select v-model="form.energy_level" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm">
            <option value="" disabled>Selecciona cómo de activo es</option>
            <option value="low">Bajo (Tranquilo)</option>
            <option value="moderate">Moderado (Paseos normales)</option>
            <option value="high">Alto (Muy activo/Deportista)</option>
          </select>
        </div>

        <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <p class="text-red-700 text-sm font-medium">{{ errorMsg }}</p>
        </div>

        <button type="submit" :disabled="isLoading" class="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 mt-6">
          <span v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          {{ isLoading ? 'Guardando mascota...' : 'Finalizar registro' }}
        </button>
      </form>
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
  name: '',
  breed: '',
  gender: '',
  size: '',
  energy_level: ''
})

const isLoading = ref(false)
const errorMsg = ref('')

const handleDogRegister = async () => {
  try {
    isLoading.value = true
    errorMsg.value = ''
    
    // Guardamos el perro
    await authStore.registerDog(form)
    
    alert('¡Mascota registrada con éxito! Ya puedes iniciar sesión.')
    
    // Cerramos sesión para cumplir el requisito de hacer login manual
    await authStore.logout()
    router.push('/login')
    
  } catch (error) {
    errorMsg.value = error.message || "Error al registrar la mascota."
  } finally {
    isLoading.value = false
  }
}
</script>