<script setup>
import { onMounted } from 'vue'
import { Library } from 'lucide-vue-next'
import { useLibrary } from '@/composables/useLibrary'
import ReviewListItem from '@/components/review/ReviewListItem.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    userId: { type: String, required: true }
})

const { reviews, isLoading, isLoadingMore, error, pagination, fetchReviews, loadMore } = useLibrary(props.userId, 10)

onMounted(() => fetchReviews(true))
</script>

<template>
    <section class="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800/50">
        <div class="flex items-center gap-2">
            <Library :size="16" class="text-gray-400" />
            <h3 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Reviews
            </h3>
            <span class="text-xs text-gray-400">({{ pagination.total }})</span>
        </div>

        <div v-if="reviews.length" class="space-y-2">
            <ReviewListItem v-for="review in reviews" :key="review.id" :review="review" view-mode="list" />
        </div>

        <p v-else class="text-sm text-gray-400 italic">
            {{ isLoading ? 'Carregando...' : error || 'Nenhuma review pública ainda.' }}
        </p>

        <div v-if="pagination.has_next" class="flex justify-center">
            <BaseButton variant="secondary" @click="loadMore" :disabled="isLoadingMore">
                {{ isLoadingMore ? 'Carregando...' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </section>
</template>
