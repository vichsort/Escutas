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
            class="w-full p-4 text-base rounded-card outline-none resize-y transition-all border bg-surface border-line text-ink focus:border-primary focus:ring-1 focus:ring-primary placeholder-ink-subtle" />

        <p v-if="error" class="text-sm text-danger" role="alert">{{ error }}</p>

        <div class="flex flex-wrap items-center justify-between gap-4">
            <span class="text-xs text-ink-muted">{{ text.length }}/{{ MAX_LENGTH }}</span>
            <BaseButton type="submit" size="sm"
                :disabled="!text.trim() || isSending">
                {{ isSending ? 'Enviando...' : 'Comentar' }}
            </BaseButton>
        </div>
    </form>
</template>
