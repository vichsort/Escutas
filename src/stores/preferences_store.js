import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useDark, useToggle, useStorage } from '@vueuse/core'

export const usePreferencesStore = defineStore('preferences', () => {
  // Tema
  const isDark = useDark({
    storageKey: 'theme',
    valueDark: 'dark',
    valueLight: 'light',
  })
  const toggleTheme = useToggle(isDark)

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
  const isSidebarOpen = useStorage('sidebarOpen', true)
  const toggleSidebar = useToggle(isSidebarOpen)

  return { 
    isDark, 
    toggleTheme,
    viewMode, 
    libraryViewMode,
    isSidebarOpen,
    toggleSidebar
  }
})