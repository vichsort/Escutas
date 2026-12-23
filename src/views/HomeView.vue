<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { useAuthStore } from '@/stores/auth_store'
import { useMeStore } from '@/stores/me_store'
import { useToast } from '@/composables/useToast'
import AlbumCard from '@/components/albums/AlbumCard.vue'
import NowPlayingCard from '@/components/media/NowPlayingCard.vue'
import NowPlayingMenu from '@/components/media/NowPlayingMenu.vue'
import PlatinumSuggestions from '@/components/me/PlatinumSuggestions.vue'
import CreateReviewModal from '@/components/review/CreateReviewModal.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

const NOW_PLAYING_INTERVAL = 30000

const authStore = useAuthStore()
const meStore = useMeStore()
const { toastSuccess } = useToast()

const isPageLoading = ref(true)
const isModalOpen = ref(false)
const selectedAlbum = ref(null)
const nowPlayingMenu = ref(null)

const nowPlaying = computed(() => meStore.nowPlaying)
const suggestions = computed(() => meStore.suggestions)

onMounted(async () => {
  // Visitante: as duas rotas exigem login
  if (!authStore.isAuthenticated) {
    isPageLoading.value = false
    return
  }

  try {
    isPageLoading.value = true

    await Promise.all([
      meStore.fetchSuggestions(),
      meStore.fetchNowPlaying()
    ])

  } catch (error) {
    console.error('Erro ao carregar dashboard:', error)
  } finally {
    isPageLoading.value = false
  }
})

const refreshNowPlaying = () => {
  if (authStore.isAuthenticated) meStore.fetchNowPlaying(true)
}

// Só com a aba visível; ao voltar para ela, atualiza na hora e recomeça a contagem
const visibility = useDocumentVisibility()
const { pause, resume } = useIntervalFn(refreshNowPlaying, NOW_PLAYING_INTERVAL, {
  immediate: visibility.value === 'visible'
})

watch(visibility, (state) => {
  if (state !== 'visible') return pause()
  refreshNowPlaying()
  resume()
})

const handleAlbumClick = (album) => {
  selectedAlbum.value = album
  isModalOpen.value = true
}

const handleRateNowPlaying = () => {
  if (!nowPlaying.value || !nowPlaying.value.album) return
  selectedAlbum.value = nowPlaying.value.album
  isModalOpen.value = true
}

const onReviewSuccess = () => {
  toastSuccess('Review publicada.')
  meStore.fetchSuggestions()
  meStore.fetchPlatinumSuggestions()
}
</script>

<template>
  <BasePage class="space-y-10">

    <header>
      <PageTitle class="mb-1">
        Olá, {{ authStore.user?.display_name?.split(' ')[0] || 'Visitante' }}
      </PageTitle>
      <p class="text-ink-muted">
        Que tal registrar o que você está sentindo hoje?
      </p>
    </header>

    <NowPlayingCard v-if="nowPlaying" :track="nowPlaying" :is-menu-open="nowPlayingMenu?.isOpen"
      @rate="handleRateNowPlaying" @open-menu="nowPlayingMenu.open($event, nowPlaying)"
      @toggle-menu="nowPlayingMenu.toggle($event, nowPlaying)" />
    <!-- Fora do cartão: se a música parar, o menu aberto continua -->
    <NowPlayingMenu ref="nowPlayingMenu" @rate="handleAlbumClick" />

    <section>
      <div class="flex items-center justify-between mb-6">
        <SectionTitle variant="heading">
          Baseado no que você ouviu
        </SectionTitle>
      </div>

      <div v-if="isPageLoading && (!meStore.suggestions || meStore.suggestions.length === 0)"
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <div v-for="i in 5" :key="i" class="space-y-3">
          <div class="aspect-square bg-fill rounded-card animate-pulse"></div>
          <div class="h-4 w-3/4 bg-fill rounded-tag animate-pulse"></div>
        </div>
      </div>

      <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <AlbumCard v-for="album in meStore.suggestions" :key="album.id" :album="album"
          @click="handleAlbumClick(album)" />
      </div>

      <div v-if="!isPageLoading && (!meStore.suggestions || meStore.suggestions.length === 0)"
        class="text-center py-12 text-ink-muted">
        Nenhuma sugestão encontrada.
      </div>
    </section>

    <PlatinumSuggestions v-if="authStore.isAuthenticated" />

    <CreateReviewModal :is-open="isModalOpen" :album="selectedAlbum" @close="isModalOpen = false"
      @success="onReviewSuccess" />

  </BasePage>
</template>