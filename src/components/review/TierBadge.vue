<script setup>
import { computed } from 'vue'
import { TIER_CONFIG } from '@/constants/review_constants'
import { getTier } from '@/utils/review_scores'

const props = defineProps({
    average: { type: [String, Number], default: null },
    // Para mostrar uma classe já conhecida, sem partir da média
    letter: { type: String, default: null },
    size: { type: String, default: 'md', validator: (value) => ['sm', 'md'].includes(value) }
})

const tier = computed(() => props.letter ?? getTier(props.average))
</script>

<template>
    <span class="inline-flex items-center justify-center rounded-control font-black"
        :class="size === 'sm' ? 'w-6 h-6 text-sm' : 'w-8 h-8 text-lg'"
        :style="{ backgroundColor: TIER_CONFIG[tier].bg, color: TIER_CONFIG[tier].text }"
        :title="letter ? null : `Este álbum vai para a classe ${tier}`">
        {{ tier }}
    </span>
</template>
