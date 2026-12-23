<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Compass, Flame, MessageSquareText, Sparkles, Trophy, Users } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { useExploreStore } from '@/stores/explore_store'
import AlbumSection from '@/components/explore/AlbumSection.vue'
import ExploreSection from '@/components/explore/ExploreSection.vue'
import ReviewListItem from '@/components/review/ReviewListItem.vue'
import UserCard from '@/components/users/UserCard.vue'

const router = useRouter()
const authStore = useAuthStore()
const exploreStore = useExploreStore()

const countReviews = (count) => count === 1 ? '1 review' : `${count} reviews`
const countWeekReviews = (count) => `${countReviews(count)} na semana`

onMounted(() => {
    exploreStore.fetchTrending()
    exploreStore.fetchHallOfFame()
    exploreStore.fetchGlobalFeed()
    exploreStore.fetchTopReviewers()
    // Visitante: a rota exige login, e o 401 o mandaria para a home
    if (authStore.isAuthenticated) exploreStore.fetchBubble()
})

const openProfile = (user) => router.push({ name: 'user', params: { id: user.id } })
</script>

<template>
    <div class="p-8 pb-24 max-w-7xl mx-auto space-y-12">

        <header>
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Compass class="text-primary" />
                Explorar
            </h1>
            <p class="text-gray-500 dark:text-gray-400 mt-2">
                O que a comunidade está ouvindo e avaliando.
            </p>
        </header>

        <AlbumSection title="Em alta" description="Os álbuns com mais reviews nos últimos 7 dias." :icon="Flame"
            :albums="exploreStore.trendingAlbums" :count-label="countWeekReviews"
            :is-loading="exploreStore.isLoading.trending" :error="exploreStore.error.trending"
            empty-text="Nenhum álbum foi avaliado nesta semana." @retry="exploreStore.fetchTrending" />

        <AlbumSection v-if="authStore.isAuthenticated" title="Aclamados que faltam na sua lista"
            description="Álbuns classe S para outras pessoas e que você ainda não avaliou." :icon="Sparkles"
            :albums="exploreStore.bubbleAlbums" :is-loading="exploreStore.isLoading.bubble"
            :error="exploreStore.error.bubble" empty-text="Você já avaliou todos os aclamados da comunidade."
            @retry="exploreStore.fetchBubble" />

        <AlbumSection title="Hall da fama" description="As maiores médias, entre os álbuns com pelo menos 3 reviews."
            :icon="Trophy" :albums="exploreStore.hallOfFame" :count-label="countReviews"
            :is-loading="exploreStore.isLoading.fame" :error="exploreStore.error.fame"
            empty-text="Nenhum álbum tem reviews suficientes ainda." @retry="exploreStore.fetchHallOfFame" />

        <div class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <ExploreSection title="Reviews recentes" :icon="MessageSquareText" :items="exploreStore.globalFeed"
                :is-loading="exploreStore.isLoading.feed" :error="exploreStore.error.feed"
                empty-text="Ninguém publicou uma review ainda." @retry="exploreStore.fetchGlobalFeed">
                <div class="space-y-2">
                    <ReviewListItem v-for="review in exploreStore.globalFeed" :key="review.id" :review="review"
                        view-mode="list" show-album-and-author />
                </div>
            </ExploreSection>

            <ExploreSection title="Top avaliadores" description="Quem mais publicou reviews nos últimos 7 dias."
                :icon="Users" :items="exploreStore.topReviewers" :is-loading="exploreStore.isLoading.reviewers"
                :error="exploreStore.error.reviewers" empty-text="Ninguém publicou reviews nesta semana."
                @retry="exploreStore.fetchTopReviewers">
                <!-- O perfil exige login: para o visitante, o card não é um link -->
                <div class="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-2 gap-6">
                    <UserCard v-for="user in exploreStore.topReviewers" :key="user.id" :user="user"
                        :subtitle="countReviews(user.review_count)" :is-clickable="authStore.isAuthenticated"
                        @click="openProfile(user)" />
                </div>
            </ExploreSection>
        </div>

    </div>
</template>
