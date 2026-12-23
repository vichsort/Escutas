<script setup>
import { computed } from 'vue'
import TierlistRow from '@/components/me/TierlistRow.vue'
import { TIERS, groupByTier } from '@/utils/tierlist'

const props = defineProps({
    reviews: { type: Array, required: true }, // uma por álbum (latestPerAlbum)
    tier: { type: String, default: null }, // mostra só esta linha
    isExport: { type: Boolean, default: false }
})

const grouped = computed(() => groupByTier(props.reviews))
const rows = computed(() => props.tier ? [props.tier] : TIERS)
</script>

<template>
    <div class="flex flex-col gap-0.5 overflow-hidden rounded-card border-2 border-tier-gap bg-tier-gap">
        <TierlistRow v-for="row in rows" :key="row" :tier="row" :reviews="grouped[row]" :is-export="isExport" />
    </div>
</template>
