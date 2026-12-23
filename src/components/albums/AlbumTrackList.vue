<script setup>
import { formatDuration } from '@/utils/formatters'
import { groupByDisc } from '@/utils/discs'
import DiscHeading from '@/components/review/DiscHeading.vue'

defineProps({
    tracks: { type: Array, required: true }
})
</script>

<template>
    <div class="space-y-1">
        <template v-for="disc in groupByDisc(tracks)" :key="disc.label">
            <DiscHeading v-if="disc.label" :label="disc.label" />
            <div v-for="track in disc.tracks" :key="track.id" class="flex items-center gap-3 py-1.5 px-2 text-sm">
                <span class="w-6 text-center font-mono text-ink-subtle flex-shrink-0">{{ track.track_number }}</span>
                <span class="flex-1 min-w-0 truncate text-ink" :title="track.name">
                    {{ track.name }}
                </span>
                <span v-if="track.duration_ms" class="text-xs text-ink-muted flex-shrink-0">
                    {{ formatDuration(track.duration_ms) }}
                </span>
            </div>
        </template>
    </div>
</template>
