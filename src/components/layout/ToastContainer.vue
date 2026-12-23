<script setup>
import { useToastStore } from '@/stores/toast_store'
import { CheckCircle, XCircle, X } from 'lucide-vue-next'

const toastStore = useToastStore()
</script>

<template>
    <Teleport to="body">
        <div class="fixed top-4 right-4 z-toast flex flex-col gap-2 pointer-events-none">
            <TransitionGroup name="toast">
                <div
                    v-for="toast in toastStore.toasts"
                    :key="toast.id"
                    class="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-card shadow-raised w-80 border text-sm"
                    :class="{
                        'bg-surface border-danger-line text-ink': toast.type === 'error',
                        'bg-surface border-success-line text-ink': toast.type === 'success',
                    }"
                >
                    <XCircle v-if="toast.type === 'error'" class="shrink-0 mt-0.5 text-danger" :size="16" />
                    <CheckCircle v-else class="shrink-0 mt-0.5 text-primary" :size="16" />

                    <span class="flex-1 leading-snug">{{ toast.message }}</span>

                    <button
                        @click="toastStore.remove(toast.id)"
                        class="shrink-0 mt-0.5 text-ink-subtle hover:text-ink-soft transition-colors"
                    >
                        <X :size="14" />
                    </button>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
    transition: all 0.25s ease;
}
.toast-enter-from {
    opacity: 0;
    transform: translateX(16px);
}
.toast-leave-to {
    opacity: 0;
    transform: translateX(16px);
}
.toast-move {
    transition: transform 0.25s ease;
}
</style>