<template>
  <div class="h-[calc(100dvh-4rem)] flex flex-col relative bg-slate-100 overflow-hidden">
    
    <div class="absolute top-4 left-4 right-4 z-[400]">
      <div class="bg-white rounded-full shadow-lg flex items-center px-4 py-3 border border-slate-200">
        <svg class="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        <span class="ml-3 text-sm text-slate-500 font-medium">Explora lugares Pet-Friendly...</span>
      </div>
    </div>

    <div id="map-container" class="w-full h-full z-0"></div>

    <div class="absolute bottom-6 right-4 flex flex-col gap-3 z-[400]">
      <button @click="centerOnMe" class="w-12 h-12 bg-white text-slate-700 rounded-full shadow-lg flex items-center justify-center border border-slate-200 hover:bg-slate-50 transition-colors">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
      </button>
      
      <button @click="startAddingSpot" class="w-14 h-14 bg-emerald-600 text-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg>
      </button>
    </div>

    <div v-if="isSelectingLocation" class="absolute inset-0 z-[500] pointer-events-none flex flex-col">
      <div class="bg-slate-900/80 text-white text-center py-4 font-medium pointer-events-auto">
        Mueve el mapa para apuntar al lugar exacto
      </div>
      <div class="flex-1 flex items-center justify-center">
        <div class="w-8 h-8 rounded-full border-4 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center justify-center animate-bounce">
          <div class="w-2 h-2 bg-emerald-500 rounded-full"></div>
        </div>
      </div>
      <div class="p-6 pointer-events-auto flex gap-3">
        <button @click="isSelectingLocation = false" class="flex-1 bg-white text-slate-700 py-3.5 rounded-2xl font-bold shadow-lg">Cancelar</button>
        <button @click="confirmLocation" class="flex-1 bg-emerald-600 text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-500/30">Confirmar aquí</button>
      </div>
    </div>

    <div v-if="showAddModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-[600] p-4 animate-[fadeIn_0.2s]">
      <div class="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
        <h2 class="text-xl font-bold text-slate-800 mb-5 font-poppins">Nuevo Lugar Pet-Friendly</h2>
        <form @submit.prevent="saveSpot" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre del lugar</label>
            <input v-model="newSpotForm.title" type="text" placeholder="Ej: Parque del Retiro..." required class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">¿Qué tipo de lugar es?</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" v-for="cat in categories" :key="cat.value" @click="newSpotForm.category = cat.value" 
                      :class="newSpotForm.category === cat.value ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'"
                      class="border rounded-xl p-2 text-center transition-colors flex flex-col items-center justify-center gap-1">
                <span class="text-xl">{{ cat.icon }}</span>
                <span class="text-[10px] font-bold">{{ cat.label }}</span>
              </button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1 mt-2">Descripción (Opcional)</label>
            <textarea v-model="newSpotForm.description" rows="2" placeholder="Tienen bebederos, dejan entrar dentro..." class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"></textarea>
          </div>
          
          <div class="flex gap-3 mt-6">
            <button type="button" @click="showAddModal = false" class="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" :disabled="mapStore.isLoading" class="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 shadow-lg shadow-emerald-500/20">
              <span v-if="mapStore.isLoading" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              Añadir
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="selectedSpot" class="absolute bottom-0 left-0 w-full z-[500] bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 animate-[slideUp_0.3s_ease-out]">
      <div class="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-5"></div>
      <button @click="selectedSpot = null" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
      
      <div class="flex items-start gap-4 mb-4">
        <div class="w-14 h-14 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-center shrink-0">
          <span class="text-3xl">{{ getCategoryIcon(selectedSpot.category) }}</span>
        </div>
        <div>
          <h3 class="text-xl font-extrabold text-slate-800 leading-tight">{{ selectedSpot.title }}</h3>
          <p class="text-xs text-slate-500 font-medium mt-1">Añadido por {{ selectedSpot.profiles?.first_name || 'Alguien' }}</p>
        </div>
      </div>
      
      <p class="text-sm text-slate-600 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
        {{ selectedSpot.description || 'Sin descripción adicional.' }}
      </p>

      <div class="flex gap-3">
        <button @click="handleVote('upvote')" class="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all" :class="selectedSpot.score > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'">
          👍 Recomendable ({{ selectedSpot.score }})
        </button>
        <button @click="handleVote('report')" class="flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border bg-white border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all">
          🚩 Reportar
        </button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, reactive, watch, nextTick } from 'vue'
import { useMapStore } from '../stores/map'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

const mapStore = useMapStore()

// Estado del mapa
let mapInstance = null
let markersLayer = null

// Estados UI
const isSelectingLocation = ref(false)
const showAddModal = ref(false)
const selectedSpot = ref(null)
const selectedCoords = ref(null)

const categories = [
  { value: 'park', label: 'Parque', icon: '🌳' },
  { value: 'restaurant', label: 'Restaurante', icon: '🍽️' },
  { value: 'cafe', label: 'Cafetería', icon: '☕' },
  { value: 'beach', label: 'Playa', icon: '🏖️' },
  { value: 'route', label: 'Ruta', icon: '🥾' },
  { value: 'other', label: 'Otro', icon: '📍' }
]

const newSpotForm = reactive({ title: '', description: '', category: 'park' })

onMounted(async () => {
  initMap()
  await mapStore.fetchSpots()
})

const initMap = () => {
  // Inicializamos el mapa centrado en España por defecto
  mapInstance = L.map('map-container', { zoomControl: false }).setView([40.4168, -3.7038], 6)
  
  // Capa base moderna y clara de CartoDB (perfecta para apps)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap'
  }).addTo(mapInstance)

  markersLayer = L.layerGroup().addTo(mapInstance)

  // Pedir permiso y centrar en el usuario
  centerOnMe()
}

const centerOnMe = () => {
  mapInstance.locate({ setView: true, maxZoom: 16 })
}

// Dibujar pines cuando cambian los datos
watch(() => mapStore.spots, (newSpots) => {
  if (!markersLayer) return
  markersLayer.clearLayers()

  newSpots.forEach(spot => {
    // Usamos HTML personalizado (DivIcon) para poner el emoji como pin
    const customIcon = L.divIcon({
      html: `<div class="w-10 h-10 bg-white rounded-full shadow-lg border-2 border-emerald-500 flex items-center justify-center text-xl hover:scale-110 transition-transform">${getCategoryIcon(spot.category)}</div>`,
      className: '', // Quitamos clases por defecto de leaflet
      iconSize: [40, 40],
      iconAnchor: [20, 40] // La "punta" del icono apunta a la coordenada
    })

    const marker = L.marker([spot.latitude, spot.longitude], { icon: customIcon })
    
    // Al hacer clic, abrimos el cajón inferior
    marker.on('click', () => {
      selectedSpot.value = spot
      mapInstance.flyTo([spot.latitude, spot.longitude], 17, { duration: 0.5 })
    })

    marker.addTo(markersLayer)
  })
}, { deep: true })

const startAddingSpot = () => {
  selectedSpot.value = null // Cerramos cajón si estaba abierto
  isSelectingLocation.value = true
}

const confirmLocation = () => {
  // Obtenemos el centro exacto de la pantalla
  const center = mapInstance.getCenter()
  selectedCoords.value = { lat: center.lat, lng: center.lng }
  isSelectingLocation.value = false
  
  // Reseteamos y abrimos formulario
  newSpotForm.title = ''
  newSpotForm.description = ''
  newSpotForm.category = 'park'
  showAddModal.value = true
}

const saveSpot = async () => {
  if (!newSpotForm.title.trim() || !selectedCoords.value) return
  
  try {
    await mapStore.addSpot({
      title: newSpotForm.title,
      description: newSpotForm.description,
      category: newSpotForm.category,
      latitude: selectedCoords.value.lat,
      longitude: selectedCoords.value.lng
    })
    showAddModal.value = false
  } catch (error) {
    alert("Error al guardar el lugar.")
  }
}

const handleVote = async (type) => {
  if (!selectedSpot.value) return
  await mapStore.voteSpot(selectedSpot.value.id, type)
  // Actualizar el estado local para ver el botón cambiar
  selectedSpot.value = mapStore.spots.find(s => s.id === selectedSpot.value.id)
}

const getCategoryIcon = (categoryValue) => {
  const cat = categories.find(c => c.value === categoryValue)
  return cat ? cat.icon : '📍'
}
</script>

<style>
/* Ocultar el logo de Leaflet para diseño más limpio (Opcional pero recomendado en Apps) */
.leaflet-control-attribution { display: none !important; }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>