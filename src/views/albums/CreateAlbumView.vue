<script setup>
import { nextTick, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowDown, ArrowUp, ClipboardList, Plus, X } from 'lucide-vue-next'
import { ALBUM_LIMITS, useCreateAlbum } from '@/composables/useCreateAlbum'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import ImageUrlPreview from '@/components/ui/ImageUrlPreview.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import IconButton from '@/components/ui/IconButton.vue'
import BackButton from '@/components/ui/BackButton.vue'

const route = useRoute()

// Depois de criar, abre a avaliação pelo spotify_album_id do álbum novo
const {
    name, artist, coverUrl, tracks, errors, hasErrors, isSubmitting, submitError, isCreated, hasUnsavedChanges,
    addTrack, removeTrack, moveTrack, addTrackList, submit
} = useCreateAlbum(String(route.query.name ?? ''))

const listRef = ref(null)
const isPasteOpen = ref(false)
const pastedText = ref('')
const announcement = ref('')

const { isLeaveModalOpen, closeLeaveModal } = useLeaveGuard(() =>
    hasUnsavedChanges() || (!isCreated.value && !!pastedText.value.trim()))

const focusTrack = async (index) => {
    await nextTick()
    listRef.value?.querySelectorAll('[data-track-name] input')[index]?.focus()
}

const handleAdd = () => {
    addTrack()
    focusTrack(tracks.value.length - 1)
}

// Enter passa para a próxima faixa, criando-a se for a última
const handleEnter = (index) => {
    if (index === tracks.value.length - 1) handleAdd()
    else focusTrack(index + 1)
}

const handleRemove = (index) => {
    removeTrack(index)
    focusTrack(Math.min(index, tracks.value.length - 1))
}

const handleMove = async (index, step) => {
    moveTrack(index, step)
    announcement.value = `Faixa movida para a posição ${index + step + 1}.`
    // O foco acompanha a faixa. Na ponta da lista, o botão usado fica desligado: vai para o outro
    await nextTick()
    const buttons = listRef.value?.children[index + step]?.querySelectorAll('[data-move]') ?? []
    ;[...buttons].sort((a) => (Number(a.dataset.move) === step ? -1 : 1)).find(button => !button.disabled)?.focus()
}

const insertPasted = (text, index) => {
    const count = addTrackList(text, index)
    announcement.value = count === 1 ? '1 faixa adicionada.' : `${count} faixas adicionadas.`
}

const handlePasteList = () => {
    insertPasted(pastedText.value)
    pastedText.value = ''
    isPasteOpen.value = false
}

// Várias linhas coladas direto no nome de uma faixa também viram várias faixas
const handlePasteInName = (event, index) => {
    const text = event.clipboardData?.getData('text') ?? ''
    if (!/\S\s*\r?\n\s*\S/.test(text)) return
    event.preventDefault()
    insertPasted(text, index + 1)
}

</script>

<template>
    <BasePage size="narrow" class="space-y-8">

        <header class="space-y-4">
            <BackButton />
            <div>
                <PageTitle>Criar álbum</PageTitle>
                <p class="mt-1 text-sm text-ink-muted">
                    Para álbuns que não estão no Spotify. Depois de criar, você já pode avaliar.
                </p>
            </div>
        </header>

        <form class="space-y-8" novalidate @submit.prevent="submit">

            <div class="space-y-4">
                <div>
                    <BaseInput v-model="name" label="Nome do álbum" aria-label="Nome do álbum"
                        :maxlength="ALBUM_LIMITS.name" />
                    <p v-if="errors.name" class="mt-1 ml-2 text-sm text-danger">{{ errors.name }}</p>
                </div>
                <div>
                    <BaseInput v-model="artist" label="Artista" aria-label="Artista"
                        :maxlength="ALBUM_LIMITS.artist" />
                    <p v-if="errors.artist" class="mt-1 ml-2 text-sm text-danger">{{ errors.artist }}</p>
                </div>
                <div class="space-y-3">
                    <BaseInput v-model="coverUrl" label="Capa (opcional)" aria-label="Endereço da imagem da capa"
                        placeholder="https://site.com/capa.jpg" :maxlength="ALBUM_LIMITS.coverUrl" />
                    <p v-if="errors.coverUrl" class="ml-2 text-sm text-danger">{{ errors.coverUrl }}</p>
                    <ImageUrlPreview :url="coverUrl" alt="Capa do álbum" class="w-40 aspect-square" />
                </div>
            </div>

            <section class="space-y-4" aria-labelledby="tracks-title">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <SectionTitle id="tracks-title" variant="heading">Faixas</SectionTitle>
                    <BaseButton type="button" variant="secondary" size="sm"
                        :aria-expanded="isPasteOpen" @click="isPasteOpen = !isPasteOpen">
                        <ClipboardList :size="16" />
                        Colar várias
                    </BaseButton>
                </div>

                <BaseCard v-if="isPasteOpen"
                    class="space-y-3">
                    <label for="paste-tracks" class="block text-sm text-ink-soft">
                        Uma faixa por linha. A numeração e a duração no fim da linha são reconhecidas.
                    </label>
                    <textarea id="paste-tracks" v-model="pastedText" rows="6"
                        :placeholder="'1. Abertura 2:10\n2. Segunda faixa 3:45'"
                        class="w-full p-4 text-base rounded-card outline-none resize-y transition-all border bg-field border-line text-ink focus:border-primary focus:ring-1 focus:ring-primary placeholder-ink-subtle" />
                    <BaseButton type="button" size="sm"
                        :disabled="!pastedText.trim()" @click="handlePasteList">
                        Adicionar faixas
                    </BaseButton>
                </BaseCard>

                <ol ref="listRef" class="space-y-3">
                    <li v-for="(track, index) in tracks" :key="track.key">
                        <div class="flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-1">
                            <span class="w-6 text-center text-sm font-mono text-ink-muted">{{ index + 1 }}</span>
                            <BaseInput v-model="track.name" data-track-name class="flex-1 min-w-0"
                                placeholder="Nome da faixa" :aria-label="`Nome da faixa ${index + 1}`"
                                @keydown.enter.prevent="handleEnter(index)" @paste="handlePasteInName($event, index)" />
                            <BaseInput v-model="track.duration" class="w-24 flex-shrink-0" placeholder="3:45"
                                :aria-label="`Duração da faixa ${index + 1} (opcional)`"
                                @keydown.enter.prevent="handleEnter(index)" />
                            <div class="flex items-center w-full justify-end sm:w-auto">
                                <IconButton data-move="-1" :disabled="index === 0"
                                    :aria-label="`Subir a faixa ${index + 1}`" title="Subir" @click="handleMove(index, -1)">
                                    <ArrowUp :size="16" />
                                </IconButton>
                                <IconButton data-move="1"
                                    :disabled="index === tracks.length - 1" :aria-label="`Descer a faixa ${index + 1}`"
                                    title="Descer" @click="handleMove(index, 1)">
                                    <ArrowDown :size="16" />
                                </IconButton>
                                <IconButton :aria-label="`Remover a faixa ${index + 1}`"
                                    title="Remover" @click="handleRemove(index)">
                                    <X :size="16" />
                                </IconButton>
                            </div>
                        </div>
                        <p v-if="errors.tracks[track.key]" class="ml-8 mt-1 text-sm text-danger">
                            {{ errors.tracks[track.key] }}
                        </p>
                    </li>
                </ol>

                <p v-if="errors.list" class="text-sm text-danger">{{ errors.list }}</p>
                <p class="sr-only" role="status">{{ announcement }}</p>

                <BaseButton type="button" variant="ghost" size="sm" @click="handleAdd">
                    <Plus :size="16" />
                    Adicionar faixa
                </BaseButton>
            </section>

            <div class="space-y-3">
                <p v-if="submitError || hasErrors" role="alert" class="text-sm text-danger">
                    {{ submitError || 'Confira os campos marcados acima.' }}
                </p>
                <BaseButton type="submit" :disabled="isSubmitting">
                    {{ isSubmitting ? 'Criando...' : 'Criar e avaliar' }}
                </BaseButton>
            </div>
        </form>

        <ConfirmModal :is-open="isLeaveModalOpen" title="Sair sem salvar?"
            description="Este álbum ainda não foi criado. Se você sair agora, o que você preencheu será perdido."
            confirm-label="Sair sem salvar" cancel-label="Continuar editando" variant="danger"
            @close="closeLeaveModal(false)" @confirm="closeLeaveModal(true)" />
    </BasePage>
</template>
