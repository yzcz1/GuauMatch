<template>
  <div class="min-h-screen bg-slate-50 flex flex-col">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div class="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="h-8 w-8 bg-emerald-50 rounded-lg p-1.5 flex items-center justify-center border border-emerald-100">
            <img src="/logo.svg" alt="GuauMatch" class="h-full w-full object-contain" />
          </div>
          <span class="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-400 bg-clip-text text-transparent font-poppins">
            GuauMatch
          </span>
        </div>
        
        <button @click="handleLogout" class="text-sm text-slate-500 hover:text-red-500 transition-colors font-medium flex items-center gap-1">
          Salir
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        </button>
      </div>
    </header>

    <main class="flex-1 w-full max-w-md mx-auto relative pb-20">
      <router-view></router-view>
    </main>

    <nav class="bg-white border-t border-slate-200 fixed bottom-0 w-full z-50">
      <div class="max-w-md mx-auto flex justify-between px-6 py-3">

        <router-link to="/groups" active-class="text-emerald-600" class="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
          <span class="text-[10px] font-medium">Grupos</span>
        </router-link>

        <router-link to="/map" active-class="text-emerald-600" class="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
          <span class="text-[10px] font-medium">Mapa</span>
        </router-link>
        
        <router-link to="/home" active-class="text-emerald-600" exact-active-class="text-emerald-600" class="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
          <span class="text-[10px] font-medium">Descubrir</span>
        </router-link>


        <router-link to="/chats" active-class="text-emerald-600" class="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
          <span class="text-[10px] font-medium">Chats</span>
        </router-link>

        <router-link to="/profile" active-class="text-emerald-600" class="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
          <span class="text-[10px] font-medium">Perfil</span>
        </router-link>

      </div>
    </nav>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error("Error al cerrar sesión", error)
  }
}
</script>