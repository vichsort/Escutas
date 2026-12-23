<script setup>
import { computed } from 'vue'
import { Trophy } from 'lucide-vue-next'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'

const props = defineProps({
    artist: { type: Object, required: true },
    stats: { type: Object, required: true }
})


const genres = computed(() => props.artist.genres?.length ? props.artist.genres.slice(0, 3) : [])

const progressLabel = computed(() =>
    `${props.stats.completed_count} de ${props.stats.total_required} álbuns · ${props.stats.percentage}%`
)
</script>

<template>
    <div class="flex flex-col gap-4 pb-8 border-b border-line">

        <BackButton />

        <SectionTitle as="span">
            Artista
        </SectionTitle>

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div class="flex items-center gap-5">
                <img v-if="artist.image_url" :src="artist.image_url" :alt="artist.name"
                    class="w-16 h-16 rounded-full object-cover shadow-raised flex-shrink-0" />
                <PageTitle size="hero">
                    {{ artist.name }}
                </PageTitle>
            </div>

            <div v-if="stats.is_platinum" class="flex items-center gap-2 md:pb-1 flex-shrink-0">
                <Trophy :size="18" class="text-primary" />
                <span class="text-sm font-bold uppercase tracking-widest text-primary">Platina</span>
            </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap mt-1">
            <template v-if="genres.length">
                <span v-for="genre in genres" :key="genre"
                    class="text-xs font-medium px-2.5 py-1 rounded-full bg-chip text-ink-soft">
                    {{ genre }}
                </span>
                <span class="text-ink-faint mx-1">·</span>
            </template>
            <span class="text-sm text-ink-muted">
                {{ stats.total_required }} álbuns na discografia
            </span>
        </div>

        <div class="mt-2 space-y-1.5">
            <div class="h-1.5 w-full rounded-full bg-chip overflow-hidden">
                <div class="h-full rounded-full bg-primary transition-all duration-700"
                    :style="{ width: `${stats.percentage}%` }" />
            </div>
            <p class="text-xs font-medium text-ink-muted">{{ progressLabel }}</p>
        </div>

    </div>
</template>