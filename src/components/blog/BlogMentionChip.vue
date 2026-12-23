<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Disc, Mic2, BookOpen, Music } from 'lucide-vue-next'
import { useMentionRoute } from '@/composables/useMentionRoute'

const props = defineProps({
    mention: { type: Object, required: true }
})

const router = useRouter()
const { getMentionRoute } = useMentionRoute()

const TYPE_CONFIG = {
    ARTIST: { icon: Mic2, label: 'Artista', color: 'bg-accent-soft text-accent' },
    ALBUM: { icon: Disc, label: 'Álbum', color: 'bg-info-soft text-info' },
    TRACK: { icon: Music, label: 'Faixa', color: 'bg-success-soft text-success' },
    REVIEW: { icon: BookOpen, label: 'Review', color: 'bg-warning-soft text-warning' }
}

const config = computed(() => TYPE_CONFIG[props.mention.target_type] ?? TYPE_CONFIG.REVIEW)

const route = computed(() => getMentionRoute(props.mention))

const handleClick = () => {
    if (route.value) router.push(route.value)
}
</script>

<template>
    <span @click="handleClick"
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-control text-sm font-medium"
        :class="[config.color, { 'cursor-pointer transition-opacity hover:opacity-80': route }]" :title="`${config.label}: ${mention.target_name}`">
        <component :is="config.icon" :size="12" aria-hidden="true" />
        {{ mention.target_name }}
    </span>
</template>