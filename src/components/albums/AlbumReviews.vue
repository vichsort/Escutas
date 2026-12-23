<script setup>
import { computed } from 'vue'
import { Library } from 'lucide-vue-next'
import { useAlbumStore } from '@/stores/albums_store'
import ReviewListItem from '@/components/review/ReviewListItem.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const albumStore = useAlbumStore()

const reviews = computed(() => albumStore.pageReviews)
const pagination = computed(() => albumStore.pagePagination)
const isLoading = computed(() => albumStore.pageLoading.reviews)
const isLoadingMore = computed(() => albumStore.pageLoading.more)
const error = computed(() => albumStore.pageError.reviews)
</script>

<template>
    <section class="space-y-4">
        <div class="flex items-center gap-2">
            <Library :size="16" class="text-gray-400" />
            <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Reviews
            </h2>
            <span v-if="pagination.page" class="text-xs text-gray-500 dark:text-gray-400">({{ pagination.total }})</span>
        </div>

        <div v-if="reviews.length" class="space-y-2">
            <ReviewListItem v-for="review in reviews" :key="review.id" :review="review" view-mode="list" show-author />
        </div>

        <p v-else-if="!error" class="text-sm text-gray-500 dark:text-gray-400 italic">
            {{ isLoading ? 'Carregando...' : 'Ninguém publicou uma review deste álbum ainda.' }}
        </p>

        <p v-if="error" class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>

        <div v-if="pagination.has_next" class="flex justify-center">
            <BaseButton variant="secondary" @click="albumStore.fetchMorePageReviews" :disabled="isLoadingMore">
                {{ isLoadingMore ? 'Carregando...' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </section>
</template>
