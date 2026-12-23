<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'
import { Search, Disc, Plus } from 'lucide-vue-next'
import { useSearch } from '@/composables/useSearch'
import BaseInput from '@/components/ui/BaseInput.vue'
import FilterTags from '@/components/ui/FilterTags.vue'
import AlbumCard from '@/components/albums/AlbumCard.vue'
import ArtistCard from '@/components/artists/ArtistCard.vue'
import UserCard from '@/components/users/UserCard.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const router = useRouter()
const authStore = useAuthStore()

const { 
    query, 
    activeFilters, 
    isSearching, 
    combinedResults 
} = useSearch()

const searchFilters = [
    { id: 'album', label: 'Álbuns' },
    { id: 'artist', label: 'Artistas' },
    { id: 'user', label: 'Pessoas' }
]

// O texto da busca já entra como nome do álbum
const createAlbumRoute = computed(() => ({
    name: 'create-album',
    query: query.value.trim() ? { name: query.value.trim() } : {}
}))

const handleAlbumClick = (album) => {
    router.push({ name: 'album', params: { id: album.id } })
}

const handleArtistClick = (artist) => {
    router.push({ name: 'artist', params: { id: artist.id } })
}

const handleUserClick = (user) => {
    router.push({ name: 'user', params: { id: user.id } })
}
</script>

<template>
    <div class="p-8 pb-24 max-w-7xl mx-auto space-y-8">

        <header class="flex flex-col gap-6">
            <div>
                <h1 class="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <Search class="text-primary" />
                    Buscar
                </h1>
                <p class="text-gray-500 dark:text-gray-400 mt-2">
                    Encontre o álbum perfeito para sua próxima review, descubra novos artistas ou veja o perfil de outras pessoas.
                </p>
            </div>

            <div class="relative max-w-2xl flex flex-col gap-4">
                <div class="relative">
                    <BaseInput v-model="query" placeholder="O que você quer ouvir hoje?" class="text-lg" />
                    
                    <div v-if="isSearching" class="absolute right-4 top-1/2 -translate-y-1/2">
                        <div class="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>

                <FilterTags 
                    :tags="searchFilters" 
                    v-model="activeFilters" 
                    default-tag="album"
                />
            </div>
        </header>

        <section>
            
            <EmptyState v-if="!authStore.isAuthenticated">
                <template #icon>
                    <Disc :size="64" class="text-gray-300 dark:text-gray-700" />
                </template>
                Entre com o Spotify para buscar álbuns, artistas e pessoas.
            </EmptyState>

            <EmptyState v-else-if="!query || query.length < 2">
                <template #icon>
                    <Disc :size="64" class="text-gray-300 dark:text-gray-700" />
                </template>
                Comece a digitar para pesquisar...
            </EmptyState>

            <SkeletonGrid v-else-if="isSearching && combinedResults.length === 0" :count="5" />

            <div 
                v-else-if="combinedResults.length > 0" 
                class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in fade-in slide-in-from-bottom-4"
            >
                <template v-for="item in combinedResults" :key="item.id + item.itemType">
                    
                    <AlbumCard 
                        v-if="item.itemType === 'album'" 
                        :album="item" 
                        @click="handleAlbumClick(item)" 
                    />

                    <ArtistCard 
                        v-else-if="item.itemType === 'artist'" 
                        :artist="item"
                        @click="handleArtistClick(item)" 
                    />

                    <UserCard
                        v-else-if="item.itemType === 'user'"
                        :user="item"
                        @click="handleUserClick(item)"
                    />

                </template>
            </div>

            <EmptyState v-else-if="!isSearching && query.length >= 2">
                Nada encontrado para "<strong>{{ query }}</strong>" nos filtros selecionados. Tente outro termo. 🎸
            </EmptyState>

            <!-- Com resultados também: o álbum procurado pode não estar entre eles -->
            <div v-if="authStore.isAuthenticated && query.length >= 2 && !isSearching"
                class="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">O álbum que você procura não está no Spotify?</p>
                <RouterLink :to="createAlbumRoute"
                    class="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-colors bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 dark:bg-surfaceDark dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-800">
                    <Plus :size="16" />
                    Criar álbum
                </RouterLink>
            </div>

        </section>

    </div>
</template>