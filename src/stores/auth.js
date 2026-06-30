import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../supabase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const profile = ref(null)
  const myDogs = ref([])
  const currentDogVaccinations = ref([]) // <--- NUEVO: Para el pasaporte
  const loading = ref(true)

  async function initializeAuth() {
    console.log('[STORE] Inicializando autenticación...')
    loading.value = true
    const { data: { session } } = await supabase.auth.getSession()
    user.value = session?.user ?? null
    
    if (user.value) {
      await fetchProfile()
      await fetchMyDogs()
    }
    loading.value = false

    supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log('[STORE] Cambio de estado de auth:', _event)
      user.value = session?.user ?? null
      if (session?.user) {
        await fetchProfile()
        await fetchMyDogs()
      } else {
        profile.value = null
        myDogs.value = []
        currentDogVaccinations.value = []
      }
      loading.value = false
    })
  }

  async function fetchProfile() {
    if (!user.value) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.value.id).single()
    if (data) profile.value = data
  }

  async function fetchMyDogs() {
    if (!user.value) return
    const { data } = await supabase.from('dogs').select('*').eq('owner_id', user.value.id).order('created_at', { ascending: true })
    if (data) myDogs.value = data
  }

  async function register(email, password, firstName, lastName) {
    const { data, error } = await supabase.auth.signUp({
      email, password, options: { data: { first_name: firstName, last_name: lastName } }
    })
    if (error) throw error
    user.value = data.user 
    return data
  }

  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    
    user.value = data.user
    await fetchProfile()
    await fetchMyDogs()

    if (myDogs.value.length === 0) throw new Error("NO_DOG_FOUND")
    return data
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    user.value = null
    profile.value = null
    myDogs.value = []
    currentDogVaccinations.value = []
  }

  async function resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw error
  }

  // ==========================================
  // CRUD HUMANO (BLINDADO)
  // ==========================================
  async function updateProfile(updates) {
    const payload = JSON.parse(JSON.stringify(updates))
    const { data, error } = await supabase.from('profiles').update(payload).eq('id', user.value.id).select()
    if (error) throw error
    if (data && data.length > 0) profile.value = data[0]
  }

  async function uploadAvatar(file) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.value.id}-${Math.random()}.${fileExt}`
    const filePath = `public/${fileName}`

    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file)
    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
    const oldPath = profile.value?.avatar_url ? profile.value.avatar_url.split('/avatars/')[1] : null

    await updateProfile({ avatar_url: data.publicUrl })
    if (oldPath) supabase.storage.from('avatars').remove([oldPath]).catch(() => {})
  }

  async function removeAvatar() {
    const oldPath = profile.value?.avatar_url ? profile.value.avatar_url.split('/avatars/')[1] : null
    await updateProfile({ avatar_url: null })
    if (oldPath) supabase.storage.from('avatars').remove([oldPath]).catch(() => {})
  }

  // ==========================================
  // CRUD MASCOTAS (BLINDADO)
  // ==========================================
  async function registerDog(dogData) {
    const payload = JSON.parse(JSON.stringify({ ...dogData, owner_id: user.value.id }))
    delete payload.id

    const { data, error } = await supabase.from('dogs').insert([payload]).select().single()
    if (error) throw error
    if (data) myDogs.value.push(data)
    return data
  }

  async function updateDog(dogId, updates) {
    const payload = JSON.parse(JSON.stringify(updates))
    delete payload.id 

    const { data, error } = await supabase.from('dogs').update(payload).eq('id', dogId).select()
    if (error) throw error
    if (data && data.length > 0) {
      const index = myDogs.value.findIndex(d => d.id === dogId)
      if (index !== -1) myDogs.value[index] = data[0]
    }
  }

  async function uploadDogPhoto(dogId, file) {
    const fileExt = file.name.split('.').pop()
    const fileName = `dog-${dogId}-${Math.random()}.${fileExt}`
    const filePath = `public/${fileName}`

    const { error } = await supabase.storage.from('dog_avatars').upload(filePath, file)
    if (error) throw error

    const { data } = supabase.storage.from('dog_avatars').getPublicUrl(filePath)
    const dog = myDogs.value.find(d => d.id === dogId)
    let newPhotosArray = [data.publicUrl]
    const oldPhoto = dog?.photos && dog.photos.length > 0 ? dog.photos[0] : null

    await updateDog(dogId, { photos: newPhotosArray })

    if (oldPhoto) {
      const oldPath = oldPhoto.split('/dog_avatars/')[1]
      if (oldPath) supabase.storage.from('dog_avatars').remove([oldPath]).catch(() => {})
    }
  }

  async function deleteDog(dogId) {
    myDogs.value = myDogs.value.filter(d => d.id !== dogId)
    const { error } = await supabase.from('dogs').delete().eq('id', dogId)
    if (error) throw error
  }

  // ==========================================
  // CRUD PASAPORTE SANITARIO (SÚPER BLINDADO)
  // ==========================================
  async function fetchVaccinations(dogId) {
    console.log(`[STORE] Obteniendo historial médico del perro ${dogId}...`)
    const { data, error } = await supabase.from('vaccinations').select('*').eq('dog_id', dogId).order('application_date', { ascending: false })
    if (error) {
      console.error('[STORE] Error al obtener historial:', error)
      throw error
    }
    currentDogVaccinations.value = data || []
  }

  async function addMedicalRecord(recordData) {
    console.log('[STORE] Preparando datos médicos:', recordData)
    
    // 1. Destruimos reactividad Proxy
    const payload = JSON.parse(JSON.stringify(recordData))
    delete payload.id

    // 2. FORMATEO ESTRICTO: Supabase odia las fechas con texto vacío ("").
    // Si no hay fecha, mandamos un 'null' real de base de datos.
    if (!payload.next_dose_date || payload.next_dose_date.trim() === '') {
      payload.next_dose_date = null
    }
    if (!payload.notes || payload.notes.trim() === '') {
      payload.notes = null
    }

    console.log('[STORE] Payload limpio enviándose a BD:', payload)

    const { data, error } = await supabase.from('vaccinations').insert([payload]).select().single()
    
    if (error) {
      console.error('[STORE] Error de SQL en el Pasaporte:', error)
      throw error
    }
    
    if (data) {
      console.log('[STORE] Registro médico guardado con éxito.')
      currentDogVaccinations.value.unshift(data)
      currentDogVaccinations.value.sort((a,b) => new Date(b.application_date) - new Date(a.application_date))
    }
    return data
  }

  async function deleteMedicalRecord(recordId) {
    currentDogVaccinations.value = currentDogVaccinations.value.filter(r => r.id !== recordId)
    const { error } = await supabase.from('vaccinations').delete().eq('id', recordId)
    if (error) throw error
  }

  // ==========================================
  // BAJA DE USUARIO (ELIMINAR CUENTA)
  // ==========================================
  async function deleteAccount() {
    console.log('[STORE] Iniciando proceso de BAJA DE USUARIO...')

    for (const dog of myDogs.value) {
      if (dog.photos && dog.photos.length > 0) {
        const oldPath = dog.photos[0].split('/dog_avatars/')[1]
        if (oldPath) await supabase.storage.from('dog_avatars').remove([oldPath]).catch(() => {})
      }
    }

    if (profile.value?.avatar_url) {
      const oldPath = profile.value.avatar_url.split('/avatars/')[1]
      if (oldPath) await supabase.storage.from('avatars').remove([oldPath]).catch(() => {})
    }

    const { error } = await supabase.rpc('delete_user')
    if (error) throw error

    await supabase.auth.signOut()
    user.value = null
    profile.value = null
    myDogs.value = []
    currentDogVaccinations.value = []
  }

  return { 
    user, profile, myDogs, currentDogVaccinations, loading, 
    initializeAuth, register, registerDog, login, logout, resetPassword,
    updateProfile, uploadAvatar, removeAvatar,
    updateDog, uploadDogPhoto, deleteDog,
    fetchVaccinations, addMedicalRecord, deleteMedicalRecord,
    deleteAccount
  }
})