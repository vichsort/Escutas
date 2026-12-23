<script setup>
import { X, Maximize2 } from 'lucide-vue-next'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import IconButton from '@/components/ui/IconButton.vue'

defineProps({
    isOpen: {
        type: Boolean,
        required: true
    },
    title: {
        type: String,
        default: ''
    },
    showCloseButton: {
        type: Boolean,
        default: true
    },
    showExpandButton: {
        type: Boolean,
        default: false
    }
})

defineEmits(['close', 'expand'])
</script>

<template>
    <Teleport to="body">
        <div v-if="isOpen" @click.self="$emit('close')"
            class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-backdrop backdrop-blur-sm animate-in fade-in duration-200">

            <div
                class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-card shadow-overlay overflow-hidden animate-in zoom-in-95 duration-200
                        bg-surface text-ink border border-line">

                <div
                    class="flex flex-col gap-4 p-6 border-b border-line bg-canvas">
                    <slot name="header">
                        <div class="flex items-center justify-between"
                            v-if="title || showCloseButton || showExpandButton">
                            <SectionTitle variant="heading">{{ title }}</SectionTitle>

                            <div class="flex items-center gap-1">
                                <IconButton v-if="showExpandButton" @click="$emit('expand')" title="Expandir">
                                    <Maximize2 :size="20" />
                                </IconButton>

                                <IconButton v-if="showCloseButton" @click="$emit('close')" title="Fechar">
                                    <X :size="24" />
                                </IconButton>
                            </div>
                        </div>
                    </slot>
                </div>

                <div class="flex-1 overflow-y-auto p-6">
                    <slot></slot>
                </div>

                <div v-if="$slots.footer"
                    class="p-4 border-t border-line bg-canvas flex justify-end items-center gap-4">
                    <slot name="footer"></slot>
                </div>

            </div>
        </div>
    </Teleport>
</template>