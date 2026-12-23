<script setup>
import { computed } from 'vue'
import { Mic2, Trophy } from 'lucide-vue-next'

// `artist` é um item de GET /users/<id>/platinums (PlatinumTrophyOutput no back):
// spotify_artist_id, artist_name, artist_image_url, is_platinum, percentage, ...
const props = defineProps({
    artist: { type: Object, required: true }
})

defineEmits(['click'])

const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const name = computed(() => props.artist.artist_name)
const imageUrl = computed(() => props.artist.artist_image_url)
const isPlatinum = computed(() => props.artist.is_platinum === true)

const dashOffset = computed(() =>
    CIRCUMFERENCE - (props.artist.percentage / 100) * CIRCUMFERENCE
)
</script>

<template>
    <div class="flex flex-col items-center gap-2 cursor-pointer group" @click="$emit('click', artist)">
        <!-- Imagem + anel de progresso -->
        <div class="relative w-16 h-16">
            <svg class="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <!-- Trilha -->
                <circle cx="50" cy="50" :r="RADIUS" fill="none" class="stroke-line"
                    stroke-width="5" />
                <!-- Progresso -->
                <circle cx="50" cy="50" :r="RADIUS" fill="none" class="stroke-primary transition-all duration-700"
                    stroke-width="5" stroke-linecap="round" :stroke-dasharray="CIRCUMFERENCE"
                    :stroke-dashoffset="dashOffset" />
            </svg>

            <!-- Avatar -->
            <div class="absolute inset-1.5 rounded-full overflow-hidden bg-fill">
                <img v-if="imageUrl" :src="imageUrl" :alt="name"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div v-else class="w-full h-full flex items-center justify-center">
                    <Mic2 :size="20" class="text-ink-faint" />
                </div>
            </div>

            <!-- Troféu se platina -->
            <div v-if="isPlatinum"
                class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-raised">
                <Trophy :size="10" class="text-on-primary" />
            </div>
        </div>

        <!-- Nome -->
        <p class="text-xs font-medium text-ink-soft text-center truncate w-full max-w-20">
            {{ name }}
        </p>
    </div>
</template>
