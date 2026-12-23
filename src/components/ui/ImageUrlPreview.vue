<script setup>
import { computed, ref } from 'vue'
import { refDebounced } from '@vueuse/core'
import { ImageOff } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })

const props = defineProps({
    url: { type: String, default: '' },
    alt: { type: String, default: '' }
})

// Espera a pessoa terminar de digitar: cada letra seria um endereço diferente que falha
const shownUrl = refDebounced(computed(() => props.url.trim()), 500)
const failedUrl = ref(null)

const hasFailed = computed(() => failedUrl.value === shownUrl.value)
</script>

<template>
    <template v-if="shownUrl && url.trim()">
        <p v-if="hasFailed" role="status"
            class="flex items-start gap-2 px-2 text-sm text-warning">
            <ImageOff :size="16" class="mt-0.5 flex-shrink-0" />
            Não foi possível carregar esta imagem. Confira se o endereço está completo e abre no navegador.
        </p>
        <div v-else v-bind="$attrs" class="rounded-card overflow-hidden bg-fill">
            <img :key="shownUrl" :src="shownUrl" :alt="alt" class="w-full h-full object-cover"
                @error="failedUrl = shownUrl" />
        </div>
    </template>
</template>
