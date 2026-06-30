<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      
      <div class="text-center mb-8 flex flex-col items-center">
        <div class="h-16 w-16 bg-emerald-50 rounded-2xl p-3 flex items-center justify-center mb-4 shadow-sm border border-emerald-100">
          <img src="/logo.svg" alt="Logo GuauMatch" class="h-full w-full object-contain" />
        </div>
        
        <h1 class="text-3xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent tracking-tight font-poppins pb-1">
          Nueva contraseña
        </h1>
        <p class="text-slate-500 mt-2 text-sm">Crea una nueva contraseña para tu cuenta.</p>
      </div>

      <form v-if="!successMsg" @submit.prevent="handleUpdate" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nueva contraseña</label>
          <input v-model="newPassword" type="password" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm" placeholder="Mínimo 6 caracteres">
        </div>

        <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <p class="text-red-700 text-sm font-medium">{{ errorMsg }}</p>
        </div>

        <button type="submit" :disabled="isLoading" class="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 mt-6">
          <span v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          {{ isLoading ? 'Guardando...' : 'Actualizar contraseña' }}
        </button>
      </form>

      <div v-else class="text-center space-y-4 mt-4">
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
          <svg class="w-12 h-12 text-emerald-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          <h3 class="text-lg font-bold text-slate-800 mb-1">¡Contraseña guardada!</h3>
          <p class="text-sm text-slate-600">{{ successMsg }}</p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase' // IMPORTANTE: Importamos Supabase directamente

const router = useRouter()

const newPassword = ref('')
const isLoading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const handleUpdate = async () => {
  try {
    isLoading.value = true
    errorMsg.value = ''
    
    // 1. Hablamos directamente con Supabase (aislando el proceso de Pinia)
    const { error } = await supabase.auth.updateUser({
      password: newPassword.value
    })
    
    if (error) throw error
    
    // 2. Si no hay error, mostramos la interfaz verde de éxito
    successMsg.value = 'Redirigiendo al login para que inicies sesión...'
    
    // 3. Forzamos el cierre de la sesión temporal directamente con Supabase
    await supabase.auth.signOut()
    
    // 4. Tras 1.5 segundos, lo mandamos al login
    setTimeout(() => {
      router.push('/login')
    }, 1500)
    
  } catch (error) {
    errorMsg.value = error.message || "Ocurrió un error al actualizar la contraseña."
  } finally {
    isLoading.value = false
  }
}
</script>