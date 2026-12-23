<script setup>
import { computed, ref } from 'vue'
import { useInteractionStore } from '@/stores/interaction_store'
import BaseButton from '@/components/ui/BaseButton.vue'

const MAX_LENGTH = 1000 // CommentCreate, na API

const props = defineProps({
    targetType: { type: String, required: true },
    targetId: { type: String, required: true }
})

const interactionStore = useInteractionStore()
const error = ref(null)

const text = computed({
    get: () => interactionStore.getDraft(props.targetType, props.targetId),
    set: (value) => interactionStore.setDraft(props.targetType, props.targetId, value)
})
const isSending = computed(() => interactionStore.isLoading.send)

// Se falhar, o texto continua no campo
const handleSubmit = async () => {
    if (!text.value.trim() || isSending.value) return
    error.value = null
    try {
        await interactionStore.addComment(text.value.trim())
    } catch (err) {
        // O api_service já avisa no 429
        if (err.response?.status !== 429) {
            error.value = err.response?.data?.message || 'Erro ao enviar o comentário. Tente de novo.'
        }
    }
}
</script>

<template>
    <form class="space-y-3" @submit.prevent="handleSubmit">
        <textarea v-model="text" rows="3" :maxlength="MAX_LENGTH" :readonly="isSending" aria-label="Seu comentário"
            placeholder="Escreva um comentário"
            class="w-full p-4 text-base rounded-xl outline-none resize-y transition-all border bg-surfaceLight border-gray-200 text-gray-900 focus:border-primary focus:ring-1 focus:ring-primary placeholder-gray-400 dark:bg-surfaceDark dark:border-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-primary" />

        <p v-if="error" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ error }}</p>

        <div class="flex flex-wrap items-center justify-between gap-4">
            <span class="text-xs text-gray-500 dark:text-gray-400">{{ text.length }}/{{ MAX_LENGTH }}</span>
            <BaseButton type="submit" class="!px-5 !py-2 text-sm disabled:opacity-50"
                :disabled="!text.trim() || isSending">
                {{ isSending ? 'Enviando...' : 'Comentar' }}
            </BaseButton>
        </div>
    </form>
</template>
