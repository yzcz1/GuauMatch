<template>
  <div class="bg-slate-50 min-h-[calc(100dvh-8rem)] flex flex-col relative">
    
    <div class="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-16 z-30 shadow-sm px-4 pt-4">
      <h2 class="text-2xl font-extrabold text-slate-800 font-poppins tracking-tight mb-4">Comunidad Local</h2>
      
      <div class="flex gap-4 border-b border-slate-200">
        <button @click="activeTab = 'mine'" :class="activeTab === 'mine' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'" class="pb-3 border-b-2 font-semibold transition-colors flex-1 text-center">
          Mis Manadas
        </button>
        <button @click="activeTab = 'explore'" :class="activeTab === 'explore' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'" class="pb-3 border-b-2 font-semibold transition-colors flex-1 text-center">
          Explorar
        </button>
      </div>
    </div>

    <div class="flex-1 p-4 pb-24 overflow-y-auto">
      
      <div v-if="communityStore.isLoading" class="flex justify-center mt-10">
        <span class="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full"></span>
      </div>

      <div v-else>
        <div v-if="activeTab === 'mine'" class="space-y-4">
          <div v-if="communityStore.myGroups.length === 0" class="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <span class="text-4xl mb-3 block">🐺</span>
            <p class="text-slate-600 font-medium">Aún no perteneces a ninguna manada.</p>
            <p class="text-sm text-slate-400 mt-1">Busca grupos en la pestaña Explorar.</p>
          </div>
          
          <div v-for="group in communityStore.myGroups" :key="group.id" @click="goToGroup(group.id)" class="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow relative overflow-hidden">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center shrink-0 border border-emerald-200">
              <span class="text-2xl">🐕</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-bold text-slate-800 truncate">{{ group.title }}</h3>
              <p class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                {{ group.group_members.length }} miembros
              </p>
            </div>
            <svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
          </div>
        </div>

        <div v-if="activeTab === 'explore'" class="space-y-4">
          <div v-for="group in unjoinedGroups" :key="group.id" class="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
              <span class="text-2xl">📍</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-bold text-slate-800 truncate">{{ group.title }}</h3>
              <p class="text-xs text-slate-500 mt-0.5 line-clamp-1">{{ group.biography }}</p>
              <p class="text-[10px] text-emerald-600 font-bold mt-1 bg-emerald-50 inline-block px-2 py-0.5 rounded-full">{{ group.group_members.length }} unidos</p>
            </div>
            <button @click="handleJoin(group.id)" class="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors shrink-0">
              Unirse
            </button>
          </div>
        </div>
      </div>
    </div>

    <button @click="showCreateModal = true" class="fixed bottom-20 right-4 w-14 h-14 bg-emerald-600 text-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg>
    </button>

    <div v-if="showCreateModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4" @click.self="showCreateModal = false">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <h2 class="text-xl font-bold text-slate-800 mb-4 font-poppins">Crear nueva Manada</h2>
        <form @submit.prevent="handleCreateGroup" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre de la zona o grupo</label>
            <input v-model="newGroupForm.title" type="text" placeholder="Ej: Peludos del Parque Central" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
            <textarea v-model="newGroupForm.biography" rows="3" placeholder="¿De qué va esta manada?" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"></textarea>
          </div>
          <div class="flex gap-2 mt-6">
            <button type="button" @click="showCreateModal = false" class="flex-1 bg-slate-100 text-slate-600 font-medium py-2.5 rounded-xl hover:bg-slate-200">Cancelar</button>
            <button type="submit" :disabled="isCreating" class="flex-1 bg-emerald-600 text-white font-bold py-2.5 rounded-xl flex justify-center items-center gap-2 hover:bg-emerald-700 disabled:opacity-50">
              <span v-if="isCreating" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              Crear
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useCommunityStore } from '../stores/community'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const communityStore = useCommunityStore()
const authStore = useAuthStore()

const activeTab = ref('mine')
const showCreateModal = ref(false)
const isCreating = ref(false)

const newGroupForm = reactive({ title: '', biography: '' })

onMounted(() => {
  communityStore.fetchGroups()
})

const unjoinedGroups = computed(() => {
  if (!authStore.user) return []
  return communityStore.allGroups.filter(g => !g.group_members.some(m => m.profile_id === authStore.user.id))
})

const goToGroup = (id) => {
  router.push(`/group/${id}`)
}

const handleJoin = async (id) => {
  try {
    await communityStore.joinGroup(id)
    activeTab.value = 'mine'
  } catch(e) { alert("Error al unirse") }
}

const handleCreateGroup = async () => {
  if (!newGroupForm.title.trim()) return
  try {
    isCreating.value = true
    const newGroup = await communityStore.createGroup({ title: newGroupForm.title, biography: newGroupForm.biography })
    showCreateModal.value = false
    newGroupForm.title = ''
    newGroupForm.biography = ''
    goToGroup(newGroup.id)
  } catch(e) {
    alert("Error creando grupo")
  } finally {
    isCreating.value = false
  }
}
</script>