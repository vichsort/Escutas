<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Disc, Trophy } from 'lucide-vue-next'
import { useMeStore } from '@/stores/me_store'
import { getReleaseYear } from '@/utils/formatters'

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
        <h2 id="platinum-suggestions-title" class="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <Trophy :size="20" class="text-primary" />
            Para platinar
        </h2>

        <div v-if="meStore.platinumSuggestions.length" class="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
            <article v-for="artist in meStore.platinumSuggestions" :key="artist.spotify_artist_id"
                class="min-w-0 max-w-md p-4 rounded-2xl bg-surfaceLight dark:bg-surfaceDark shadow-sm space-y-3">
                <div>
                    <RouterLink :to="{ name: 'artist', params: { id: artist.spotify_artist_id } }"
                        class="block truncate font-bold text-gray-900 dark:text-white hover:underline">
                        {{ artist.artist_name }}
                    </RouterLink>
                    <p class="text-sm text-gray-500 dark:text-gray-400">{{ missingLabel(artist) }}</p>
                </div>

                <div class="h-1.5 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800" aria-hidden="true">
                    <div class="h-full rounded-full bg-primary" :style="{ width: `${artist.percentage}%` }" />
                </div>

                <ul class="space-y-1 -mx-2">
                    <li v-for="album in artist.suggested_albums" :key="album.spotify_album_id">
                        <RouterLink :to="{ name: 'album', params: { id: album.spotify_album_id } }"
                            class="flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-white/5">
                            <img v-if="album.cover_url" :src="album.cover_url" alt="" loading="lazy"
                                class="w-12 h-12 rounded-md object-cover flex-shrink-0" />
                            <span v-else
                                class="w-12 h-12 rounded-md flex items-center justify-center flex-shrink-0 bg-gray-200 dark:bg-gray-800">
                                <Disc :size="20" class="text-gray-400 dark:text-gray-600" />
                            </span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-medium text-gray-900 dark:text-white">{{ album.clean_name }}</span>
                                <span class="block text-xs text-gray-500 dark:text-gray-400">{{ getReleaseYear(album.release_date) }}</span>
                            </span>
                        </RouterLink>
                    </li>
                </ul>
            </article>
        </div>

        <div v-else-if="meStore.platinumSuggestionsStatus === 'loading'" role="status"
            class="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
            <span class="sr-only">Carregando sugestões de platina</span>
            <div v-for="i in 3" :key="i" class="h-52 max-w-md rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
        </div>

        <p v-else-if="meStore.platinumSuggestionsStatus === 'error'" class="text-sm text-gray-500 dark:text-gray-400">
            Não foi possível carregar as sugestões.
            <button type="button" class="font-medium text-primary hover:underline" @click="meStore.fetchPlatinumSuggestions">
                Tentar de novo
            </button>
        </p>

        <p v-else class="text-sm text-gray-500 dark:text-gray-400">
            Nenhum disco para sugerir agora. As sugestões vêm dos artistas que você mais ouviu nas últimas semanas.
        </p>
    </section>
</template>
