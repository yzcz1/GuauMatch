import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../supabase'
import { useAuthStore } from './auth'

export const useMapStore = defineStore('map', () => {
  const spots = ref([])
  const isLoading = ref(false)

  // Carga todos los lugares y calcula sus votos
  async function fetchSpots() {
    isLoading.value = true
    try {
      const { data, error } = await supabase
        .from('pet_spots')
        .select(`
          *,
          profiles:created_by (first_name, last_name),
          spot_votes (vote_type, user_id)
        `)
      
      if (error) throw error

      // Procesamos los votos para tener la puntuación final
      spots.value = data.map(spot => {
        const upvotes = spot.spot_votes.filter(v => v.vote_type === 'upvote').length
        const reports = spot.spot_votes.filter(v => v.vote_type === 'report').length
        return {
          ...spot,
          score: upvotes - reports,
          total_votes: spot.spot_votes.length
        }
      })
    } catch (error) {
      console.error('[STORE MAPA] Error obteniendo lugares:', error)
    } finally {
      isLoading.value = false
    }
  }

  // Añade un nuevo lugar al mapa
  async function addSpot(spotData) {
    const authStore = useAuthStore()
    const payload = {
      ...spotData,
      created_by: authStore.user.id
    }

    const { error } = await supabase.from('pet_spots').insert([payload])
    if (error) throw error
    
    await fetchSpots() // Recargamos para ver el pin inmediatamente
  }

  // Vota positiva o negativamente un lugar
  async function voteSpot(spotId, voteType) {
    const authStore = useAuthStore()
    const userId = authStore.user.id

    try {
      // Mirar si el usuario ya había votado en este lugar
      const { data: existingVote } = await supabase
        .from('spot_votes')
        .select('*')
        .eq('spot_id', spotId)
        .eq('user_id', userId)
        .single()

      if (existingVote) {
        if (existingVote.vote_type === voteType) return // Ya tenía este voto
        // Si cambia de opinión, actualizamos
        await supabase.from('spot_votes').update({ vote_type: voteType }).eq('id', existingVote.id)
      } else {
        // Voto nuevo
        await supabase.from('spot_votes').insert([{ spot_id: spotId, user_id: userId, vote_type: voteType }])
      }
      
      await fetchSpots() // Recargamos para ver los nuevos puntos
    } catch (error) {
      console.error('[STORE MAPA] Error al votar:', error)
    }
  }

  return { spots, isLoading, fetchSpots, addSpot, voteSpot }
})