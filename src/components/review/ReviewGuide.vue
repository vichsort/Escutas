<script setup>
defineProps({
    isOwner: { type: Boolean, default: false },
    reviewText: { type: String, default: '' }
})

defineEmits(['blog-post'])
</script>

<template>
    <section class="max-w-3xl space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800/50">

        <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Considerações & Guia
            </h3>
            <button v-if="isOwner" @click="$emit('blog-post')"
                class="text-xs font-medium text-primary hover:underline transition-colors">
                Escrever sobre este disco
            </button>
        </div>

        <p v-if="reviewText" class="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {{ reviewText }}
        </p>

        <p v-else class="text-sm text-gray-400 italic">
            Sem considerações adicionais.
        </p>

    </section>
</template>