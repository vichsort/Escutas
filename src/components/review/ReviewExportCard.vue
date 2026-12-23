<script setup>
import { computed } from 'vue'
import { Disc, Music2 } from 'lucide-vue-next'
import { formatScore } from '@/utils/review_scores'
import { groupByDisc } from '@/utils/discs'
import DiscHeading from '@/components/review/DiscHeading.vue'

const props = defineProps({
    review: { type: Object, required: true }
})

const isLegacy = computed(() => props.review.rating_mode === 'legacy')

const getScoreColor = (score) => {
    if (score >= 9.5) return 'text-score-top'
    if (score >= 8.0) return 'text-score-high'
    if (score >= 6.0) return 'text-score-mid'
    if (score >= 3.0) return 'text-score-low'
    return 'text-score-bad'
}
</script>

<template>
    <div class="bg-surface p-10 rounded-export border border-line shadow-overlay relative flex flex-col h-auto w-full box-border overflow-x-auto">

        <div class="flex gap-10 relative z-10 flex-1 items-start min-w-[700px]">

            <div class="flex flex-col items-center gap-6 w-1/3 min-w-[220px] text-center shrink-0">
                <div class="relative w-full aspect-square rounded-card overflow-hidden shadow-overlay bg-scrim">
                    <img
                        v-if="review.cover_url"
                        :src="review.cover_url"
                        class="w-full h-full object-cover"
                        crossorigin="anonymous"
                    />
                    <div v-else class="w-full h-full flex items-center justify-center">
                        <Disc class="text-ink-subtle" :size="72" />
                    </div>
                </div>

                <div class="w-full space-y-3">
                    <h2 class="text-3xl font-black text-ink leading-normal pb-2 line-clamp-2"
                        :title="review.album_name">
                        {{ review.album_name }}
                    </h2>
                    <p class="text-xl text-ink-muted truncate pb-1">
                        {{ review.artist_name }}
                    </p>
                </div>

                <div class="flex items-center gap-4 px-6 py-3 bg-soft rounded-full border border-line whitespace-nowrap mt-2">
                    <span class="text-sm uppercase font-bold tracking-widest text-ink-subtle">Score Final</span>
                    <span class="text-4xl font-black block leading-none pt-1"
                        :class="getScoreColor(review.average_score)">
                        {{ review.average_score }}
                    </span>
                </div>
            </div>

            <div class="flex-1 flex flex-col min-w-0 self-stretch">
                <div class="flex items-center gap-3 mb-6 shrink-0 border-b border-line pb-4">
                    <Music2 :size="18" class="text-ink-subtle" />
                    <h3 class="text-sm font-bold text-ink-subtle uppercase tracking-widest">
                        Tracklist & Notas
                    </h3>
                </div>

                <div class="flex flex-col gap-0 w-full">
                    <template v-for="disc in groupByDisc(review.tracks)" :key="disc.label">
                        <DiscHeading v-if="disc.label" :label="disc.label" />
                        <div
                            v-for="track in disc.tracks"
                            :key="track.id"
                            class="py-3 px-2 rounded-control border-b border-dashed border-line last:border-0 w-full grid gap-6 items-center"
                            :class="isLegacy ? 'grid-cols-[32px_1fr_112px]' : 'grid-cols-[32px_1fr_48px]'"
                        >
                            <span class="text-sm font-mono text-ink-muted text-center shrink-0">
                                {{ track.track_number }}
                            </span>

                            <span class="text-lg font-medium text-ink-soft truncate min-w-0 block pb-1 leading-relaxed"
                                :title="track.track_name">
                                {{ track.track_name }}
                            </span>

                            <div class="text-lg font-bold font-mono text-right shrink-0"
                                :class="track.is_ignored ? 'text-ink-subtle' : getScoreColor(track.score)">
                                {{ track.is_ignored ? '—' : formatScore(track.score, isLegacy) }}
                            </div>
                        </div>
                    </template>
                </div>
            </div>

        </div>

        <div class="mt-10 pt-6 border-t border-line flex justify-between items-center opacity-60 shrink-0">
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-primary rounded-control flex items-center justify-center text-on-primary font-bold text-sm shadow-raised shadow-primary/20">
                    E
                </div>
                <span class="text-base font-bold tracking-tight">Escutas.app</span>
            </div>
            <span class="text-sm font-medium truncate max-w-[200px]">
                Review por {{ review.author.display_name || 'Usuário do Escutas' }}
            </span>
        </div>

    </div>
</template>