<template>
  <div class="bg-slate-50 min-h-[calc(100dvh-8rem)] flex flex-col">
    
    <div class="bg-white border-b border-slate-200 px-4 py-4 sticky top-16 z-30 shadow-sm">
      <h2 class="text-2xl font-bold text-slate-800 font-poppins tracking-tight">Tus Conexiones</h2>
    </div>

    <div v-if="chatStore.isLoading" class="flex-1 flex items-center justify-center">
      <span class="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full"></span>
    </div>

    <div v-else-if="chatStore.conversations.length === 0" class="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div class="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
        <span class="text-4xl opacity-80">💬</span>
      </div>
      <h3 class="text-lg font-bold text-slate-800 mb-1">Aún no hay mensajes</h3>
      <p class="text-sm text-slate-500">Sigue explorando peludos y dando Likes para conseguir tu primer Match.</p>
      <router-link to="/home" class="mt-6 px-6 py-2.5 bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition-colors">
        Ir a Descubrir
      </router-link>
    </div>

    <div v-else class="flex-1 overflow-y-auto">
      
      <div v-if="newMatches.length > 0" class="bg-white p-4 mb-2 shadow-sm border-b border-slate-100">
        <h3 class="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3">Nuevos Matches</h3>
        <div class="flex overflow-x-auto gap-4 scrollbar-hide pb-2">
          <div v-for="chat in newMatches" :key="chat.room_id" @click="goToChat(chat)" class="flex flex-col items-center gap-2 cursor-pointer shrink-0 w-16">
            <div class="w-14 h-14 rounded-full border-2 border-emerald-500 p-0.5 relative">
              <img v-if="chat.user.avatar_url" :src="chat.user.avatar_url" class="w-full h-full rounded-full object-cover" />
              <div v-else class="w-full h-full rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold uppercase">{{ chat.user.first_name.charAt(0) }}</div>
              <div class="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            <span class="text-xs font-semibold text-slate-700 truncate w-full text-center">{{ chat.user.first_name }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white shadow-sm h-full">
        <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-4 pt-4">Mensajes</h3>
        <ul class="divide-y divide-slate-100">
          <li v-for="chat in activeChats" :key="chat.room_id" @click="goToChat(chat)" class="p-4 hover:bg-slate-50 cursor-pointer transition-colors flex items-center gap-4">
            
            <div class="w-14 h-14 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
              <img v-if="chat.user.avatar_url" :src="chat.user.avatar_url" class="w-full h-full object-cover" />
              <span v-else class="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase text-xl">{{ chat.user.first_name.charAt(0) }}</span>
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-baseline mb-0.5">
                <h4 class="font-bold text-slate-800 text-sm truncate">{{ chat.user.first_name }} {{ chat.user.last_name }}</h4>
                <span class="text-[10px] text-slate-400 font-medium whitespace-nowrap">{{ formatDate(chat.lastMessage.created_at) }}</span>
              </div>
              <p class="text-sm text-slate-500 truncate font-medium">{{ chat.lastMessage.content }}</p>
            </div>
          </li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '../stores/chat'

const router = useRouter()
const chatStore = useChatStore()

onMounted(() => {
  chatStore.loadConversations()
})

const newMatches = computed(() => chatStore.conversations.filter(c => !c.lastMessage))
const activeChats = computed(() => chatStore.conversations.filter(c => c.lastMessage))

const goToChat = (chat) => {
  // Pasamos el stringified user info en el query para no tener que hacer otra consulta SQL en la sala
  router.push({ 
    name: 'chat-room', 
    params: { roomId: chat.room_id },
    query: { user: JSON.stringify(chat.user) }
  })
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const today = new Date()
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { day: '2-digit', month: 'short' })
}
</script>