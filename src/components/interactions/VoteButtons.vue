<script setup>
import { computed } from 'vue'
import { ThumbsDown, ThumbsUp } from 'lucide-vue-next'

const props = defineProps({
    votes: { type: Object, default: null },
    canVote: { type: Boolean, default: false },
    isVoting: { type: Boolean, default: false },
    // Nos comentários: menor, para não competir com os votos da review ou do post
    compact: { type: Boolean, default: false },
    error: { type: String, default: null }
})

defineEmits(['vote', 'retry'])

const options = computed(() => [
    { value: 1, label: 'Gostei', icon: ThumbsUp, count: props.votes?.upvotes },
    { value: -1, label: 'Não gostei', icon: ThumbsDown, count: props.votes?.downvotes }
])
</script>

<template>
    <div v-if="error" class="flex flex-wrap items-center gap-2 text-sm" role="alert">
        <span class="text-red-600 dark:text-red-400">{{ error }}</span>
        <button class="font-medium text-gray-700 dark:text-gray-300 underline" @click="$emit('retry')">
            Tentar de novo
        </button>
    </div>

    <div v-else class="flex flex-wrap items-center gap-2" role="group" aria-label="Votos">
        <!-- Para o visitante são só os totais: votar exige login -->
        <component :is="canVote ? 'button' : 'span'" v-for="option in options" :key="option.value"
            :type="canVote ? 'button' : null" :disabled="canVote ? !votes || isVoting : null"
            :aria-pressed="canVote ? votes?.user_vote === option.value : null" :title="option.label"
            class="flex items-center rounded-full border font-medium transition-colors"
            :class="[
                compact ? 'gap-1.5 px-3 py-1 text-xs' : 'gap-2 px-4 py-2 text-sm',
                votes?.user_vote === option.value
                    ? 'bg-primary/10 border-primary text-green-700 dark:bg-primary/20 dark:text-primary'
                    : 'bg-white border-gray-200 text-gray-600 dark:bg-surfaceDark dark:border-gray-700 dark:text-gray-300',
                canVote ? 'hover:border-primary disabled:cursor-default' : ''
            ]" @click="canVote && $emit('vote', option.value)">
            <component :is="option.icon" :size="compact ? 14 : 16" aria-hidden="true" />
            <span class="sr-only">{{ option.label }}:</span>
            {{ option.count ?? '–' }}
        </component>
    </div>
</template>
