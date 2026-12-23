<script setup>
import SectionTitle from '@/components/ui/SectionTitle.vue'

defineProps({
    isOwner: { type: Boolean, default: false },
    reviewText: { type: String, default: '' }
})

defineEmits(['blog-post'])
</script>

<template>
    <section class="max-w-3xl space-y-4 pt-4 border-t border-line">

        <div class="flex items-center justify-between">
            <SectionTitle as="h3">
                Considerações & Guia
            </SectionTitle>
            <button v-if="isOwner" @click="$emit('blog-post')"
                class="text-xs font-medium text-primary hover:underline transition-colors">
                Escrever sobre este disco
            </button>
        </div>

        <p v-if="reviewText" class="text-ink-soft leading-relaxed whitespace-pre-wrap">
            {{ reviewText }}
        </p>

        <p v-else class="text-sm text-ink-subtle italic">
            Sem considerações adicionais.
        </p>

    </section>
</template>