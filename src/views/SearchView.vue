<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'
import { Search, Disc, Plus } from 'lucide-vue-next'
import { formatDay } from '@/utils/formatters'
import { getReviewDay, reviewDayQuery } from '@/utils/review_day'
import { useSearch } from '@/composables/useSearch'
import BaseInput from '@/components/ui/BaseInput.vue'
import FilterTags from '@/components/ui/FilterTags.vue'
import AlbumCard from '@/components/albums/AlbumCard.vue'
import ArtistCard from '@/components/artists/ArtistCard.vue'
import UserCard from '@/components/users/UserCard.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const route = useRoute()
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

// Veio do calendário: o álbum escolhido vira uma review desse dia
const reviewDay = computed(() => getReviewDay(route.query))

// O texto da busca já entra como nome do álbum
const createAlbumRoute = computed(() => ({
    name: 'create-album',
    query: { ...reviewDayQuery(route.query), ...(query.value.trim() && { name: query.value.trim() }) }
}))

const handleAlbumClick = (album) => {
    router.push({ name: 'album', params: { id: album.id }, query: reviewDayQuery(route.query) })
}

const handleArtistClick = (artist) => {
    router.push({ name: 'artist', params: { id: artist.id }, query: reviewDayQuery(route.query) })
}

const handleUserClick = (user) => {
    router.push({ name: 'user', params: { id: user.id } })
}
</script>

<template>
    <BasePage class="space-y-8">

        <header class="flex flex-col gap-6">
            <div>
                <PageTitle :icon="Search">
                    Buscar
                </PageTitle>
                <p v-if="reviewDay" class="text-ink-muted mt-2">
                    Escolha o álbum da sua review do dia <strong class="font-bold text-ink">{{ formatDay(reviewDay) }}</strong>.
                </p>
                <p v-else class="text-ink-muted mt-2">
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
                    <Disc :size="64" class="text-ink-faint" />
                </template>
                Entre com o Spotify para buscar álbuns, artistas e pessoas.
            </EmptyState>

            <EmptyState v-else-if="!query || query.length < 2">
                <template #icon>
                    <Disc :size="64" class="text-ink-faint" />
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
                <p class="text-sm text-ink-muted">O álbum que você procura não está no Spotify?</p>
                <BaseButton variant="secondary" size="sm" :to="createAlbumRoute">
                    <Plus :size="16" />
                    Criar álbum
                </BaseButton>
            </div>

        </section>

    </BasePage>
</template>