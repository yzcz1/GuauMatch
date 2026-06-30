<template>
  <div class="fixed inset-0 bg-slate-50 z-[100] flex flex-col md:max-w-md mx-auto shadow-2xl">
    
    <div class="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 shrink-0 shadow-sm">
      <button @click="goBack" class="p-2 -ml-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
      </button>
      
      <div class="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
        <img v-if="otherUser?.avatar_url" :src="otherUser.avatar_url" class="w-full h-full object-cover" />
        <span v-else class="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase">{{ otherUser?.first_name?.charAt(0) || 'U' }}</span>
      </div>
      
      <div class="flex-1 min-w-0">
        <h2 class="font-bold text-slate-800 text-sm truncate">{{ otherUser?.first_name }} {{ otherUser?.last_name }}</h2>
        <p class="text-[11px] text-emerald-500 font-medium">En línea</p>
      </div>
    </div>

    <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4 bg-[url('/pattern.png')] bg-opacity-5">
      <div v-if="chatStore.currentMessages.length === 0" class="text-center text-slate-400 text-sm mt-10 bg-white/60 p-4 rounded-xl backdrop-blur-sm border border-white">
        ¡Habéis hecho Match! 🐕 Rompe el hielo y di hola.
      </div>
      
      <div v-for="msg in chatStore.currentMessages" :key="msg.id" 
           class="flex" :class="msg.sender_id === authStore.user.id ? 'justify-end' : 'justify-start'">
        
        <div :class="[
          'max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm text-sm',
          msg.sender_id === authStore.user.id 
            ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-tr-sm' 
            : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
        ]">
          {{ msg.content }}
          <div :class="['text-[9px] mt-1 text-right', msg.sender_id === authStore.user.id ? 'text-emerald-100' : 'text-slate-400']">
            {{ formatTime(msg.created_at) }}
          </div>
        </div>
        
      </div>
    </div>

    <div class="bg-white border-t border-slate-200 p-3 pb-6 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <form @submit.prevent="handleSend" class="flex gap-2 items-end">
        <div class="flex-1 bg-slate-50 border border-slate-200 rounded-3xl flex items-center px-4 py-2 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all">
          <input 
            v-model="newMessage" 
            type="text" 
            placeholder="Escribe un mensaje..." 
            class="w-full bg-transparent outline-none text-sm text-slate-700"
            required
          />
        </div>
        <button type="submit" :disabled="!newMessage.trim()" class="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors">
          <svg class="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg>
        </button>
      </form>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '../stores/chat'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const authStore = useAuthStore()

const roomId = route.params.roomId
const otherUser = ref(null)
const newMessage = ref('')
const messagesContainer = ref(null)

onMounted(async () => {
  // Rescatamos los datos del usuario de la URL
  if (route.query.user) {
    try { otherUser.value = JSON.parse(route.query.user) } catch(e) {}
  }
  
  await chatStore.loadChatRoom(roomId, otherUser.value)
  scrollToBottom()
})

onUnmounted(() => {
  chatStore.leaveChat()
})

// Auto-scroll cuando llegan mensajes
watch(() => chatStore.currentMessages.length, () => {
  scrollToBottom()
})

const handleSend = async () => {
  if (!newMessage.value.trim()) return
  const msg = newMessage.value
  newMessage.value = '' // Vaciamos input rápido para buena UX
  await chatStore.sendMessage(roomId, msg)
  scrollToBottom()
}

const goBack = () => {
  router.push('/chats')
}

const scrollToBottom = () => {
  nextTick(() => {
    setTimeout(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
      }
    }, 50)
  })
}

const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
</script>