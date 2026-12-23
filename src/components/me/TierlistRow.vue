<script setup>
import { TIER_CONFIG } from '@/constants/review_constants'
import TierlistCover from '@/components/me/TierlistCover.vue'

defineProps({
    tier: { type: String, required: true },
    reviews: { type: Array, default: () => [] },
    isExport: { type: Boolean, default: false }
})
</script>

<template>
    <div class="flex" :class="isExport ? 'min-h-[88px]' : 'min-h-[64px] md:min-h-[88px]'" role="group" :aria-label="`Tier ${tier}`">
        <div class="flex-shrink-0 flex items-center justify-center font-black"
            :class="isExport ? 'w-24 text-3xl' : 'w-12 md:w-24 text-xl md:text-3xl'"
            :style="{ backgroundColor: TIER_CONFIG[tier].bg, color: TIER_CONFIG[tier].text }">
            {{ tier }}
        </div>

        <div class="flex-1 min-w-0 flex flex-wrap content-start gap-1 p-1 bg-surfaceLight dark:bg-surfaceDark">
            <TierlistCover v-for="review in reviews" :key="review.id" :review="review" :is-export="isExport" />
        </div>
    </div>
</template>
