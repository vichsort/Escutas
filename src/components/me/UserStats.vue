<script setup>
import { computed } from 'vue'
import { TIER_CONFIG } from '@/constants/review_constants'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BaseCard from '@/components/ui/BaseCard.vue'

const props = defineProps({
    overview: { type: Object, required: true },
    tierDistribution: { type: Object, default: () => ({}) },
    topArtists: { type: Array, default: () => [] }
})

const TIERS = ['S', 'A', 'B', 'C', 'D', 'E']

const maxTierCount = computed(() =>
    Math.max(...TIERS.map(t => props.tierDistribution[t] || 0), 1)
)
</script>

<template>
    <div class="space-y-6">

        <!-- Totais -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <BaseCard
                class="space-y-1">
                <p class="text-2xl font-black text-ink">{{ overview.total_reviews }}</p>
                <p class="text-xs text-ink-subtle uppercase tracking-wide font-medium">Reviews</p>
            </BaseCard>
            <BaseCard
                class="space-y-1">
                <p class="text-2xl font-black text-ink">{{ overview.total_platinums }}</p>
                <p class="text-xs text-ink-subtle uppercase tracking-wide font-medium">Platinas</p>
            </BaseCard>
            <BaseCard
                class="space-y-1">
                <p class="text-2xl font-black text-ink">{{ overview.total_artists_reviewed }}</p>
                <p class="text-xs text-ink-subtle uppercase tracking-wide font-medium">Artistas</p>
            </BaseCard>
            <BaseCard
                class="space-y-1">
                <p class="text-2xl font-black text-ink">{{ overview.average_score?.toFixed(1) }}
                </p>
                <p class="text-xs text-ink-subtle uppercase tracking-wide font-medium">Média</p>
            </BaseCard>
        </div>

        <!-- Tier distribution -->
        <div class="space-y-2">
            <SectionTitle as="p">Distribuição por
                Tier</SectionTitle>
            <div class="space-y-1.5">
                <div v-for="tier in TIERS" :key="tier" class="flex items-center gap-3">
                    <span
                        class="w-5 h-5 rounded-full flex items-center justify-center text-micro font-black flex-shrink-0"
                        :style="{ backgroundColor: TIER_CONFIG[tier]?.bg, color: TIER_CONFIG[tier]?.text }">
                        {{ tier }}
                    </span>
                    <div class="flex-1 h-2 rounded-full bg-chip overflow-hidden">
                        <div class="h-full rounded-full transition-all duration-700" :style="{
                            backgroundColor: TIER_CONFIG[tier]?.bg,
                            width: `${((tierDistribution[tier] || 0) / maxTierCount) * 100}%`
                        }" />
                    </div>
                    <span class="text-xs text-ink-subtle w-6 text-right">{{ tierDistribution[tier] || 0 }}</span>
                </div>
            </div>
        </div>

        <!-- Top artists -->
        <div v-if="topArtists.length" class="space-y-2">
            <SectionTitle as="p">Artistas Mais
                Ouvidos</SectionTitle>
            <div class="space-y-1.5">
                <div v-for="(artist, i) in topArtists" :key="artist.name" class="flex items-center gap-3">
                    <span class="text-xs font-bold text-ink-subtle w-4">{{ i + 1 }}</span>
                    <span class="flex-1 text-sm text-ink-soft truncate">{{ artist.name }}</span>
                    <span class="text-xs text-ink-subtle">{{ artist.count }}</span>
                </div>
            </div>
        </div>

    </div>
</template>