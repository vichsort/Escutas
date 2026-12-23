<script setup>
import { computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import TierBadge from '@/components/review/TierBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    modelValue: {
        type: String,
        required: true
    },
    currentAverage: {
        type: [String, Number],
        required: true
    },
    isSubmitting: {
        type: Boolean,
        default: false
    },
    // Só há classe prevista quando todas as notas são válidas
    showTier: {
        type: Boolean,
        default: false
    },
    submitLabel: {
        type: String,
        default: 'Publicar Review'
    },
    submittingLabel: {
        type: String,
        default: 'Publicando...'
    },
    isReady: {
        type: Boolean,
        default: true
    }
})

const emit = defineEmits(['update:modelValue', 'cancel', 'submit'])

// Facilita o binding do textarea sem quebrar o v-model do pai
const localText = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})
</script>

<template>
    <div class="mt-12 pt-8 border-t border-line flex flex-col gap-8">

        <div class="flex flex-col gap-2">
            <label for="review-text" class="text-sm font-bold text-ink">
                Sua Review (Opcional)
            </label>
            <textarea id="review-text" v-model="localText" rows="5"
                placeholder="O que você achou das texturas sonoras, da produção e da composição deste álbum?"
                class="w-full p-4 text-base rounded-card outline-none resize-y transition-all border shadow-card
                       bg-surface border-line text-ink focus:border-primary focus:ring-1 focus:ring-primary placeholder-ink-subtle"></textarea>
        </div>

        <div
            class="flex flex-col sm:flex-row justify-between items-center gap-6 bg-canvas/80 p-4 rounded-card border border-line">

            <div class="flex items-center gap-3">
                <span class="text-sm uppercase font-bold text-ink-muted tracking-wider">Sua
                    Média</span>
                <span class="text-4xl font-black text-ink tracking-tighter">{{ currentAverage
                    }}</span>
                <TierBadge v-if="showTier" :average="currentAverage" />
            </div>

            <div class="flex items-center gap-4 w-full sm:w-auto">
                <BaseButton variant="ghost" class="flex-1 sm:flex-none" @click="$emit('cancel')">
                    Cancelar
                </BaseButton>

                <BaseButton class="flex-1 sm:flex-none" @click="$emit('submit')" :disabled="isSubmitting || !isReady">
                    <Loader2 v-if="isSubmitting" class="animate-spin" :size="18" />
                    {{ isSubmitting ? submittingLabel : submitLabel }}
                </BaseButton>
            </div>
        </div>

    </div>
</template>