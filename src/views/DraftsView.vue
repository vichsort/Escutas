<script setup>
import { useRouter } from 'vue-router'
import { useDraftsStore } from '@/stores/drafts_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import { ChevronLeft, FileText } from 'lucide-vue-next'
import ViewModeToggle from '@/components/ui/ViewModeToggle.vue'
import DraftListItem from '@/components/review/DraftListItem.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import IconButton from '@/components/ui/IconButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const draftsStore = useDraftsStore()
const preferences = usePreferencesStore()
</script>

<template>
  <BasePage class="space-y-8">

    <header class="flex items-center gap-4">
      <IconButton @click="router.back()">
        <ChevronLeft :size="28" />
      </IconButton>

      <div class="flex-1">
        <PageTitle>
          Rascunhos
        </PageTitle>
        <p class="text-ink-muted text-sm">
          {{ draftsStore.allDrafts.length }} reviews em progresso
        </p>
      </div>

      <ViewModeToggle
        v-if="draftsStore.allDrafts.length > 0"
        v-model="preferences.viewMode"
      />
    </header>

    <!-- Empty state -->
    <div
      v-if="draftsStore.allDrafts.length === 0"
      class="flex flex-col items-center justify-center py-20 text-center space-y-4"
    >
      <div class="w-20 h-20 rounded-full bg-soft flex items-center justify-center text-ink-subtle">
        <FileText :size="40" />
      </div>
      <div class="space-y-1">
        <SectionTitle variant="heading">Nenhum rascunho por aqui</SectionTitle>
        <p class="text-ink-muted max-w-xs">
          As reviews que começar e não publicar aparecerão aqui automaticamente.
        </p>
      </div>
      <BaseButton size="md" class="mt-4" @click="router.push({ name: 'explore' })">
        Explorar Álbuns
      </BaseButton>
    </div>

    <!-- Grid / List -->
    <div
      v-else
      :class="[
        preferences.viewMode === 'grid'
          ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'
          : 'flex flex-col gap-2'
      ]"
    >
      <DraftListItem
        v-for="draft in draftsStore.allDrafts"
        :key="draft.album.id"
        :draft="draft"
        :view-mode="preferences.viewMode"
      />
    </div>

  </BasePage>
</template>

<style scoped>
.grid-move,
.grid-enter-active,
.grid-leave-active {
  transition: all 0.4s ease;
}
.grid-enter-from,
.grid-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
.grid-leave-active {
  position: absolute;
}
</style>