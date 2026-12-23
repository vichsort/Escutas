<script setup>
import { computed } from 'vue'
import { TIER_CONFIG } from '@/constants/review_constants'
import { getTier } from '@/utils/review_scores'

const props = defineProps({
    average: { type: [String, Number], default: null },
    // Para mostrar uma classe já conhecida, sem partir da média
    letter: { type: String, default: null }
})

const tier = computed(() => props.letter ?? getTier(props.average))
</script>

<template>
    <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-lg font-black"
        :style="{ backgroundColor: TIER_CONFIG[tier].bg, color: TIER_CONFIG[tier].text }"
        :title="letter ? null : `Este álbum vai para a classe ${tier}`">
        {{ tier }}
    </span>
</template>
