<script setup>
import { computed, onMounted, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Music2 } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { useUserStore } from '@/stores/users_store'

const props = defineProps({
    isExpanded: {
        type: Boolean,
        required: true
    }
})

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()

const recentReviews = computed(() => userStore.recentReviews || [])
const isLoading = computed(() => userStore.isLoading.recentReviews)

onMounted(() => {
    if (authStore.user) {
        userStore.fetchRecentReviews()
    }
})

watch(() => authStore.user, (newUser) => {
    if (newUser) {
        userStore.fetchRecentReviews()
    } else {
        userStore.recentReviews = null
    }
})
</script>

<template>
    <div class="flex-1 overflow-hidden flex flex-col min-h-0">

        <div class="mb-3 px-2 flex justify-center" :class="isExpanded ? 'justify-between items-center' : ''">
            <h3 v-if="isExpanded" class="text-xs font-bold text-ink-subtle uppercase tracking-wider transition-colors">
                Recentes
            </h3>
            <div v-else class="w-8 border-t border-line-strong mt-2 rounded-tag"></div>
        </div>

        <div class="overflow-y-auto space-y-1 pb-4" :class="isExpanded ? 'pr-2' : 'px-0'">

            <template v-if="authStore.user">
                <div v-if="isLoading" class="space-y-2">
                    <div v-for="i in 3" :key="i" class="flex items-center rounded-control"
                        :class="isExpanded ? 'gap-3 p-2' : 'justify-center py-2'">
                        <div class="w-8 h-8 rounded-tag bg-fill animate-pulse flex-shrink-0"></div>
                        <div v-if="isExpanded" class="flex-1 space-y-1.5 min-w-0">
                            <div class="h-3 w-3/4 bg-fill rounded-tag animate-pulse"></div>
                            <div class="h-2 w-1/2 bg-fill rounded-tag animate-pulse"></div>
                        </div>
                    </div>
                </div>

                <div v-else-if="recentReviews.length > 0">
                    <RouterLink v-for="review in recentReviews" :key="review.id" :to="`/reviews/${review.id}`"
                        class="flex items-center rounded-control cursor-pointer transition-colors group border border-transparent"
                        :class="[
                            isExpanded ? 'gap-3 p-2 hover:bg-hover' : 'justify-center py-2',
                            route.params.id === review.id ? 'bg-primary/10 border-primary/20' : ''
                        ]" :title="!isExpanded ? `${review.album_name} - ${review.artist_name}` : ''">
                        <img :src="review.cover_url || 'https://placehold.co/100?text=CD'"
                            class="w-8 h-8 rounded-tag bg-fill object-cover transition-opacity shadow-card" :class="[
                                route.params.id === review.id ? 'opacity-100 ring-2 ring-primary' : 'opacity-100',
                                isExpanded && route.params.id !== review.id ? 'opacity-80 group-hover:opacity-100' : ''
                            ]" alt="Capa" />

                        <div v-if="isExpanded" class="overflow-hidden min-w-0">
                            <p class="text-sm font-medium truncate transition-colors"
                                :class="route.params.id === review.id ? 'text-primary font-bold' : 'text-ink-soft group-hover:text-primary'">
                                {{ review.album_name }}
                            </p>
                            <p class="text-xs text-ink-muted truncate">{{ review.artist_name }}</p>
                        </div>
                    </RouterLink>
                </div>

                <div v-else class="text-xs text-ink-muted text-center py-8 italic opacity-70">
                    <span v-if="isExpanded">Nenhuma review recente.</span>
                    <Music2 v-else :size="20" class="mx-auto opacity-50" />
                </div>
            </template>

            <div v-else
                class="text-xs text-ink-muted text-center border-dashed border-line-strong rounded-card"
                :class="isExpanded ? 'py-8 border bg-soft px-4 mx-2' : 'py-4 border-none bg-transparent'">
                <Music2 :size="isExpanded ? 24 : 20" class="mx-auto opacity-50" :class="isExpanded ? 'mb-2' : ''" />
                <span v-if="isExpanded">Faça login para ver seu histórico</span>
            </div>

        </div>
    </div>
</template>
