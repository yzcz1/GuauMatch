import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../supabase'
import { useAuthStore } from './auth'

export const useCommunityStore = defineStore('community', () => {
  const allGroups = ref([])
  const myGroups = ref([])
  const currentGroup = ref(null)
  const groupPosts = ref([])
  const isLoading = ref(false)

  // ==========================================
  // LÓGICA DE GRUPOS (MANADAS)
  // ==========================================
  async function fetchGroups() {
    isLoading.value = true
    try {
      const { data, error } = await supabase
        .from('neighborhood_groups')
        .select('*, group_members(profile_id)')
        .order('created_at', { ascending: false })

      if (error) throw error
      allGroups.value = data || []
      
      const authStore = useAuthStore()
      if (authStore.user) {
        myGroups.value = data.filter(g => g.group_members.some(m => m.profile_id === authStore.user.id))
      }
    } catch (error) {
      console.error('[STORE] Error obteniendo manadas:', error)
    } finally {
      isLoading.value = false
    }
  }

  async function createGroup(groupData) {
    const authStore = useAuthStore()
    const payload = JSON.parse(JSON.stringify({ ...groupData, creator_id: authStore.user.id }))
    
    const { data: newGroup, error } = await supabase.from('neighborhood_groups').insert([payload]).select().single()
    if (error) throw error

    await supabase.from('group_members').insert([{ group_id: newGroup.id, profile_id: authStore.user.id, role: 'creator' }])
    await fetchGroups() 
    return newGroup
  }

  async function joinGroup(groupId) {
    const authStore = useAuthStore()
    const { error } = await supabase.from('group_members').insert([{ group_id: groupId, profile_id: authStore.user.id, role: 'member' }])
    if (error) throw error
    await fetchGroups()
  }

  async function leaveGroup(groupId) {
    const authStore = useAuthStore()
    const { error } = await supabase.from('group_members').delete().match({ group_id: groupId, profile_id: authStore.user.id })
    if (error) throw error
    await fetchGroups()
  }

  // ==========================================
  // LÓGICA DE PUBLICACIONES Y FOTOS
  // ==========================================
  async function loadGroupDetails(groupId) {
    isLoading.value = true
    const authStore = useAuthStore()
    try {
      const { data: groupData } = await supabase.from('neighborhood_groups').select('*').eq('id', groupId).single()
      currentGroup.value = groupData

      const { data: postsData } = await supabase
        .from('community_posts')
        .select(`
          *,
          profiles:profile_id(first_name, last_name, avatar_url),
          post_likes(profile_id),
          post_comments(id)
        `)
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })

      groupPosts.value = postsData.map(post => ({
        ...post,
        likeCount: post.post_likes.length,
        commentCount: post.post_comments.length,
        hasLiked: post.post_likes.some(like => like.profile_id === authStore.user?.id)
      }))

    } catch (error) {
      console.error('[STORE] Error cargando detalles:', error)
    } finally {
      isLoading.value = false
    }
  }

  async function uploadPostImage(file) {
    const authStore = useAuthStore()
    const fileExt = file.name.split('.').pop()
    const fileName = `${authStore.user.id}-${Math.random()}.${fileExt}`
    const filePath = `public/${fileName}`

    const { error: uploadError } = await supabase.storage.from('post_images').upload(filePath, file)
    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('post_images').getPublicUrl(filePath)
    return data.publicUrl
  }

  async function createPost(postData) {
    const authStore = useAuthStore()
    const payload = JSON.parse(JSON.stringify({ ...postData, profile_id: authStore.user.id }))
    const { error } = await supabase.from('community_posts').insert([payload])
    if (error) throw error
    await loadGroupDetails(payload.group_id)
  }

  // ==========================================
  // LIKES Y GENTE QUE HA DADO LIKE
  // ==========================================
  async function toggleLike(postId, hasLiked) {
    const authStore = useAuthStore()
    try {
      const postIndex = groupPosts.value.findIndex(p => p.id === postId)
      if (postIndex !== -1) {
        groupPosts.value[postIndex].hasLiked = !hasLiked
        groupPosts.value[postIndex].likeCount += hasLiked ? -1 : 1
      }

      if (hasLiked) {
        await supabase.from('post_likes').delete().match({ post_id: postId, profile_id: authStore.user.id })
      } else {
        await supabase.from('post_likes').insert([{ post_id: postId, profile_id: authStore.user.id }])
      }
    } catch (error) {
      console.error('Error al hacer toggle en like', error)
      await loadGroupDetails(currentGroup.value.id) 
    }
  }

  async function fetchPostLikers(postId) {
    const { data, error } = await supabase
      .from('post_likes')
      .select('profiles(id, first_name, last_name, avatar_url)')
      .eq('post_id', postId)
    
    if (error) throw error
    return data.map(d => d.profiles)
  }

  // ==========================================
  // COMENTARIOS PÚBLICOS E HILOS
  // ==========================================
  async function fetchComments(postId) {
    const { data, error } = await supabase
      .from('post_comments')
      .select('*, profiles:profile_id(first_name, last_name, avatar_url)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data
  }

  async function addComment(postId, content, parentId = null) {
    const authStore = useAuthStore()
    
    const { error } = await supabase.from('post_comments').insert([{
      post_id: postId,
      profile_id: authStore.user.id,
      content: content,
      parent_id: parentId // Nulo si es principal, ID si es respuesta
    }])
    if (error) throw error
    
    const postIndex = groupPosts.value.findIndex(p => p.id === postId)
    if (postIndex !== -1) groupPosts.value[postIndex].commentCount++
  }

  return { 
    allGroups, myGroups, currentGroup, groupPosts, isLoading, 
    fetchGroups, createGroup, joinGroup, leaveGroup, 
    loadGroupDetails, createPost, uploadPostImage, 
    toggleLike, fetchPostLikers, fetchComments, addComment 
  }
})