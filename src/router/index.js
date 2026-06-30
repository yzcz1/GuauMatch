import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../supabase'

// Vistas públicas
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import RegisterDog from '../views/RegisterDog.vue'
import ForgotPassword from '../views/ForgotPassword.vue'
import UpdatePassword from '../views/UpdatePassword.vue'

// Layout y Vistas Privadas
import MainLayout from '../layouts/MainLayout.vue'
import Home from '../views/Home.vue'
import Groups from '../views/Groups.vue'
import GroupDetail from '../views/GroupDetail.vue'
import MapView from '../views/Map.vue' // <--- NUEVA VISTA DEL MAPA
import Chats from '../views/Chats.vue'
import ChatRoom from '../views/ChatRoom.vue'
import Profile from '../views/Profile.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', name: 'register', component: Register },
    { path: '/register-dog', name: 'register-dog', component: RegisterDog },
    { path: '/forgot-password', name: 'forgot-password', component: ForgotPassword },
    { path: '/update-password', name: 'update-password', component: UpdatePassword },
    
    // RUTAS ANIDADAS (Con Bottom Nav)
    {
      path: '/',
      component: MainLayout,
      meta: { requiresAuth: true },
      children: [
        { path: 'home', name: 'home', component: Home },
        { path: 'groups', name: 'groups', component: Groups },
        { path: 'group/:groupId', name: 'group-detail', component: GroupDetail },
        { path: 'map', name: 'map', component: MapView }, // <--- NUEVA RUTA
        { path: 'chats', name: 'chats', component: Chats },
        { path: 'chat/:roomId', name: 'chat-room', component: ChatRoom },
        { path: 'profile', name: 'profile', component: Profile }
      ]
    }
  ]
})

router.beforeEach(async (to, from, next) => {
  const { data: { session } } = await supabase.auth.getSession()
  const isAuthenticated = !!session

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if ((to.name === 'login' || to.name === 'register' || to.name === 'forgot-password' || to.name === 'update-password') && isAuthenticated) {
    if(to.name !== 'register-dog') {
        next('/home')
    } else {
        next()
    }
  } else {
    next()
  }
})

export default router