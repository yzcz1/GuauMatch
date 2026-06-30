import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../supabase'
import { useAuthStore } from './auth'

export const useMatchStore = defineStore('match', () => {
  const candidates = ref([])
  const isLoading = ref(false)
  const activeDogId = ref(null) 

  // NUEVO: Estado centralizado para los filtros
  const currentFilters = ref({
    gender: 'any', // 'male', 'female', 'any'
    size: 'any',   // 'small', 'medium', 'large', 'any'
    energy: 'any'  // 'low', 'moderate', 'high', 'any'
  })

  async function loadCandidates(myDogId) {
    isLoading.value = true
    activeDogId.value = myDogId
    const authStore = useAuthStore()

    try {
      // 1. Obtener los IDs de los perros que ya has evaluado
      const { data: swipedData } = await supabase
        .from('swipes')
        .select('target_dog_id')
        .eq('swiper_dog_id', myDogId)

      const swipedIds = swipedData ? swipedData.map(s => s.target_dog_id) : []

      // 2. Buscar perros que NO sean tuyos y traer su historial médico
      let query = supabase
        .from('dogs')
        .select('*, vaccinations(next_dose_date)')
        .neq('owner_id', authStore.user.id)

      // 3. Excluir los que ya hemos evaluado
      if (swipedIds.length > 0) {
        query = query.not('id', 'in', `(${swipedIds.join(',')})`)
      }

      // 4. APLICAR FILTROS INTELIGENTES
      if (currentFilters.value.gender !== 'any') {
        query = query.eq('gender', currentFilters.value.gender)
      }
      if (currentFilters.value.size !== 'any') {
        query = query.eq('size', currentFilters.value.size)
      }
      if (currentFilters.value.energy !== 'any') {
        query = query.eq('energy_level', currentFilters.value.energy)
      }

      // Traemos un lote de candidatos limitados a 10
      const { data, error } = await query.limit(10)
      
      if (error) throw error
      if (data) {
        candidates.value = data
      }
    } catch (error) {
      console.error('[STORE] Error cargando candidatos:', error)
    } finally {
      isLoading.value = false
    }
  }

  async function registerSwipe(targetDogId, type) {
    if (!activeDogId.value) return false

    const targetDog = candidates.value.find(c => c.id === targetDogId)
    const targetOwnerId = targetDog ? targetDog.owner_id : null

    // Actualización optimista: quitamos la tarjeta de la pantalla inmediatamente
    candidates.value = candidates.value.filter(c => c.id !== targetDogId)

    try {
      await supabase.from('swipes').insert([{
        swiper_dog_id: activeDogId.value,
        target_dog_id: targetDogId,
        type: type 
      }])

      if (type === 'like' && targetOwnerId) {
        const { data } = await supabase
          .from('swipes')
          .select('id')
          .eq('swiper_dog_id', targetDogId)
          .eq('target_dog_id', activeDogId.value)
          .eq('type', 'like')
          .single()

        if (data) {
          console.log('¡MATCH ENCONTRADO! Creando sala de chat...')
          const authStore = useAuthStore()
          await supabase.rpc('get_or_create_chat_room', { 
            user1_id: authStore.user.id, 
            user2_id: targetOwnerId 
          })
          return true 
        }
      }
      return false
    } catch (error) {
      console.error('[STORE] Error registrando swipe:', error)
      return false
    }
  }

  return { candidates, isLoading, activeDogId, currentFilters, loadCandidates, registerSwipe }
})