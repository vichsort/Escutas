<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Lock } from 'lucide-vue-next'

const props = defineProps({
    review: { type: Object, required: true },
    // Na imagem exportada: tamanho fixo, sem link. O crossorigin permite ler a capa ao gerar o PNG
    isExport: { type: Boolean, default: false }
})

const hasFailed = ref(false)

const label = computed(() => {
    const { album_name, artist_name, average_score, is_private } = props.review
    return `${album_name}, ${artist_name} · ${average_score?.toFixed(1)}${is_private ? ' · privada' : ''}`
})
</script>

<template>
    <component :is="isExport ? 'div' : RouterLink"
        v-bind="isExport ? {} : { to: { name: 'review-details', params: { id: review.id } }, title: label, 'aria-label': label }"
        class="group relative block overflow-hidden rounded bg-gray-200 dark:bg-gray-700"
        :class="isExport ? 'w-20 h-20' : 'w-14 h-14 md:w-20 md:h-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'">
        <img v-if="review.cover_url && !hasFailed" :src="review.cover_url" alt=""
            :crossorigin="isExport ? 'anonymous' : null" :loading="isExport ? 'eager' : 'lazy'"
            class="w-full h-full object-cover" :class="{ 'group-hover:scale-105 transition-transform duration-300': !isExport }"
            @error="hasFailed = true" />

        <!-- Sem capa: o nome do álbum no lugar -->
        <span v-else
            class="block h-full p-1 overflow-hidden text-[10px] leading-[14px] font-medium break-words text-gray-700 dark:text-gray-200">
            {{ review.album_name }}
        </span>

        <span v-if="review.is_private && !isExport"
            class="absolute bottom-0.5 right-0.5 p-0.5 rounded bg-black/70 text-white">
            <Lock :size="10" />
        </span>
    </component>
</template>
