<script setup>
import { MoreVertical, PenTool } from 'lucide-vue-next'
import IconButton from '@/components/ui/IconButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps({
    track: {
        type: Object,
        required: true
    },
    isMenuOpen: { type: Boolean, default: false }
})

// O evento vai junto: o menu abre onde foi o clique, ou embaixo do botão
defineEmits(['rate', 'open-menu', 'toggle-menu'])
</script>

<template>
    <div
        @contextmenu.prevent="$emit('open-menu', $event)"
        class="bg-gradient-to-r from-primary/10 to-transparent p-6 rounded-card border border-primary/20 flex flex-col md:flex-row items-center gap-6 animate-in fade-in slide-in-from-bottom-4">

        <div class="relative w-20 h-20 flex-shrink-0">
            <img :src="track.album.cover_url" :alt="track.track_name"
                class="w-full h-full rounded-card shadow-raised object-cover" />
        </div>

        <div class="text-center md:text-left">
            <span class="text-xs font-bold text-primary uppercase tracking-wider mb-1 block">
                {{ track.is_playing ? 'Ouvindo agora' : 'Pausado' }}
            </span>
            <h2 class="text-xl font-bold text-ink leading-tight">
                {{ track.track_name }}
            </h2>
            <p class="text-ink-soft">
                {{ track.album.artist }}
            </p>
        </div>

        <div class="md:ml-auto mt-2 md:mt-0 flex flex-wrap items-center justify-center gap-2 md:flex-shrink-0">
            <BaseButton size="md" @click="$emit('rate')">
                <PenTool :size="16" />
                Avaliar
            </BaseButton>
            <IconButton @click="$emit('toggle-menu', $event)" aria-haspopup="menu" :aria-expanded="isMenuOpen"
                aria-label="Mais opções" title="Mais opções">
                <MoreVertical :size="20" />
            </IconButton>
        </div>

    </div>
</template>