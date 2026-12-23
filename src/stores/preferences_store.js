import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useColorMode, useMediaQuery, useStorage } from '@vueuse/core'

export const usePreferencesStore = defineStore('preferences', () => {
  // Tema
  // 'light', 'dark' ou 'auto' (segue o sistema)
  const theme = useColorMode({ storageKey: 'theme', emitAuto: true })

  // View Mode
  const viewMode = useStorage('viewMode', 'grid')

  // A tierlist só existe na biblioteca: grade e lista continuam valendo também para o blog e os rascunhos
  const isLibraryTierlist = useStorage('libraryTierlist', false)
  const libraryViewMode = computed({
    get: () => isLibraryTierlist.value ? 'tierlist' : viewMode.value,
    set: (mode) => {
      isLibraryTierlist.value = mode === 'tierlist'
      if (mode !== 'tierlist') viewMode.value = mode
    }
  })

  // Sidebar State
  // No celular o menu abre por cima da página e começa sempre recolhido; no computador, a escolha é lembrada
  const isSmallScreen = useMediaQuery('(max-width: 767px)')
  const isSidebarPinned = useStorage('sidebarOpen', true)
  const isDrawerOpen = ref(false)
  const isSidebarOpen = computed(() => isSmallScreen.value ? isDrawerOpen.value : isSidebarPinned.value)

  function toggleSidebar() {
    const state = isSmallScreen.value ? isDrawerOpen : isSidebarPinned
    state.value = !state.value
  }

  function closeDrawer() {
    isDrawerOpen.value = false
  }

  return { 
    theme,
    viewMode, 
    libraryViewMode,
    isSmallScreen,
    isSidebarOpen,
    toggleSidebar,
    closeDrawer
  }
})