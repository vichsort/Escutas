<script setup>
import { computed, nextTick, ref } from 'vue'
import { Download, Loader2 } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { useToast } from '@/composables/useToast'
import { downloadAsImage, findLoadableImages } from '@/utils/export_image'
import { latestPerAlbum } from '@/utils/tierlist'
import { getUserName } from '@/utils/users'
import TierlistBoard from '@/components/me/TierlistBoard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    reviews: { type: Array, required: true }, // todas, inclusive as privadas e as repetidas
    tier: { type: String, default: null },
    title: { type: String, default: 'Tierlist' },
    detail: { type: String, default: '' }, // complemento do subtítulo, como o texto buscado
    filename: { type: String, required: true }
})

const authStore = useAuthStore()
const { toastError } = useToast()

const inTier = (reviews) => props.tier ? reviews.filter(review => review.tier === props.tier) : reviews

// A imagem é para postar: as reviews privadas ficam de fora. Elas saem antes de escolher a review
// de cada álbum, para um álbum com uma review pública aparecer com ela
const publicReviews = computed(() => inTier(latestPerAlbum(props.reviews.filter(review => !review.is_private))))
const hasPrivate = computed(() => inTier(props.reviews).some(review => review.is_private))

const cardRef = ref(null)
const exportedReviews = ref(null) // o card só é montado durante a exportação
const isExporting = ref(false)
const missingCovers = ref(0)

const subtitle = computed(() => {
    const count = publicReviews.value.length
    return [`${count} ${count === 1 ? 'álbum' : 'álbuns'}`, props.detail].filter(Boolean).join(' · ')
})

const handleExport = async () => {
    if (isExporting.value) return
    isExporting.value = true
    missingCovers.value = 0
    try {
        const reviews = publicReviews.value
        const loadable = await findLoadableImages(reviews.map(review => review.cover_url))
        // A capa que não carregou sai com o nome do álbum no lugar
        exportedReviews.value = reviews.map(review =>
            loadable.has(review.cover_url) ? review : { ...review, cover_url: null })
        missingCovers.value = reviews.filter(({ cover_url }) => cover_url && !loadable.has(cover_url)).length
        await nextTick()
        await downloadAsImage(cardRef.value, props.filename)
    } catch (err) {
        console.error('Erro ao exportar a tierlist:', err)
        missingCovers.value = 0
        toastError('Não foi possível gerar a imagem.')
    } finally {
        exportedReviews.value = null
        isExporting.value = false
    }
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <BaseButton variant="secondary" type="button" :disabled="!publicReviews.length || isExporting"
            class="!px-5 !py-2.5 text-sm disabled:opacity-50 disabled:pointer-events-none" @click="handleExport">
            <Loader2 v-if="isExporting" :size="16" class="animate-spin" />
            <Download v-else :size="16" />
            {{ isExporting ? 'Exportando...' : 'Exportar imagem' }}
        </BaseButton>

        <p v-if="hasPrivate" class="text-sm text-gray-500 dark:text-gray-400">
            Reviews privadas ficam fora da imagem.
        </p>
        <p v-if="missingCovers" class="text-sm text-gray-500 dark:text-gray-400" role="status">
            {{ missingCovers === 1 ? '1 capa não carregou e saiu' : `${missingCovers} capas não carregaram e saíram` }}
            só com o nome do álbum.
        </p>

        <!-- Fora da tela, só enquanto a imagem é gerada -->
        <div v-if="exportedReviews" class="fixed top-0 -left-[9999px]" aria-hidden="true">
            <div ref="cardRef"
                class="w-[1020px] p-8 box-border space-y-5 bg-backgroundLight dark:bg-backgroundDark text-gray-900 dark:text-white">
                <div>
                    <h2 class="text-3xl font-bold leading-normal">{{ title }}</h2>
                    <p class="text-base leading-normal text-gray-500 dark:text-gray-400">{{ subtitle }}</p>
                </div>
                <TierlistBoard :reviews="exportedReviews" :tier="tier" is-export />
                <div class="flex justify-between items-center gap-6 text-base leading-normal">
                    <span class="font-bold shrink-0 pb-1">Escutas.app</span>
                    <span class="truncate min-w-0 pb-1 text-gray-500 dark:text-gray-400">{{ getUserName(authStore.user) }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
