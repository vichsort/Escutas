<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { Check, CloudOff, Loader2, TriangleAlert } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { useBlogEditor } from '@/composables/useBlogEditor'
import { TITLE_MIN } from '@/utils/post_errors'
import { formatDateTime } from '@/utils/formatters'
import PostEditor from '@/components/blog/PostEditor.vue'
import UnpublishModal from '@/components/blog/UnpublishModal.vue'
import ImageUrlPreview from '@/components/ui/ImageUrlPreview.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
    postId: { type: String, default: null }
})

const route = useRoute()
const router = useRouter()
const { toastError, toastSuccess } = useToast()

const {
    title, coverImageUrl, editorInstance, isSaving, isPublishing, error, loadError, saveStatus, isLoaded, isReady,
    isPublished, savedPostId, pendingCopy, hasLocalCopy,
    save, retrySave, deleteDraft, handleChange, restoreCopy, discardCopy, saveBeforeLeave, cancelLeave, loadPost, initWithMention
} = useBlogEditor(props.postId)

const STATUS = {
    saving: { icon: Loader2, text: 'Salvando...' },
    pending: { text: 'Alterações ainda não salvas.' },
    saved: { icon: Check, text: 'Salvo' },
    failed: { icon: TriangleAlert, isProblem: true },
    'local-untitled': {
        icon: CloudOff,
        text: `Guardado só neste navegador. Para salvar na sua conta, dê um título com pelo menos ${TITLE_MIN} caracteres.`
    },
    'local-published': {
        icon: CloudOff,
        text: 'Alterações guardadas só neste navegador. Elas vão ao ar quando você atualizar.'
    },
    unsaved: {
        icon: TriangleAlert, isProblem: true,
        text: 'Não foi possível guardar o texto neste navegador. Salve antes de sair.'
    }
}
const isBusy = computed(() => !isReady.value || isSaving.value || isPublishing.value)
const status = computed(() => STATUS[saveStatus.value])

// O texto da cópia, sem as marcações, só para a pessoa reconhecer
const copyExcerpt = computed(() => {
    if (!pendingCopy.value) return ''
    const doc = new DOMParser().parseFromString(pendingCopy.value.content.replace(/<\/(p|h\d|li)>/g, '$& '), 'text/html')
    return doc.body.textContent.trim().slice(0, 200)
})

const postEditorRef = ref(null)

const onEditorReady = () => {
    if (postEditorRef.value?.editor) {
        editorInstance.value = postEditorRef.value.editor
    }
}

onMounted(async () => {
    await Promise.resolve()
    onEditorReady()

    if (props.postId) await loadPost()

    const { mentionType, mentionId, mentionName, cover } = route.query
    if (!mentionType || !mentionId || !mentionName) return
    // Espera a escolha sobre o texto guardado: restaurar troca todo o conteúdo do editor
    const addMention = () => initWithMention(mentionType, mentionId, mentionName, cover)
    if (isReady.value) addMention()
    else watch(isReady, addMention, { once: true })
})

const isDiscardModalOpen = ref(false)

const confirmDiscard = () => {
    isDiscardModalOpen.value = false
    discardCopy()
}

const isUnpublishModalOpen = ref(false)

// O texto na tela vai junto: o que ainda não tinha ido ao ar fica salvo no rascunho
const confirmUnpublish = async () => {
    const post = await save('DRAFT')
    isUnpublishModalOpen.value = false
    if (post) toastSuccess('O post voltou para rascunho.')
}

const isDeleteModalOpen = ref(false)
const isDeleting = ref(false)

const confirmDelete = async () => {
    isDeleting.value = true
    try {
        await deleteDraft()
        toastSuccess('Rascunho excluído.')
        router.push({ name: 'blog-my-posts' })
    } catch (e) {
        toastError(e.response?.data?.message || 'Erro ao excluir o rascunho.')
    } finally {
        isDeleting.value = false
        isDeleteModalOpen.value = false
    }
}

const isLeaveModalOpen = ref(false)
let answerLeave = null

const closeLeaveModal = (shouldLeave) => {
    isLeaveModalOpen.value = false
    answerLeave?.(shouldLeave)
    answerLeave = null
}

const confirmLeave = () => {
    // Outra navegação com a pergunta aberta: a anterior fica cancelada
    answerLeave?.(false)
    isLeaveModalOpen.value = true
    return new Promise((resolve) => { answerLeave = resolve })
}

const handleLeave = async (to) => {
    // Troca de URL do primeiro salvamento: continua no mesmo post
    if (to.name === 'blog-edit' && to.params.id === savedPostId.value) return
    if (await saveBeforeLeave()) return
    if (await confirmLeave()) return
    cancelLeave()
    return false
}

onBeforeRouteLeave(handleLeave)
onBeforeRouteUpdate(handleLeave)

defineExpose({ savedPostId })
</script>

<template>
    <div class="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <!-- Header -->
        <div class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
                {{ savedPostId ? 'Editar post' : 'Novo post' }}
            </h1>
            <div class="flex flex-wrap items-center gap-2">
                <template v-if="isPublished">
                    <BaseButton variant="ghost" :disabled="isBusy" @click="isUnpublishModalOpen = true">
                        Voltar para rascunho
                    </BaseButton>
                    <BaseButton variant="primary" :disabled="isBusy" @click="save('PUBLISHED')">
                        {{ isPublishing ? 'Atualizando...' : 'Atualizar' }}
                    </BaseButton>
                </template>
                <template v-else>
                    <BaseButton v-if="savedPostId" variant="ghost" class="!text-red-600 dark:!text-red-400"
                        :disabled="isBusy" @click="isDeleteModalOpen = true">
                        Excluir
                    </BaseButton>
                    <BaseButton variant="ghost" :disabled="isBusy" @click="save()">
                        {{ isSaving ? 'Salvando...' : 'Salvar rascunho' }}
                    </BaseButton>
                    <BaseButton variant="primary" :disabled="isBusy" @click="save('PUBLISHED')">
                        {{ isPublishing ? 'Publicando...' : 'Publicar' }}
                    </BaseButton>
                </template>
            </div>
        </div>

        <div role="status" class="min-h-[1.25rem] text-sm">
            <p v-if="status" class="flex flex-wrap items-center gap-x-2 gap-y-1"
                :class="status.isProblem ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'">
                <component :is="status.icon" v-if="status.icon" :size="16" class="flex-shrink-0"
                    :class="{ 'animate-spin': saveStatus === 'saving' }" aria-hidden="true" />
                <template v-if="saveStatus === 'failed'">
                    <span>Falhou: {{ error }}</span>
                    <button type="button" class="font-medium underline" @click="retrySave">Tentar de novo</button>
                </template>
                <span v-else class="flex-1 min-w-0">{{ status.text }}</span>
            </p>
        </div>

        <div v-if="loadError" class="flex flex-wrap items-center gap-3" role="alert">
            <p class="text-sm text-red-600 dark:text-red-400">{{ loadError }}</p>
            <BaseButton variant="secondary" class="!px-4 !py-1.5 text-sm" @click="loadPost">Tentar de novo</BaseButton>
        </div>
        <p v-else-if="!isLoaded" class="text-sm text-gray-400">Carregando...</p>

        <!-- Texto de outra vez que não chegou à API: decide antes de escrever, para um não apagar o outro -->
        <section v-else-if="pendingCopy" aria-labelledby="copy-title"
            class="p-5 space-y-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-surfaceDark">
            <div class="space-y-1">
                <h2 id="copy-title" class="font-semibold text-gray-900 dark:text-white">
                    Há um texto que não foi salvo na sua conta
                </h2>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Guardado neste navegador em {{ formatDateTime(pendingCopy.savedAt) }}.
                </p>
            </div>
            <div class="p-4 rounded-xl bg-gray-50 dark:bg-gray-900 text-sm break-words">
                <p class="font-medium text-gray-900 dark:text-white">{{ pendingCopy.title || 'Sem título' }}</p>
                <p v-if="copyExcerpt" class="mt-1 text-gray-600 dark:text-gray-300 line-clamp-3">{{ copyExcerpt }}</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <BaseButton class="!px-5 !py-2 text-sm" @click="restoreCopy">Restaurar</BaseButton>
                <BaseButton variant="ghost" class="!px-5 !py-2 text-sm !text-red-600 dark:!text-red-400"
                    @click="isDiscardModalOpen = true">
                    Descartar
                </BaseButton>
            </div>
        </section>

        <!-- Só libera a edição com o post carregado; v-show mantém o editor montado -->
        <div v-show="isReady" class="space-y-6">

            <!-- Campos -->
            <BaseInput v-model="title" @update:model-value="handleChange" placeholder="Título do post"
                aria-label="Título do post" />

            <BaseInput v-model="coverImageUrl" @update:model-value="handleChange"
                placeholder="URL da imagem de capa (opcional)" aria-label="URL da imagem de capa" />

            <ImageUrlPreview :url="coverImageUrl" alt="Capa do post" class="aspect-video" />

            <!-- Editor -->
            <PostEditor ref="postEditorRef" :model-value="''" :on-update="handleChange" @vue:mounted="onEditorReady" />

        </div>

        <ConfirmModal :is-open="isDiscardModalOpen" title="Descartar texto"
            description="O texto guardado neste navegador será apagado. Essa ação não pode ser desfeita. Deseja continuar?"
            confirm-label="Descartar" variant="danger"
            @confirm="confirmDiscard" @close="isDiscardModalOpen = false" />

        <UnpublishModal :is-open="isUnpublishModalOpen" :is-loading="isSaving" @confirm="confirmUnpublish"
            @close="isUnpublishModalOpen = false" />

        <ConfirmModal :is-open="isDeleteModalOpen" :is-loading="isDeleting" title="Excluir rascunho"
            description="Essa ação não pode ser desfeita. Deseja continuar?" confirm-label="Excluir" variant="danger"
            @confirm="confirmDelete" @close="isDeleteModalOpen = false" />

        <ConfirmModal :is-open="isLeaveModalOpen" title="Sair sem salvar?"
            :description="hasLocalCopy
                ? 'As alterações ainda não foram para a sua conta. Elas ficam guardadas neste navegador, e você pode continuar quando voltar.'
                : 'Há alterações neste post que ainda não foram salvas. Se você sair agora, elas serão perdidas.'"
            confirm-label="Sair sem salvar" cancel-label="Continuar editando" variant="danger"
            @close="closeLeaveModal(false)" @confirm="closeLeaveModal(true)" />

    </div>
</template>