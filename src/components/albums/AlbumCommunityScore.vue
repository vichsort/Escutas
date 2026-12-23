<script setup>
import { computed } from 'vue'
import { getTier } from '@/utils/review_scores'
import TierBadge from '@/components/review/TierBadge.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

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
        <SectionTitle as="p">
            Média da comunidade
        </SectionTitle>

        <div v-if="community.review_count" class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span class="text-3xl font-black tabular-nums text-ink">
                {{ community.average_score.toFixed(1) }}
            </span>
            <TierBadge :average="community.average_score" class="flex-shrink-0"
                :title="`Classe ${getTier(community.average_score)} para a comunidade`" />
            <span class="text-sm text-ink-muted">{{ countLabel }}</span>
        </div>

        <p v-else class="text-sm text-ink-muted">Nenhuma review pública ainda.</p>
    </div>
</template>
