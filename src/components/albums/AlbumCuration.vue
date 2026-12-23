<script setup>
import { computed } from 'vue'
import { Trophy } from 'lucide-vue-next'
import { useAlbumStore } from '@/stores/albums_store'
import { useToast } from '@/composables/useToast'

const props = defineProps({
    // Com `curation`: a situação do álbum na platina, os votos e o do próprio usuário
    album: { type: Object, required: true }
})

const albumStore = useAlbumStore()
const { toastError } = useToast()

const curation = computed(() => props.album.curation)
// A platina é do primeiro artista, mesmo quando o álbum tem outros
const artistName = computed(() => props.album.artists?.[0]?.name ?? props.album.artist)
const isSaving = computed(() => albumStore.pageLoading.curation)

const status = computed(() => {
    if (curation.value.is_canonical) return 'Hoje conta.'
    return curation.value.counts_for_platinum
        ? 'Hoje conta por causa de outra edição. Esta, sozinha, não entra na conta.'
        : 'Hoje não conta.'
})
const totals = computed(() => {
    const { votes_for, votes_against } = curation.value
    if (!votes_for && !votes_against) return 'Ninguém votou ainda.'
    return `${votes_for} ${votes_for === 1 ? 'voto' : 'votos'} para contar, ${votes_against} para não contar.`
})

const OPTIONS = [
    { label: 'Conta', value: true },
    { label: 'Não conta', value: false }
]

const vote = async (value) => {
    if (isSaving.value || value === curation.value.my_vote) return
    try {
        await albumStore.submitCuration(props.album.id, value)
    } catch (err) {
        toastError(err.response?.data?.message || 'Não foi possível registrar o seu voto.')
    }
}
</script>

<template>
    <section class="p-4 rounded-xl bg-surfaceLight dark:bg-surfaceDark/50 border border-gray-200 dark:border-gray-800 space-y-3"
        aria-labelledby="curation-title" :aria-busy="isSaving">
        <h2 id="curation-title" class="flex items-start gap-2 text-sm font-bold text-gray-900 dark:text-white">
            <Trophy :size="16" class="mt-0.5 flex-shrink-0 text-primary" />
            <span class="min-w-0 break-words">Este disco conta para a platina de {{ artistName }}?</span>
        </h2>

        <div aria-live="polite" class="text-sm text-gray-600 dark:text-gray-300">
            <p class="font-medium">{{ status }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ totals }}</p>
        </div>

        <div class="flex gap-2" role="group" aria-label="Seu voto">
            <button v-for="option in OPTIONS" :key="option.label" type="button" @click="vote(option.value)"
                :aria-pressed="curation.my_vote === option.value" :aria-disabled="isSaving"
                class="flex-1 px-3 py-2 rounded-full border text-sm font-medium transition-colors" :class="[
                    curation.my_vote === option.value
                        ? 'bg-primary border-primary text-white'
                        : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5',
                    { 'opacity-60': isSaving }
                ]">
                {{ option.label }}
            </button>
        </div>

        <button v-if="curation.my_vote !== null" type="button" @click="vote(null)" :aria-disabled="isSaving"
            class="text-xs font-medium text-gray-500 dark:text-gray-400 underline hover:text-gray-900 dark:hover:text-white">
            Retirar meu voto
        </button>

        <p class="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            Ganha a platina quem avalia todos os discos que contam. <strong class="font-bold">O voto vale para
            todo mundo:</strong> o lado com mais votos decide, mesmo por um só, e medalhas podem aparecer ou sumir na
            hora. No empate, vale a classificação automática.
        </p>
    </section>
</template>
