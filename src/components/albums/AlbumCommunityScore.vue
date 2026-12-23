<script setup>
import { computed } from 'vue'
import { getTier } from '@/utils/review_scores'
import TierBadge from '@/components/review/TierBadge.vue'

const props = defineProps({
    // { average_score, review_count }: só as reviews públicas; a média é nula quando não há nenhuma
    community: { type: Object, required: true }
})

const countLabel = computed(() => {
    const count = props.community.review_count
    return count === 1 ? '1 review pública' : `${count} reviews públicas`
})
</script>

<template>
    <div class="space-y-1">
        <p class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Média da comunidade
        </p>

        <div v-if="community.review_count" class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span class="text-3xl font-black tabular-nums text-gray-900 dark:text-white">
                {{ community.average_score.toFixed(1) }}
            </span>
            <TierBadge :average="community.average_score" class="flex-shrink-0"
                :title="`Classe ${getTier(community.average_score)} para a comunidade`" />
            <span class="text-sm text-gray-500 dark:text-gray-400">{{ countLabel }}</span>
        </div>

        <p v-else class="text-sm text-gray-500 dark:text-gray-400">Nenhuma review pública ainda.</p>
    </div>
</template>
