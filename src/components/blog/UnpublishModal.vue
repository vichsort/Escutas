<script setup>
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

defineProps({
    isOpen: { type: Boolean, required: true },
    isLoading: { type: Boolean, default: false }
})

defineEmits(['close', 'confirm'])
</script>

<template>
    <ConfirmModal :is-open="isOpen" :is-loading="isLoading" title="Voltar para rascunho"
        description="O post sai do ar e só você continua vendo. Se publicar de novo, ele aparece com a data da nova publicação."
        confirm-label="Voltar para rascunho" @confirm="$emit('confirm')" @close="$emit('close')" />
</template>
