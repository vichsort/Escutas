<script setup>
import { X, RotateCcw } from 'lucide-vue-next'
import { computed } from 'vue'
import { MAX_SCORE, formatScore, getScoreError } from '@/utils/review_scores'

const props = defineProps({
    track: {
        type: Object,
        required: true
    },
    isLegacyMode: {
        type: Boolean,
        default: false
    },
    legacyOptions: {
        type: Array,
        default: () => []
    },
    readonly: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:score', 'toggle-ignore'])

const localScore = computed({
    get: () => props.track.userScore,
    set: (value) => {
        if (props.readonly) return
        emit('update:score', { trackId: props.track.id, score: value })
    }
})

// Mesma caixa nos dois modos, para nada mudar de lugar ao alternar
const FIELD_CLASS = 'w-32 h-10 text-base text-right font-bold rounded px-3 outline-none transition-colors border ' +
    'bg-surfaceLight text-gray-900 focus:ring-1 dark:bg-surfaceDark dark:text-white'

const scoreError = computed(() => props.track.isIgnored ? null : getScoreError(props.track.userScore))

const fieldStateClass = computed(() => scoreError.value
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
    : 'border-gray-200 dark:border-gray-800 focus:border-primary dark:focus:border-primary focus:ring-primary'
)

// Com 10 no campo, o que for digitado depois é descartado; os demais valores acima do limite ficam em vermelho
const handleScoreInput = (event) => {
    const { value } = event.target
    if (Number(value) > MAX_SCORE && value.startsWith(String(MAX_SCORE))) {
        event.target.value = MAX_SCORE
        localScore.value = MAX_SCORE
    }
}

const handleToggleIgnore = () => {
    if (props.readonly) return
    emit('toggle-ignore', props.track.id)
}
</script>

<template>
    <div class="flex items-center gap-4 py-2 px-2 rounded transition-colors" :class="[
        { 'opacity-60 bg-gray-50/50 dark:bg-white/5': track.isIgnored },
        readonly ? '' : 'group hover:bg-gray-50 dark:hover:bg-white/5'
    ]">

        <div class="w-8 relative flex items-center justify-center">

            <span class="text-sm font-mono text-gray-400" :class="{ 'opacity-0': track.isIgnored && !readonly }">
                {{ track.track_number }}
            </span>

            <button v-if="!readonly" @click="handleToggleIgnore"
                class="absolute inset-0 flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
                :class="{ 'opacity-100': track.isIgnored }"
                :title="track.isIgnored ? 'Restaurar faixa' : 'Ignorar faixa'">
                <RotateCcw v-if="track.isIgnored" :size="16" class="text-primary hover:text-primary/80" />
                <X v-else :size="18" class="text-red-500 hover:text-red-600" />
            </button>

        </div>

        <div class="flex-1 min-w-0">
            <p class="text-base font-medium truncate transition-all duration-300"
                :class="track.isIgnored ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-gray-100'"
                :title="track.name">
                {{ track.name }}
            </p>
        </div>

        <div class="w-32 md:w-40 flex justify-end transition-opacity duration-300"
            :class="{ 'opacity-50 grayscale': track.isIgnored }">

            <template v-if="readonly">
                <span class="text-base font-bold text-gray-900 dark:text-white">
                    {{ track.isIgnored ? '—' : formatScore(track.userScore, isLegacyMode) }}
                </span>
            </template>

            <template v-else>
                <div class="flex flex-col items-end">
                    <select v-if="isLegacyMode" v-model.number="localScore" :class="[FIELD_CLASS, fieldStateClass]"
                        class="appearance-none cursor-pointer" style="text-align-last: right;">
                        <option v-for="opt in legacyOptions" :key="opt.value" :value="opt.value">
                            {{ opt.label }}
                        </option>
                    </select>

                    <input v-else type="number" v-model.number="localScore" @input="handleScoreInput" min="0"
                        :max="MAX_SCORE" step="0.5" :aria-invalid="!!scoreError" :class="[FIELD_CLASS, fieldStateClass]" />

                    <span v-if="scoreError" class="text-xs text-red-500 mt-1">{{ scoreError }}</span>
                </div>
            </template>

        </div>

    </div>
</template>