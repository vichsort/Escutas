<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Disc, Trophy } from 'lucide-vue-next'
import { useMeStore } from '@/stores/me_store'
import { getReleaseYear } from '@/utils/formatters'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BaseCard from '@/components/ui/BaseCard.vue'

// Busca sozinho, sem segurar a tela onde está. Só para o próprio usuário.
const meStore = useMeStore()

const missingLabel = ({ total_required: total, completed_count: completed }) => {
    const missing = total - completed
    return `${missing === 1 ? 'Falta' : 'Faltam'} ${missing} de ${total} ${total === 1 ? 'disco' : 'discos'}`
}

onMounted(meStore.fetchPlatinumSuggestions)
</script>

<template>
    <section class="space-y-4" aria-labelledby="platinum-suggestions-title">
        <SectionTitle id="platinum-suggestions-title" variant="heading" :icon="Trophy">
            Para platinar
        </SectionTitle>

        <div v-if="meStore.platinumSuggestions.length" class="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
            <BaseCard as="article" v-for="artist in meStore.platinumSuggestions" :key="artist.spotify_artist_id"
                class="min-w-0 max-w-md space-y-3">
                <div>
                    <RouterLink :to="{ name: 'artist', params: { id: artist.spotify_artist_id } }"
                        class="block truncate font-bold text-ink hover:underline">
                        {{ artist.artist_name }}
                    </RouterLink>
                    <p class="text-sm text-ink-muted">{{ missingLabel(artist) }}</p>
                </div>

                <div class="h-1.5 rounded-full overflow-hidden bg-fill" aria-hidden="true">
                    <div class="h-full rounded-full bg-primary" :style="{ width: `${artist.percentage}%` }" />
                </div>

                <ul class="space-y-1 -mx-2">
                    <li v-for="album in artist.suggested_albums" :key="album.spotify_album_id">
                        <RouterLink :to="{ name: 'album', params: { id: album.spotify_album_id } }"
                            class="flex items-center gap-3 p-2 rounded-control transition-colors hover:bg-hover">
                            <img v-if="album.cover_url" :src="album.cover_url" alt="" loading="lazy"
                                class="w-12 h-12 rounded-control object-cover flex-shrink-0" />
                            <span v-else
                                class="w-12 h-12 rounded-control flex items-center justify-center flex-shrink-0 bg-fill">
                                <Disc :size="20" class="text-ink-faint" />
                            </span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-medium text-ink">{{ album.clean_name }}</span>
                                <span class="block text-xs text-ink-muted">{{ getReleaseYear(album.release_date) }}</span>
                            </span>
                        </RouterLink>
                    </li>
                </ul>
            </BaseCard>
        </div>

        <div v-else-if="meStore.platinumSuggestionsStatus === 'loading'" role="status"
            class="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
            <span class="sr-only">Carregando sugestões de platina</span>
            <div v-for="i in 3" :key="i" class="h-52 max-w-md rounded-card bg-fill animate-pulse" />
        </div>

        <p v-else-if="meStore.platinumSuggestionsStatus === 'error'" class="text-sm text-ink-muted">
            Não foi possível carregar as sugestões.
            <button type="button" class="font-medium text-primary hover:underline" @click="meStore.fetchPlatinumSuggestions">
                Tentar de novo
            </button>
        </p>

        <p v-else class="text-sm text-ink-muted">
            Nenhum disco para sugerir agora. As sugestões vêm dos artistas que você mais ouviu nas últimas semanas.
        </p>
    </section>
</template>
