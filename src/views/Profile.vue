<template>
  <div class="bg-slate-50 min-h-screen pb-6">
    
    <!-- SUB-MENÚ HORIZONTAL FLOTANTE (ESTILO PROFESIONAL) -->
    <div class="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-16 z-40 shadow-sm transition-all">
      <div class="max-w-md mx-auto">
        <ul class="flex overflow-x-auto scrollbar-hide text-sm font-semibold text-center px-2">
          <li class="flex-1 min-w-max">
            <button @click="changeTab('datos')" 
                    :class="activeTab === 'datos' 
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent border-b-2 border-blue-500' 
                      : 'text-slate-400 border-b-2 border-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text hover:text-transparent'" 
                    class="block w-full py-4 px-3 transition-all duration-300 whitespace-nowrap">
              Mis Datos
            </button>
          </li>
          <li class="flex-1 min-w-max">
            <button @click="changeTab('mascotas')" 
                    :class="activeTab === 'mascotas' 
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent border-b-2 border-blue-500' 
                      : 'text-slate-400 border-b-2 border-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text hover:text-transparent'" 
                    class="block w-full py-4 px-3 transition-all duration-300 whitespace-nowrap">
              Mascotas
            </button>
          </li>
          <li class="flex-1 min-w-max">
            <button @click="changeTab('pasaporte')" 
                    :class="activeTab === 'pasaporte' 
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent border-b-2 border-blue-500' 
                      : 'text-slate-400 border-b-2 border-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text hover:text-transparent'" 
                    class="block w-full py-4 px-3 transition-all duration-300 whitespace-nowrap">
              Pasaporte
            </button>
          </li>
          <li class="flex-1 min-w-max">
            <button @click="changeTab('baja')" 
                    :class="activeTab === 'baja' 
                      ? 'bg-gradient-to-r from-red-500 to-rose-600 bg-clip-text text-transparent border-b-2 border-rose-500' 
                      : 'text-slate-400 border-b-2 border-transparent hover:bg-gradient-to-r hover:from-red-400 hover:to-rose-500 hover:bg-clip-text hover:text-transparent'" 
                    class="block w-full py-4 px-3 transition-all duration-300 whitespace-nowrap">
              Cuenta
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div class="max-w-md mx-auto p-4 mt-4 space-y-6">

      <!-- ========================================== -->
      <!-- PESTAÑA: MIS DATOS -->
      <!-- ========================================== -->
      <div v-show="activeTab === 'datos'" class="space-y-6 animate-fade-in">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col items-center">
          <div class="relative">
            <div @click="toggleAvatarMenu" class="w-28 h-28 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center cursor-pointer relative group">
              <img v-if="authStore.profile?.avatar_url" :src="authStore.profile.avatar_url" class="w-full h-full object-cover" />
              <span v-else class="text-blue-600 text-4xl font-bold uppercase">{{ form.first_name?.charAt(0) || 'U' }}</span>
              <div class="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center transition-all">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              </div>
            </div>
            <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleFileUpload" />
            <div v-if="showAvatarMenu" class="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 overflow-hidden">
              <button @click="triggerFileSelect" class="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors font-medium">Subir nueva foto</button>
              <button v-if="authStore.profile?.avatar_url" @click="handleRemovePhoto" class="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium border-t border-slate-50">Eliminar foto</button>
            </div>
          </div>
          <h2 class="text-xl font-bold text-slate-800 mt-4 text-center">{{ authStore.profile?.first_name }} {{ authStore.profile?.last_name }}</h2>
          <p class="text-slate-500 text-sm mt-1">{{ authStore.profile?.city_neighborhood || 'Ubicación no definida' }}</p>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative">
          <div v-if="isUploadingImage" class="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
            <span class="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></span>
          </div>
          <h3 class="font-bold text-slate-800 mb-4 font-poppins">Datos Personales</h3>
          <form @submit.prevent="handleSaveProfile" class="space-y-4">
            <div>
              <label for="firstName" class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
              <input id="firstName" name="firstName" autocomplete="off" v-model="form.first_name" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all">
            </div>
            <div>
              <label for="lastName" class="block text-sm font-medium text-slate-700 mb-1">Apellidos</label>
              <input id="lastName" name="lastName" autocomplete="off" v-model="form.last_name" type="text" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all">
            </div>
            <div>
              <label for="cityLoc" class="block text-sm font-medium text-slate-700 mb-1">Ciudad / Barrio</label>
              <input id="cityLoc" name="cityLoc" autocomplete="off" v-model="form.city_neighborhood" type="text" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all">
            </div>
            <div v-if="successMsg" class="bg-blue-50 text-blue-700 text-sm p-3 rounded-lg text-center font-medium border border-blue-100">{{ successMsg }}</div>
            <button type="submit" :disabled="isSaving" class="w-full bg-slate-900 text-white font-medium py-3 rounded-xl hover:bg-slate-800 transition-colors flex justify-center items-center gap-2 shadow-md">
              <span v-if="isSaving" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
              {{ isSaving ? 'Guardando...' : 'Guardar cambios' }}
            </button>
          </form>
        </div>
      </div>

      <!-- ========================================== -->
      <!-- PESTAÑA: MIS MASCOTAS -->
      <!-- ========================================== -->
      <div v-show="activeTab === 'mascotas'" class="space-y-4 animate-fade-in">
        <div v-for="dog in authStore.myDogs" :key="dog.id" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div class="relative w-20 h-20 shrink-0">
            <div @click="triggerDogFileSelect(dog.id)" class="w-full h-full rounded-full border-2 border-slate-100 overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100 cursor-pointer relative group flex items-center justify-center">
              <img v-if="dog.photos && dog.photos.length > 0" :src="dog.photos[0]" class="w-full h-full object-cover" />
              <span v-else class="text-orange-500 text-2xl font-bold uppercase">{{ dog.name.charAt(0) }}</span>
              <div class="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center transition-all">
                <span class="text-white text-xs font-medium">Editar</span>
              </div>
            </div>
            <input :id="'file-'+dog.id" type="file" class="hidden" accept="image/*" @change="(e) => handleDogFileUpload(e, dog.id)" />
          </div>

          <div class="flex-1">
            <h3 class="font-bold text-slate-800 text-lg">{{ dog.name }}</h3>
            <p class="text-xs text-slate-500 font-medium">{{ dog.breed }} • {{ dog.gender === 'male' ? 'Macho' : 'Hembra' }}</p>
            
            <div class="flex gap-2 mt-3">
              <button type="button" @click.stop="openEditDogModal(dog)" class="px-3 py-1.5 bg-slate-50 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors">Editar info</button>
              <button type="button" @click.stop="removeDog(dog.id)" class="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 border border-red-100 transition-colors">Borrar</button>
            </div>
          </div>
        </div>

        <button @click="openNewDogModal" class="w-full bg-gradient-to-r from-orange-50 to-amber-50 text-orange-600 font-bold py-4 rounded-2xl border-2 border-dashed border-orange-200 hover:border-orange-400 transition-colors flex items-center justify-center gap-2 shadow-sm">
          <span class="text-xl">+</span> Añadir nuevo peludo
        </button>
      </div>

      <!-- ========================================== -->
      <!-- PESTAÑA: PASAPORTE SANITARIO -->
      <!-- ========================================== -->
      <div v-show="activeTab === 'pasaporte'" class="space-y-6 animate-fade-in">
        
        <!-- Identificador del Perro (Siempre Visible) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <label class="block text-sm font-medium text-slate-700 mb-2">Viendo el pasaporte de:</label>
          <select v-if="authStore.myDogs.length > 1" v-model="selectedPassportDogId" @change="loadVaccinations" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none font-bold text-slate-800">
            <option v-for="dog in authStore.myDogs" :key="dog.id" :value="dog.id">🐶 {{ dog.name }}</option>
          </select>
          <div v-else-if="authStore.myDogs.length === 1" class="w-full px-4 py-2.5 bg-cyan-50 text-cyan-800 border border-cyan-100 rounded-xl font-bold flex items-center gap-2">
            🐶 {{ authStore.myDogs[0].name }}
          </div>
          <div v-else class="text-sm text-red-500 font-medium">No tienes mascotas registradas.</div>
        </div>

        <div v-if="selectedDogForPassport">
          
          <!-- Tarjeta del Veterinario (Editable) -->
          <div class="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-2xl p-5 border border-cyan-100 mb-6 flex justify-between items-center shadow-sm relative">
            <div v-if="!isEditingVet">
              <h4 class="font-bold text-cyan-900 text-sm uppercase tracking-wide mb-1">🩺 Veterinario de Confianza</h4>
              <p class="text-cyan-800 font-medium text-lg">{{ selectedDogForPassport.vet_name || 'Sin registrar' }}</p>
              <p class="text-cyan-700 text-sm">{{ selectedDogForPassport.vet_phone || 'Añade el número de urgencias' }}</p>
            </div>
            <button v-if="!isEditingVet" @click="startEditingVet" class="bg-white text-cyan-600 px-3 py-1.5 rounded-lg font-medium text-xs shadow-sm hover:bg-cyan-50 border border-cyan-100 transition-colors">Editar</button>

            <!-- Formulario Vet -->
            <div v-if="isEditingVet" class="w-full space-y-3">
              <input v-model="vetForm.name" type="text" placeholder="Nombre Clínica/Veterinario" class="w-full px-3 py-2 bg-white border border-cyan-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-cyan-400">
              <input v-model="vetForm.phone" type="tel" placeholder="Teléfono" class="w-full px-3 py-2 bg-white border border-cyan-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-cyan-400">
              <div class="flex gap-2">
                <button @click="isEditingVet = false" class="flex-1 bg-slate-100 text-slate-600 py-2 rounded-lg text-sm font-medium">Cancelar</button>
                <button @click="saveVetDetails" class="flex-1 bg-cyan-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-cyan-700">Guardar</button>
              </div>
            </div>
          </div>

          <!-- Cabecera Historial -->
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-slate-800 font-poppins">Historial Clínico</h3>
            <button @click="openMedicalModal" class="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors">+ Añadir</button>
          </div>

          <!-- Estado Vacío -->
          <div v-if="authStore.currentDogVaccinations.length === 0" class="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-300">
            <span class="text-4xl block mb-2">📋</span>
            <p class="text-slate-500 font-medium">No hay registros médicos</p>
            <p class="text-slate-400 text-sm mt-1">Añade la primera vacuna o desparasitación.</p>
          </div>

          <!-- TIMELINE VERTICAL -->
          <div v-else class="relative border-l-2 border-slate-200 ml-4 space-y-6 pb-4">
            <div v-for="record in authStore.currentDogVaccinations" :key="record.id" class="pl-6 relative">
              <!-- Círculo del Timeline -->
              <div class="absolute -left-[11px] top-1.5 bg-white border-2 border-cyan-500 w-5 h-5 rounded-full flex items-center justify-center">
                <span class="w-1.5 h-1.5 bg-cyan-500 rounded-full"></span>
              </div>
              
              <!-- Tarjeta de Registro -->
              <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden">
                <button @click="deleteRecord(record.id)" class="absolute top-3 right-3 text-slate-300 hover:text-red-500"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-xl">{{ getTypeIcon(record.record_type) }}</span>
                  <h4 class="font-bold text-slate-800">{{ record.vaccine_name }}</h4>
                </div>
                
                <p class="text-xs text-slate-500 mb-3">Aplicado: {{ formatDate(record.application_date) }}</p>
                
                <!-- Semáforo Inteligente -->
                <div v-if="record.next_dose_date" :class="['inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold', getStatusInfo(record.next_dose_date).color]">
                  <span>{{ getStatusInfo(record.next_dose_date).icon }}</span>
                  {{ getStatusInfo(record.next_dose_date).text }} ({{ formatDate(record.next_dose_date) }})
                </div>

                <p v-if="record.notes" class="mt-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">"{{ record.notes }}"</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================== -->
      <!-- PESTAÑA: BAJA DE USUARIO -->
      <!-- ========================================== -->
      <div v-show="activeTab === 'baja'" class="space-y-6 animate-fade-in">
        <div class="bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center relative overflow-hidden">
          
          <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-rose-600"></div>
          
          <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
            <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
          
          <h2 class="text-xl font-bold text-slate-800 mb-2">Zona de Peligro</h2>
          <p class="text-slate-500 text-sm mb-6">
            Estás a punto de eliminar tu cuenta permanentemente. Esto borrará todos tus datos, tus fotos, los perfiles de tus mascotas y tus conversaciones. <strong class="text-slate-700">Esta acción no se puede deshacer.</strong>
          </p>

          <div v-if="!showDeleteConfirm" class="bg-red-50/50 rounded-xl p-4 border border-red-100">
            <button @click="showDeleteConfirm = true" class="w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors shadow-sm">
              Sí, quiero eliminar mi cuenta
            </button>
          </div>

          <div v-else class="bg-red-50 rounded-xl p-5 border border-red-100 text-left shadow-inner">
            <label class="block text-sm font-medium text-red-800 mb-2">
              Para confirmar, escribe <strong>ELIMINAR</strong> en la caja:
            </label>
            <input v-model="deleteConfirmationText" type="text" placeholder="ELIMINAR" class="w-full px-4 py-2.5 bg-white border border-red-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm mb-4 transition-all">
            
            <div class="flex gap-3">
              <button @click="cancelDelete" class="flex-1 bg-white text-slate-600 font-medium py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              
              <button @click="handleDeleteAccount" :disabled="deleteConfirmationText !== 'ELIMINAR' || isDeletingAccount" class="flex-1 bg-gradient-to-r from-red-600 to-rose-600 text-white font-medium py-2.5 rounded-xl hover:from-red-700 hover:to-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm">
                <span v-if="isDeletingAccount" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                {{ isDeletingAccount ? 'Borrando...' : 'Confirmar Baja' }}
              </button>
            </div>
            
            <p v-if="deleteAccountError" class="text-red-600 text-xs mt-3 text-center font-medium">{{ deleteAccountError }}</p>
          </div>

        </div>
      </div>

    </div>

    <!-- ========================================== -->
    <!-- MODAL CRUD DE MASCOTAS -->
    <!-- ========================================== -->
    <div v-if="showDogModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" @click.self="closeDogModal">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button type="button" @click="closeDogModal" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full w-8 h-8 flex items-center justify-center transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
        
        <h2 class="text-xl font-bold text-slate-800 mb-6 font-poppins">{{ isEditingDog ? 'Editar Mascota' : 'Añadir Mascota' }}</h2>
        
        <form @submit.prevent="saveDog" class="space-y-4">
          <div>
            <label for="dogName" class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
            <input id="dogName" name="dogName" autocomplete="off" v-model="dogForm.name" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-all">
          </div>
          <div>
            <label for="dogBreed" class="block text-sm font-medium text-slate-700 mb-1">Raza</label>
            <input id="dogBreed" name="dogBreed" autocomplete="off" v-model="dogForm.breed" type="text" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-all">
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="dogGender" class="block text-sm font-medium text-slate-700 mb-1">Sexo</label>
              <select id="dogGender" name="dogGender" v-model="dogForm.gender" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-all">
                <option value="male">Macho</option>
                <option value="female">Hembra</option>
              </select>
            </div>
            <div>
              <label for="dogSize" class="block text-sm font-medium text-slate-700 mb-1">Tamaño</label>
              <select id="dogSize" name="dogSize" v-model="dogForm.size" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-all">
                <option value="small">Pequeño</option>
                <option value="medium">Mediano</option>
                <option value="large">Grande</option>
              </select>
            </div>
          </div>

          <div>
            <label for="dogEnergy" class="block text-sm font-medium text-slate-700 mb-1">Nivel de energía</label>
            <select id="dogEnergy" name="dogEnergy" v-model="dogForm.energy_level" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-all">
              <option value="low">Bajo</option>
              <option value="moderate">Moderado</option>
              <option value="high">Alto</option>
            </select>
          </div>

          <div v-if="dogModalError" class="text-red-500 text-sm text-center font-medium p-3 bg-red-50 rounded-xl border border-red-100">{{ dogModalError }}</div>

          <button type="submit" :disabled="isSavingDog" class="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold py-3 rounded-xl hover:from-orange-600 hover:to-amber-600 transition-colors flex justify-center items-center gap-2 mt-4 shadow-md">
            <span v-if="isSavingDog" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
            {{ isSavingDog ? 'Guardando...' : 'Guardar' }}
          </button>
        </form>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- MODAL HISTORIAL MÉDICO (PASAPORTE) -->
    <!-- ========================================== -->
    <div v-if="showMedicalModal" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" @click.self="showMedicalModal = false">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <button type="button" @click="showMedicalModal = false" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full w-8 h-8 flex items-center justify-center"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        
        <h2 class="text-xl font-bold text-slate-800 mb-6 font-poppins">Nuevo Registro</h2>
        
        <form @submit.prevent="saveMedicalRecord" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Tipo de tratamiento</label>
            <select v-model="medicalForm.record_type" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm">
              <option value="vaccine">💉 Vacuna</option>
              <option value="internal_deworming">💊 Desparasitación Interna</option>
              <option value="external_deworming">🧴 Desparasitación Externa</option>
              <option value="checkup">🩺 Revisión / Visita</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre / Producto</label>
            <input v-model="medicalForm.vaccine_name" type="text" placeholder="Ej: Rabia, Bravecto..." required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm">
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Fecha Aplicación</label>
              <input v-model="medicalForm.application_date" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Próxima Dosis</label>
              <input v-model="medicalForm.next_dose_date" type="date" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm">
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Notas (Opcional)</label>
            <textarea v-model="medicalForm.notes" rows="2" placeholder="Comentarios del veterinario..." class="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm resize-none"></textarea>
          </div>

          <button type="submit" :disabled="isSavingMedical" class="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 flex justify-center items-center gap-2 mt-4 shadow-md">
            <span v-if="isSavingMedical" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
            {{ isSavingMedical ? 'Guardando...' : 'Añadir al historial' }}
          </button>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// TABS
const activeTab = ref('datos')
const changeTab = (tab) => { 
  activeTab.value = tab
  if (tab === 'pasaporte' && authStore.myDogs.length > 0 && !selectedPassportDogId.value) {
    selectedPassportDogId.value = authStore.myDogs[0].id
    loadVaccinations()
  }
}

// ==========================================
// ESTADOS Y LÓGICA - MIS DATOS
// ==========================================
const showAvatarMenu = ref(false)
const fileInput = ref(null)
const isSaving = ref(false)
const isUploadingImage = ref(false)
const successMsg = ref('')
let timeoutId = null

const form = reactive({ first_name: '', last_name: '', city_neighborhood: '' })

onMounted(() => {
  if (authStore.profile) {
    form.first_name = authStore.profile.first_name || ''
    form.last_name = authStore.profile.last_name || ''
    form.city_neighborhood = authStore.profile.city_neighborhood || ''
  }
  
  if (authStore.myDogs && authStore.myDogs.length > 0) {
    selectedPassportDogId.value = authStore.myDogs[0].id
    loadVaccinations() 
  }
})

const toggleAvatarMenu = () => { showAvatarMenu.value = !showAvatarMenu.value }
const triggerFileSelect = () => { showAvatarMenu.value = false; fileInput.value.click() }

const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  try {
    isUploadingImage.value = true
    await authStore.uploadAvatar(file)
    showSuccess('Foto actualizada')
  } catch (error) {
    alert("Error al subir imagen. Mira la consola F12.")
  } finally {
    isUploadingImage.value = false
    event.target.value = '' 
  }
}

const handleRemovePhoto = async () => {
  showAvatarMenu.value = false
  if(confirm("¿Seguro que quieres quitar tu foto?")) {
    try {
      isUploadingImage.value = true
      await authStore.removeAvatar()
    } finally { isUploadingImage.value = false }
  }
}

const handleSaveProfile = async () => {
  try {
    isSaving.value = true
    await authStore.updateProfile({ 
      first_name: form.first_name, 
      last_name: form.last_name, 
      city_neighborhood: form.city_neighborhood 
    })
    showSuccess('Datos actualizados')
  } catch (error) {
    alert("Error al guardar. " + (error.message || "Inspecciona la consola F12."))
  } finally { isSaving.value = false }
}

const showSuccess = (msg) => {
  successMsg.value = msg
  if (timeoutId) clearTimeout(timeoutId)
  timeoutId = setTimeout(() => successMsg.value = '', 3000)
}

// ==========================================
// ESTADOS Y LÓGICA - MASCOTAS
// ==========================================
const showDogModal = ref(false)
const isEditingDog = ref(false)
const isSavingDog = ref(false)
const dogModalError = ref('')

const dogForm = reactive({ id: null, name: '', breed: '', gender: 'male', size: 'medium', energy_level: 'moderate' })

const resetDogForm = () => {
  dogForm.id = null
  dogForm.name = ''
  dogForm.breed = ''
  dogForm.gender = 'male'
  dogForm.size = 'medium'
  dogForm.energy_level = 'moderate'
  dogModalError.value = ''
}

const openNewDogModal = () => {
  resetDogForm()
  isEditingDog.value = false
  showDogModal.value = true
}

const openEditDogModal = (dog) => {
  resetDogForm()
  dogForm.id = dog.id
  dogForm.name = dog.name
  dogForm.breed = dog.breed
  dogForm.gender = dog.gender
  dogForm.size = dog.size
  dogForm.energy_level = dog.energy_level
  isEditingDog.value = true
  showDogModal.value = true
}

const closeDogModal = () => { showDogModal.value = false }

const saveDog = async () => {
  try {
    isSavingDog.value = true
    dogModalError.value = ''
    if (isEditingDog.value) {
      await authStore.updateDog(dogForm.id, {
        name: dogForm.name, breed: dogForm.breed, gender: dogForm.gender, size: dogForm.size, energy_level: dogForm.energy_level
      })
    } else {
      await authStore.registerDog({
        name: dogForm.name, breed: dogForm.breed, gender: dogForm.gender, size: dogForm.size, energy_level: dogForm.energy_level
      })
    }
    closeDogModal()
  } catch (error) {
    dogModalError.value = error.message || "Fallo de conexión o base de datos."
  } finally {
    isSavingDog.value = false
  }
}

const triggerDogFileSelect = (dogId) => { document.getElementById('file-' + dogId).click() }

const handleDogFileUpload = async (event, dogId) => {
  const file = event.target.files[0]
  if (!file) return
  try {
    await authStore.uploadDogPhoto(dogId, file)
  } catch (error) {
    alert("Error al subir la foto. " + (error.message || ""))
  } finally {
    event.target.value = ''
  }
}

const removeDog = async (dogId) => {
  if (authStore.myDogs.length <= 1) {
    alert("¡No puedes borrar a tu único perro! GuauMatch requiere tener al menos una mascota.")
    return
  }
  if(confirm("¿Estás seguro de que quieres borrar el perfil de este peludo?")) {
    try { await authStore.deleteDog(dogId) } catch (error) { alert("Error al borrar. " + (error.message || "")) }
  }
}

// ==========================================
// ESTADOS Y LÓGICA - BAJA (ELIMINAR CUENTA)
// ==========================================
const showDeleteConfirm = ref(false)
const deleteConfirmationText = ref('')
const isDeletingAccount = ref(false)
const deleteAccountError = ref('')

const cancelDelete = () => {
  showDeleteConfirm.value = false
  deleteConfirmationText.value = ''
  deleteAccountError.value = ''
}

const handleDeleteAccount = async () => {
  if (deleteConfirmationText.value !== 'ELIMINAR') return
  
  try {
    isDeletingAccount.value = true
    deleteAccountError.value = ''
    
    await authStore.deleteAccount()
    router.push('/login')
    
  } catch (error) {
    deleteAccountError.value = "Hubo un error al eliminar tu cuenta. Revisa la consola F12."
  } finally {
    isDeletingAccount.value = false
  }
}

// ==========================================
// ESTADOS Y LÓGICA - PASAPORTE SANITARIO
// ==========================================
const selectedPassportDogId = ref(null)
const selectedDogForPassport = computed(() => authStore.myDogs.find(d => d.id === selectedPassportDogId.value))

// Tarjeta del Veterinario
const isEditingVet = ref(false)
const vetForm = reactive({ name: '', phone: '' })

const startEditingVet = () => {
  vetForm.name = selectedDogForPassport.value?.vet_name || ''
  vetForm.phone = selectedDogForPassport.value?.vet_phone || ''
  isEditingVet.value = true
}

const saveVetDetails = async () => {
  try {
    await authStore.updateDog(selectedPassportDogId.value, { vet_name: vetForm.name, vet_phone: vetForm.phone })
    isEditingVet.value = false
  } catch (error) {
    alert('Error al guardar datos del veterinario')
  }
}

// Cargar Historial
const loadVaccinations = async () => {
  if (selectedPassportDogId.value) {
    await authStore.fetchVaccinations(selectedPassportDogId.value)
  }
}

// Modal Historial
const showMedicalModal = ref(false)
const isSavingMedical = ref(false)
const medicalForm = reactive({ record_type: 'vaccine', vaccine_name: '', application_date: '', next_dose_date: '', notes: '' })

const resetMedicalForm = () => {
  medicalForm.record_type = 'vaccine'
  medicalForm.vaccine_name = ''
  medicalForm.application_date = new Date().toISOString().split('T')[0] // Fecha de hoy por defecto
  medicalForm.next_dose_date = ''
  medicalForm.notes = ''
}

const openMedicalModal = () => {
  resetMedicalForm()
  showMedicalModal.value = true
}

const saveMedicalRecord = async () => {
  try {
    isSavingMedical.value = true
    await authStore.addMedicalRecord({
      dog_id: selectedPassportDogId.value,
      record_type: medicalForm.record_type,
      vaccine_name: medicalForm.vaccine_name,
      application_date: medicalForm.application_date,
      next_dose_date: medicalForm.next_dose_date, // El store lo pasará a null si está vacío
      notes: medicalForm.notes
    })
    showMedicalModal.value = false
    resetMedicalForm()
  } catch (error) {
    console.error("Error en la vista al guardar:", error)
    alert("Error en base de datos. Revisa si escribiste algo mal en la fecha.")
  } finally {
    isSavingMedical.value = false
  }
}

const deleteRecord = async (id) => {
  if(confirm('¿Eliminar este registro del historial?')) {
    try { await authStore.deleteMedicalRecord(id) } catch (error) { alert("Error al borrar") }
  }
}

// Helpers Visuales Pasaporte
const getTypeIcon = (type) => {
  const icons = { vaccine: '💉', internal_deworming: '💊', external_deworming: '🧴', checkup: '🩺' }
  return icons[type] || '📄'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

// Semáforo Inteligente
const getStatusInfo = (nextDateStr) => {
  if (!nextDateStr) return { text: '', color: '', icon: '' }
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextDate = new Date(nextDateStr)
  
  const diffTime = nextDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return { text: `Caducada hace ${Math.abs(diffDays)} días`, color: 'bg-red-100 text-red-700', icon: '🔴' }
  } else if (diffDays <= 15) {
    return { text: `Renovar en ${diffDays} días`, color: 'bg-amber-100 text-amber-700', icon: '⚠️' }
  } else {
    return { text: 'Al día', color: 'bg-emerald-100 text-emerald-700', icon: '🟢' }
  }
}
</script>

<style scoped>
/* Pequeña animación de entrada suave para las pestañas y modales */
.animate-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>