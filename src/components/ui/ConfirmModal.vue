<script setup>
import { Loader2 } from 'lucide-vue-next'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps({
    isOpen: { type: Boolean, required: true },
    isLoading: { type: Boolean, default: false },
    title: { type: String, default: 'Confirmar ação' },
    description: { type: String, default: 'Tem certeza que deseja continuar?' },
    confirmLabel: { type: String, default: 'Confirmar' },
    cancelLabel: { type: String, default: 'Cancelar' },
    variant: { type: String, default: 'primary' } // 'primary' | 'danger'
})

defineEmits(['close', 'confirm'])
</script>

<template>
    <BaseModal :is-open="isOpen" :title="title" @close="$emit('close')">

        <p class="text-sm text-ink-muted">{{ description }}</p>

        <template #footer>
            <BaseButton variant="ghost" size="md" @click="$emit('close')" :disabled="isLoading">
                {{ cancelLabel }}
            </BaseButton>

            <BaseButton :variant="variant" size="md" @click="$emit('confirm')" :disabled="isLoading">
                <Loader2 v-if="isLoading" class="animate-spin" :size="18" />
                {{ isLoading ? `${confirmLabel}...` : confirmLabel }}
            </BaseButton>
        </template>

    </BaseModal>
</template>