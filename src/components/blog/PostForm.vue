<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { useBlogEditor } from '@/composables/useBlogEditor'
import PostEditor from '@/components/blog/PostEditor.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
    postId: { type: String, default: null }
})

const route = useRoute()

const { title, coverImageUrl, editorInstance, isSaving, isPublishing, error, isLoaded, isPublished, savedPostId, save, markDirty, scheduleAutosave, saveBeforeLeave, cancelLeave, loadPost, initWithMention } = useBlogEditor(props.postId)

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

    const { mentionType, mentionId, mentionName } = route.query
    if (mentionType && mentionId && mentionName) {
        initWithMention(mentionType, mentionId, mentionName)
    }
})

const handleUpdate = () => {
    scheduleAutosave()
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
        <div class="flex items-center justify-between">
            <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
                {{ savedPostId ? 'Editar post' : 'Novo post' }}
            </h1>
            <div class="flex items-center gap-2">
                <span v-if="error" class="text-sm text-red-500">{{ error }}</span>
                <BaseButton variant="ghost" :disabled="!isLoaded || isSaving || isPublishing" @click="save(false)">
                    {{ isSaving ? 'Salvando...' : isPublished ? 'Salvar alterações' : 'Salvar rascunho' }}
                </BaseButton>
                <BaseButton variant="primary" :disabled="!isLoaded || isSaving || isPublishing" @click="save(true)">
                    {{ isPublishing ? 'Publicando...' : 'Publicar' }}
                </BaseButton>
            </div>
        </div>

        <p v-if="!isLoaded && !error" class="text-sm text-gray-400">Carregando...</p>

        <!-- Só libera a edição com o post carregado; v-show mantém o editor montado -->
        <div v-show="isLoaded" class="space-y-6">

            <!-- Campos -->
            <BaseInput v-model="title" @update:model-value="markDirty" placeholder="Título do post" />

            <BaseInput v-model="coverImageUrl" @update:model-value="markDirty" placeholder="URL da imagem de capa (opcional)" />

            <!-- Preview da capa -->
            <div v-if="coverImageUrl" class="rounded-xl overflow-hidden aspect-video bg-gray-100 dark:bg-gray-800">
                <img :src="coverImageUrl" alt="Capa do post" class="w-full h-full object-cover"
                    @error="coverImageUrl = ''" />
            </div>

            <!-- Editor -->
            <PostEditor ref="postEditorRef" :model-value="''" :on-update="handleUpdate" @vue:mounted="onEditorReady" />

        </div>

        <ConfirmModal :is-open="isLeaveModalOpen" title="Sair sem salvar?"
            description="Há alterações neste post que ainda não foram salvas. Se você sair agora, elas serão perdidas."
            confirm-label="Sair sem salvar" cancel-label="Continuar editando" variant="danger"
            @close="closeLeaveModal(false)" @confirm="closeLeaveModal(true)" />

    </div>
</template>