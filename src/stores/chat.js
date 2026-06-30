import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../supabase'
import { useAuthStore } from './auth'

export const useChatStore = defineStore('chat', () => {
  const conversations = ref([])
  const currentMessages = ref([])
  const currentChatUser = ref(null)
  const isLoading = ref(false)
  let activeSubscription = null

  // Carga la lista de todas tus conversaciones
  async function loadConversations() {
    isLoading.value = true
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return

    try {
      // 1. Obtener los IDs de las salas donde estoy
      const { data: myRooms } = await supabase.from('chat_participants').select('room_id').eq('profile_id', myId)
      if (!myRooms || myRooms.length === 0) {
        conversations.value = []
        return
      }
      const roomIds = myRooms.map(r => r.room_id)

      // 2. Obtener a los OTROS participantes de esas salas con sus datos de perfil
      const { data: otherParticipants } = await supabase
        .from('chat_participants')
        .select('room_id, profiles(id, first_name, last_name, avatar_url)')
        .in('room_id', roomIds)
        .neq('profile_id', myId)

      // 3. Obtener el último mensaje de cada sala
      const chatList = []
      for (const p of otherParticipants) {
        const { data: lastMsg } = await supabase
          .from('messages')
          .select('content, created_at')
          .eq('room_id', p.room_id)
          .order('created_at', { ascending: false })
          .limit(1)

        chatList.push({
          room_id: p.room_id,
          user: p.profiles,
          lastMessage: lastMsg && lastMsg.length > 0 ? lastMsg[0] : null
        })
      }

      // Ordenar por el mensaje más reciente
      chatList.sort((a, b) => {
        const dateA = a.lastMessage ? new Date(a.lastMessage.created_at) : new Date(0)
        const dateB = b.lastMessage ? new Date(b.lastMessage.created_at) : new Date(0)
        return dateB - dateA
      })

      conversations.value = chatList
    } catch (error) {
      console.error('[STORE CHAT] Error:', error)
    } finally {
      isLoading.value = false
    }
  }

  // Carga los mensajes de una sala y se queda escuchando nuevos
  async function loadChatRoom(roomId, otherUser) {
    currentChatUser.value = otherUser
    currentMessages.value = []
    
    // Traer historial
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      
    if (data) currentMessages.value = data

    // Limpiar suscripción anterior si la hubiera
    if (activeSubscription) supabase.removeChannel(activeSubscription)

    // SUSCRIPCIÓN EN TIEMPO REAL (WEBSOCKETS)
    activeSubscription = supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` }, 
        (payload) => {
          // Cuando llega un mensaje nuevo, lo empujamos al array al instante
          currentMessages.value.push(payload.new)
        }
      ).subscribe()
  }

  // Enviar un mensaje
  async function sendMessage(roomId, content) {
    const authStore = useAuthStore()
    const { error } = await supabase.from('messages').insert([{
      room_id: roomId,
      sender_id: authStore.user.id,
      content: content
    }])
    if (error) throw error
  }

  // Limpiar al salir del chat
  function leaveChat() {
    if (activeSubscription) {
      supabase.removeChannel(activeSubscription)
      activeSubscription = null
    }
    currentChatUser.value = null
    currentMessages.value = []
  }

  return { 
    conversations, currentMessages, currentChatUser, isLoading, 
    loadConversations, loadChatRoom, sendMessage, leaveChat 
  }
})