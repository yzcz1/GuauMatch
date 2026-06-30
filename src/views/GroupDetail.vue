<template>
  <div class="bg-slate-50 min-h-screen flex flex-col relative pb-20">
    
    <div class="bg-slate-900 pt-16 pb-6 px-4 relative shadow-md shrink-0">
      <button @click="$router.push('/groups')" class="absolute top-4 left-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
        <svg class="w-5 h-5 -ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
      </button>
      
      <div v-if="communityStore.currentGroup" class="text-center text-white mt-4">
        <h1 class="text-2xl font-extrabold tracking-tight">{{ communityStore.currentGroup.title }}</h1>
        <p class="text-slate-300 text-sm mt-1 max-w-sm mx-auto opacity-80">{{ communityStore.currentGroup.biography }}</p>
      </div>
    </div>

    <div class="p-4 shrink-0 -mt-6 z-10 relative">
      <div class="bg-white rounded-2xl shadow-lg border border-slate-100 p-4">
        <div class="flex gap-3">
          <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <span class="text-lg">🐕</span>
          </div>
          <textarea v-model="newPostContent" rows="2" placeholder="¿Qué pasa en el barrio? (Ej: Quedada, aviso de cristales...)" class="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-emerald-500 resize-none"></textarea>
        </div>
        
        <div v-if="postImagePreview" class="mt-3 relative inline-block">
          <img :src="postImagePreview" class="h-24 rounded-lg object-cover border border-slate-200 shadow-sm" />
          <button @click="removeSelectedImage" class="absolute -top-2 -right-2 bg-slate-900 text-white p-1 rounded-full shadow-md hover:bg-red-500 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
          <div class="flex gap-4 items-center">
            <button @click="triggerImageSelect" class="text-slate-400 hover:text-emerald-600 transition-colors" title="Añadir foto">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            </button>
            <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleImageSelect" />
            
            <label class="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors">
              <input type="checkbox" v-model="isAlert" class="accent-red-500 rounded">
              <span class="hidden sm:inline">🚨 Marcar como alerta</span>
              <span class="sm:hidden">🚨 Alerta</span>
            </label>
          </div>
          
          <button @click="handlePublish" :disabled="(!newPostContent.trim() && !postImageFile) || isPublishing" class="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-2">
            <span v-if="isPublishing" class="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full"></span>
            Publicar
          </button>
        </div>
      </div>
    </div>

    <div class="flex-1 p-4 space-y-4">
      <div v-if="communityStore.isLoading" class="text-center py-10"><span class="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full inline-block"></span></div>
      
      <div v-else-if="communityStore.groupPosts.length === 0" class="text-center py-10 opacity-60">
        <span class="text-4xl block mb-2">🍃</span>
        <p class="font-medium text-slate-500">Nada por aquí aún.</p>
        <p class="text-sm">¡Sé el primero en avisar a la manada!</p>
      </div>

      <div v-else v-for="post in communityStore.groupPosts" :key="post.id" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 overflow-hidden relative">
        
        <div v-if="post.latitude" class="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>

        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <img v-if="post.profiles?.avatar_url" :src="post.profiles.avatar_url" class="w-8 h-8 rounded-full object-cover border border-slate-100">
            <div v-else class="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-xs font-bold text-slate-500 uppercase">{{ post.profiles?.first_name?.charAt(0) || 'U' }}</div>
            <div>
              <p class="text-sm font-bold text-slate-800">{{ post.profiles?.first_name }} {{ post.profiles?.last_name }}</p>
              <p class="text-[10px] text-slate-400 font-medium">{{ formatDate(post.created_at) }}</p>
            </div>
          </div>
          <span v-if="post.latitude" class="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md">ALERTA</span>
        </div>
        
        <p class="text-sm text-slate-700 whitespace-pre-line mb-3">{{ post.content }}</p>
        
        <div v-if="post.image_url" class="mt-2 mb-3 -mx-4">
          <img :src="post.image_url" class="w-full max-h-80 object-cover bg-slate-100" />
        </div>

        <div class="flex items-center gap-6 mt-2 pt-3 border-t border-slate-50">
          <div class="flex items-center gap-1.5">
            <button @click="communityStore.toggleLike(post.id, post.hasLiked)" class="text-slate-400 hover:scale-110 active:scale-95 transition-all" :class="post.hasLiked ? 'text-rose-500' : 'hover:text-slate-600'">
              <svg class="w-6 h-6" :fill="post.hasLiked ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
            </button>
            <span @click="openLikersModal(post.id)" class="text-xs font-semibold text-slate-500 cursor-pointer hover:underline decoration-slate-300">
              {{ post.likeCount }}
            </span>
          </div>
          
          <button @click="openComments(post.id)" class="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            {{ post.commentCount }} comentarios
          </button>
        </div>
      </div>
    </div>

    <div v-if="showLikesModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[110] flex justify-center items-center p-4" @click.self="showLikesModal = false">
      <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col max-h-[60vh]">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 class="font-bold text-slate-800 flex items-center gap-2"><span class="text-rose-500">❤️</span> Me gusta</h3>
          <button @click="showLikesModal = false" class="text-slate-400 hover:text-slate-600"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        
        <div class="p-4 overflow-y-auto flex-1">
          <div v-if="isLoadingLikers" class="flex justify-center py-4"><span class="animate-spin h-5 w-5 border-2 border-rose-500 border-t-transparent rounded-full"></span></div>
          <div v-else-if="activeLikers.length === 0" class="text-center text-slate-500 py-4 text-sm font-medium">A nadie le gusta esto todavía.</div>
          <div v-else class="space-y-3">
            <div v-for="user in activeLikers" :key="user.id" class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                <img v-if="user.avatar_url" :src="user.avatar_url" class="w-full h-full object-cover" />
                <span v-else class="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase">{{ user.first_name.charAt(0) }}</span>
              </div>
              <p class="font-bold text-slate-800 text-sm">{{ user.first_name }} {{ user.last_name }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showComments" class="fixed inset-0 bg-slate-900/60 z-[100] flex flex-col justify-end" @click.self="closeComments">
      <div class="bg-white w-full max-w-md mx-auto rounded-t-3xl h-[80vh] flex flex-col shadow-2xl animate-[slideUp_0.3s_ease-out]">
        
        <div class="p-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h3 class="font-bold text-slate-800">Comentarios</h3>
          <button @click="closeComments" class="bg-slate-100 text-slate-500 hover:bg-slate-200 p-1.5 rounded-full transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        
        <div class="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50">
          <div v-if="isLoadingComments" class="text-center py-4"><span class="animate-spin h-5 w-5 border-2 border-emerald-500 border-t-transparent rounded-full inline-block"></span></div>
          <div v-else-if="commentTree.length === 0" class="text-center py-10 opacity-70">
            <span class="text-4xl block mb-2">💬</span>
            <p class="text-sm font-bold text-slate-500">Sé el primero en comentar.</p>
          </div>
          
          <div v-for="c in commentTree" :key="c.id" class="flex flex-col gap-2">
            
            <div class="flex gap-3">
              <div class="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 overflow-hidden border border-slate-300">
                <img v-if="c.profiles?.avatar_url" :src="c.profiles.avatar_url" class="w-full h-full object-cover">
                <span v-else class="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase text-xs">{{ c.profiles?.first_name?.charAt(0) || 'U' }}</span>
              </div>
              <div class="flex-1">
                <div class="bg-white p-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100">
                  <div class="flex justify-between items-baseline mb-0.5">
                    <p class="text-[11px] font-extrabold text-slate-800">{{ c.profiles?.first_name }} {{ c.profiles?.last_name }}</p>
                    <p class="text-[9px] text-slate-400 font-medium">{{ formatDate(c.created_at) }}</p>
                  </div>
                  <p class="text-sm text-slate-600">{{ c.content }}</p>
                </div>
                <button @click="setReply(c.id, c.profiles?.first_name)" class="text-[11px] font-bold text-slate-400 hover:text-slate-600 mt-1 ml-1 transition-colors">
                  Responder
                </button>
              </div>
            </div>

            <div v-if="c.replies && c.replies.length > 0" class="flex flex-col gap-3 ml-11 border-l-2 border-slate-200 pl-3 mt-1">
              <div v-for="reply in c.replies" :key="reply.id" class="flex gap-2">
                <div class="w-6 h-6 rounded-full bg-slate-200 flex-shrink-0 overflow-hidden border border-slate-300">
                  <img v-if="reply.profiles?.avatar_url" :src="reply.profiles.avatar_url" class="w-full h-full object-cover">
                  <span v-else class="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase text-[10px]">{{ reply.profiles?.first_name?.charAt(0) || 'U' }}</span>
                </div>
                <div class="flex-1">
                  <div class="bg-white p-2.5 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100">
                    <div class="flex justify-between items-baseline mb-0.5">
                      <p class="text-[10px] font-extrabold text-slate-800">{{ reply.profiles?.first_name }} {{ reply.profiles?.last_name }}</p>
                      <p class="text-[8px] text-slate-400 font-medium">{{ formatDate(reply.created_at) }}</p>
                    </div>
                    <p class="text-xs text-slate-600">{{ reply.content }}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div class="shrink-0 bg-white rounded-b-3xl">
          <div v-if="replyingTo" class="bg-slate-100 text-xs px-4 py-2 text-slate-600 flex justify-between items-center border-t border-slate-200">
            <span>Respondiendo a <strong class="text-slate-800">{{ replyingTo.name }}</strong></span>
            <button @click="cancelReply" class="text-slate-400 hover:text-slate-700 font-bold">✖</button>
          </div>
          
          <div class="p-3 border-t border-slate-200 pb-6 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
            <form @submit.prevent="submitComment" class="flex gap-2 items-center">
              <input v-model="newComment" type="text" :placeholder="replyingTo ? 'Escribe tu respuesta...' : 'Escribe un comentario público...'" class="flex-1 bg-slate-100 border border-slate-200 rounded-full px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow">
              <button type="submit" :disabled="!newComment.trim()" class="w-11 h-11 bg-emerald-600 text-white rounded-full flex items-center justify-center shrink-0 disabled:opacity-50 hover:bg-emerald-700 transition-colors shadow-md"><svg class="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg></button>
            </form>
          </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCommunityStore } from '../stores/community'

const route = useRoute()
const communityStore = useCommunityStore()

// Lógica Nuevo Post
const newPostContent = ref('')
const isAlert = ref(false)
const isPublishing = ref(false)

// Lógica de Imagen para el Post
const fileInput = ref(null)
const postImageFile = ref(null)
const postImagePreview = ref(null)

const triggerImageSelect = () => fileInput.value.click()

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return
  postImageFile.value = file
  postImagePreview.value = URL.createObjectURL(file)
  event.target.value = '' 
}

const removeSelectedImage = () => {
  postImageFile.value = null
  postImagePreview.value = null
}

const handlePublish = async () => {
  if (!newPostContent.value.trim() && !postImageFile.value) return
  
  try {
    isPublishing.value = true
    let uploadedImageUrl = null

    if (postImageFile.value) {
      uploadedImageUrl = await communityStore.uploadPostImage(postImageFile.value)
    }

    const lat = isAlert.value ? 40.4168 : null 
    const lon = isAlert.value ? -3.7038 : null

    await communityStore.createPost({
      group_id: route.params.groupId,
      content: newPostContent.value,
      image_url: uploadedImageUrl,
      latitude: lat,
      longitude: lon
    })
    
    newPostContent.value = ''
    isAlert.value = false
    removeSelectedImage()

  } catch(e) { 
    console.error("Detalle del error:", e)
    alert("Error al publicar. Verifica las Policies de Storage.") 
  } finally { 
    isPublishing.value = false 
  }
}

// Modal "Le Gusta a..."
const showLikesModal = ref(false)
const activeLikers = ref([])
const isLoadingLikers = ref(false)

const openLikersModal = async (postId) => {
  showLikesModal.value = true
  isLoadingLikers.value = true
  try {
    activeLikers.value = await communityStore.fetchPostLikers(postId)
  } catch (error) {
    console.error(error)
  } finally {
    isLoadingLikers.value = false
  }
}

// Lógica Comentarios e Hilos
const showComments = ref(false)
const activePostId = ref(null)
const activeComments = ref([])
const newComment = ref('')
const isLoadingComments = ref(false)
const replyingTo = ref(null) 

onMounted(() => {
  communityStore.loadGroupDetails(route.params.groupId)
})

// Computada para construir el árbol visual (Padres -> Hijos)
const commentTree = computed(() => {
  const parents = activeComments.value.filter(c => !c.parent_id)
  const children = activeComments.value.filter(c => c.parent_id)

  return parents.map(p => ({
    ...p,
    replies: children.filter(c => c.parent_id === p.id)
  }))
})

const openComments = async (postId) => {
  activePostId.value = postId
  showComments.value = true
  replyingTo.value = null // Reiniciamos si había respuesta guardada
  isLoadingComments.value = true
  try {
    activeComments.value = await communityStore.fetchComments(postId)
  } catch(e) {} finally { isLoadingComments.value = false }
}

const closeComments = () => {
  showComments.value = false
  replyingTo.value = null
}

const setReply = (commentId, userName) => {
  replyingTo.value = { id: commentId, name: userName }
}

const cancelReply = () => {
  replyingTo.value = null
}

const submitComment = async () => {
  if (!newComment.value.trim()) return
  const content = newComment.value
  const parentId = replyingTo.value ? replyingTo.value.id : null
  
  newComment.value = '' 
  try {
    await communityStore.addComment(activePostId.value, content, parentId)
    activeComments.value = await communityStore.fetchComments(activePostId.value)
    cancelReply() // Limpiamos estado al mandar el comentario
  } catch(e) { 
    console.error("Error al comentar:", e)
    alert("Error comentando") 
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
</style>