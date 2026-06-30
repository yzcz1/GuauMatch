<template>
  <div class="h-[calc(100dvh-9rem)] flex flex-col items-center bg-slate-50 overflow-hidden w-full relative">
    
    <div class="w-full px-4 pt-4 pb-2 z-20 shrink-0 flex gap-2">
      <div v-if="authStore.myDogs.length > 0" class="flex-1 bg-white rounded-full px-4 py-2.5 shadow-sm border border-slate-200 flex items-center justify-between gap-3">
        <span class="text-sm font-medium text-slate-500 whitespace-nowrap">Buscando para:</span>
        <select v-model="matchStore.activeDogId" @change="fetchNewCandidates" class="w-full bg-transparent text-emerald-600 font-bold outline-none cursor-pointer text-right appearance-none truncate">
          <option v-for="dog in authStore.myDogs" :key="dog.id" :value="dog.id" class="text-slate-800">
            🐶 {{ dog.name }}
          </option>
        </select>
        <svg class="w-4 h-4 text-emerald-600 pointer-events-none shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
      </div>
      <div v-else class="flex-1 text-center bg-red-50 text-red-500 rounded-full px-4 py-2 text-sm font-medium border border-red-100">
        Registra una mascota para empezar.
      </div>

      <button @click="showFiltersModal = true" class="w-11 h-11 bg-white rounded-full shadow-sm border border-slate-200 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:border-emerald-200 transition-colors shrink-0 relative">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
        <span v-if="hasActiveFilters" class="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
      </button>
    </div>

    <div class="flex-1 w-full p-4 pb-6 flex flex-col justify-center relative min-h-0">
      
      <div v-if="matchStore.isLoading" class="absolute inset-0 flex flex-col items-center justify-center z-10">
        <div class="relative w-20 h-20 flex items-center justify-center mb-4">
          <span class="absolute inset-0 border-4 border-emerald-100 rounded-full"></span>
          <span class="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></span>
          <span class="text-2xl">🐾</span>
        </div>
        <p class="text-slate-500 font-medium animate-pulse">Buscando peludos...</p>
      </div>

      <div v-else-if="matchStore.candidates.length === 0" class="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-10">
        <div class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
          <span class="text-5xl opacity-50">🏜️</span>
        </div>
        <h3 class="text-2xl font-bold text-slate-800 mb-2 font-poppins">¡Vaya desierto!</h3>
        <p v-if="hasActiveFilters" class="text-slate-500 mb-8 max-w-[250px]">No hay peludos que cumplan todos tus filtros. Prueba a ser menos exigente.</p>
        <p v-else class="text-slate-500 mb-8 max-w-[250px]">Has visto a todos los peludos de tu zona. ¡Vuelve más tarde!</p>
        
        <div class="flex gap-3">
          <button v-if="hasActiveFilters" @click="clearFiltersAndFetch" class="px-6 py-3.5 bg-slate-200 text-slate-700 rounded-full font-bold hover:bg-slate-300 transition-colors">
            Limpiar Filtros
          </button>
          <button @click="fetchNewCandidates" class="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full font-bold shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform">
            Buscar de nuevo
          </button>
        </div>
      </div>

      <div v-else class="relative w-full h-full bg-slate-800 rounded-[2rem] overflow-hidden shadow-2xl transition-transform duration-300">
        
        <div v-if="currentDogImages.length > 1" class="absolute top-0 left-0 w-full flex gap-1.5 p-4 z-20">
          <div v-for="(img, idx) in currentDogImages" :key="idx" 
               class="h-1 flex-1 rounded-full transition-all duration-300 shadow-sm"
               :class="idx === currentImageIndex ? 'bg-white shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'bg-white/40'">
          </div>
        </div>

        <img :src="currentDogImages[currentImageIndex]" alt="Foto del perro" class="absolute inset-0 w-full h-full object-cover select-none pointer-events-none" />
        
        <div class="absolute inset-0 flex z-10">
          <div @click="prevImage" class="w-1/2 h-full cursor-pointer"></div>
          <div @click="nextImage" class="w-1/2 h-full cursor-pointer"></div>
        </div>

        <div class="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent z-10 pointer-events-none"></div>

        <div class="absolute bottom-0 left-0 w-full p-6 pt-12 z-20 text-white pointer-events-none">
          <div class="flex items-end justify-between mb-3">
            <div>
              <h2 class="text-3xl font-extrabold tracking-tight drop-shadow-md flex items-center gap-2">
                {{ currentCandidate.name }} 
                <span class="text-2xl font-medium text-slate-200">{{ calculateAge(currentCandidate.birthday) }}</span>
              </h2>
              <p class="text-emerald-400 font-medium text-lg drop-shadow-sm">{{ currentCandidate.breed }}</p>
            </div>
          </div>
          
          <div class="flex flex-wrap gap-2 mt-3 mb-20">
            <span v-if="healthBadge" class="px-3.5 py-1.5 bg-emerald-500/30 text-emerald-100 backdrop-blur-md rounded-full text-xs font-bold border border-emerald-400/50 shadow-sm flex items-center gap-1">
              {{ healthBadge }}
            </span>

            <span class="px-3.5 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-xs font-semibold border border-white/10 shadow-sm flex items-center gap-1">
              {{ currentCandidate.gender === 'male' ? '♂️ Macho' : '♀️ Hembra' }}
            </span>
            <span class="px-3.5 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-xs font-semibold border border-white/10 shadow-sm">
              📏 {{ formatSize(currentCandidate.size) }}
            </span>
            <span class="px-3.5 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-xs font-semibold border border-white/10 shadow-sm">
              ⚡ {{ formatEnergy(currentCandidate.energy_level) }}
            </span>
          </div>
        </div>

        <div class="absolute bottom-6 left-0 w-full flex justify-center items-center gap-8 z-30">
          <button @click="handleSwipe('dislike')" class="w-16 h-16 bg-white rounded-full flex items-center justify-center text-red-500 shadow-[0_10px_25px_-5px_rgba(239,68,68,0.4)] hover:scale-110 active:scale-95 transition-all duration-200">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
          <button @click="handleSwipe('like')" class="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-[0_10px_25px_-5px_rgba(16,185,129,0.5)] hover:scale-110 active:scale-95 transition-all duration-200">
            <svg class="w-10 h-10 mt-1" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>
          </button>
        </div>
      </div>

    </div>

    <div v-if="showFiltersModal" class="fixed inset-0 bg-slate-900/60 z-[100] flex flex-col justify-end" @click.self="showFiltersModal = false">
      <div class="bg-white w-full max-w-md mx-auto rounded-t-3xl shadow-2xl animate-[slideUp_0.3s_ease-out] flex flex-col max-h-[85vh]">
        
        <div class="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 class="font-extrabold text-xl text-slate-800 font-poppins">Filtros de Búsqueda</h3>
          <button @click="showFiltersModal = false" class="bg-slate-100 text-slate-500 hover:bg-slate-200 p-2 rounded-full transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        
        <div class="p-6 overflow-y-auto space-y-8 flex-1 bg-slate-50">
          
          <div>
            <h4 class="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Sexo</h4>
            <div class="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
              <button @click="matchStore.currentFilters.gender = 'any'" :class="matchStore.currentFilters.gender === 'any' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-500 hover:bg-slate-50'" class="flex-1 py-2.5 rounded-xl text-sm transition-colors">Cualquiera</button>
              <button @click="matchStore.currentFilters.gender = 'male'" :class="matchStore.currentFilters.gender === 'male' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-500 hover:bg-slate-50'" class="flex-1 py-2.5 rounded-xl text-sm transition-colors">Macho</button>
              <button @click="matchStore.currentFilters.gender = 'female'" :class="matchStore.currentFilters.gender === 'female' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-500 hover:bg-slate-50'" class="flex-1 py-2.5 rounded-xl text-sm transition-colors">Hembra</button>
            </div>
          </div>

          <div>
            <h4 class="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Tamaño del Perro</h4>
            <div class="grid grid-cols-2 gap-2">
              <button @click="matchStore.currentFilters.size = 'any'" :class="matchStore.currentFilters.size === 'any' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Cualquiera</button>
              <button @click="matchStore.currentFilters.size = 'small'" :class="matchStore.currentFilters.size === 'small' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Pequeño</button>
              <button @click="matchStore.currentFilters.size = 'medium'" :class="matchStore.currentFilters.size === 'medium' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Mediano</button>
              <button @click="matchStore.currentFilters.size = 'large'" :class="matchStore.currentFilters.size === 'large' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Grande</button>
            </div>
          </div>

          <div>
            <h4 class="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Nivel de Energía</h4>
            <div class="grid grid-cols-2 gap-2">
              <button @click="matchStore.currentFilters.energy = 'any'" :class="matchStore.currentFilters.energy === 'any' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Cualquiera</button>
              <button @click="matchStore.currentFilters.energy = 'low'" :class="matchStore.currentFilters.energy === 'low' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Bajo</button>
              <button @click="matchStore.currentFilters.energy = 'moderate'" :class="matchStore.currentFilters.energy === 'moderate' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Medio</button>
              <button @click="matchStore.currentFilters.energy = 'high'" :class="matchStore.currentFilters.energy === 'high' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'" class="py-3 px-4 rounded-xl text-sm font-medium border shadow-sm transition-colors">Alto</button>
            </div>
          </div>
          
        </div>

        <div class="p-4 bg-white border-t border-slate-200 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] shrink-0">
          <button @click="applyFilters" class="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20">
            Aplicar y Buscar
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useMatchStore } from '../stores/match'

const authStore = useAuthStore()
const matchStore = useMatchStore()

const currentImageIndex = ref(0)
const showFiltersModal = ref(false)

// Saber si el usuario ha tocado algún filtro
const hasActiveFilters = computed(() => {
  return matchStore.currentFilters.gender !== 'any' || 
         matchStore.currentFilters.size !== 'any' || 
         matchStore.currentFilters.energy !== 'any'
})

const currentCandidate = computed(() => {
  return matchStore.candidates.length > 0 ? matchStore.candidates[0] : null
})

const currentDogImages = computed(() => {
  if (!currentCandidate.value || !currentCandidate.value.photos || currentCandidate.value.photos.length === 0) {
    return ['https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=800&auto=format&fit=crop'] 
  }
  return currentCandidate.value.photos
})

const healthBadge = computed(() => {
  const dog = currentCandidate.value
  if (!dog || !dog.vaccinations || dog.vaccinations.length === 0) return null
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const hasExpired = dog.vaccinations.some(v => v.next_dose_date && new Date(v.next_dose_date) < today)

  if (hasExpired) return null 
  return '🛡️ Pasaporte al día'
})

onMounted(() => {
  if (authStore.myDogs && authStore.myDogs.length > 0) {
    matchStore.activeDogId = authStore.myDogs[0].id
    fetchNewCandidates()
  }
})

const fetchNewCandidates = () => {
  currentImageIndex.value = 0 
  if (matchStore.activeDogId) {
    matchStore.loadCandidates(matchStore.activeDogId)
  }
}

const applyFilters = () => {
  showFiltersModal.value = false
  fetchNewCandidates()
}

const clearFiltersAndFetch = () => {
  matchStore.currentFilters.gender = 'any'
  matchStore.currentFilters.size = 'any'
  matchStore.currentFilters.energy = 'any'
  fetchNewCandidates()
}

const prevImage = () => {
  if (currentImageIndex.value > 0) currentImageIndex.value--
}

const nextImage = () => {
  if (currentImageIndex.value < currentDogImages.value.length - 1) currentImageIndex.value++
}

const handleSwipe = async (type) => {
  if (!currentCandidate.value) return
  const targetId = currentCandidate.value.id
  currentImageIndex.value = 0 

  const isMatch = await matchStore.registerSwipe(targetId, type)
  if (isMatch) alert("¡TIENES UN MATCH! 🎉 Revisa tus mensajes.")
}

const calculateAge = (birthday) => {
  if (!birthday) return ''
  const diff = Date.now() - new Date(birthday).getTime()
  const ageDate = new Date(diff)
  const years = Math.abs(ageDate.getUTCFullYear() - 1970)
  return years === 0 ? 'Cachorro' : `${years} años`
}

const formatSize = (size) => {
  const sizes = { small: 'Pequeño', medium: 'Mediano', large: 'Grande' }
  return sizes[size] || size
}
const formatEnergy = (energy) => {
  const energies = { low: 'Bajo', moderate: 'Medio', high: 'Alto' }
  return energies[energy] || energy
}
</script>

<style scoped>
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
</style>