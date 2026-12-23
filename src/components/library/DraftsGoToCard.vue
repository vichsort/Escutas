<script setup>
import { useRouter } from 'vue-router'
import { ChevronRight, PenLine } from 'lucide-vue-next'

defineProps({
    count: {
        type: Number,
        required: true
    },
    viewMode: {
        type: String,
        default: 'grid',
        validator: (v) => ['grid', 'list'].includes(v)
    }
})

const router = useRouter()

const navigateToDrafts = () => {
    router.push({ name: 'drafts' })
}
</script>

<template>
    <!-- Do tamanho de uma linha de ReviewListItem -->
    <button v-if="viewMode === 'list'" type="button" @click="navigateToDrafts"
        class="group w-full flex items-center gap-4 p-3 text-left rounded-lg border border-dashed border-primary/40 hover:border-primary/80 bg-surfaceLight dark:bg-surfaceDark hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300">
        <span class="w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-md bg-primary/10 text-primary">
            <PenLine :size="24" stroke-width="1.5" />
        </span>
        <span class="flex-1 min-w-0">
            <span class="block font-bold text-gray-900 dark:text-white truncate text-sm mb-0.5">Rascunhos abertos</span>
            <span class="block text-sm font-medium text-green-700 dark:text-primary truncate">
                {{ count }} review{{ count !== 1 ? 's' : '' }} em progresso
            </span>
        </span>
        <ChevronRight :size="20" class="flex-shrink-0 mr-2 text-gray-400" />
    </button>

    <button v-else type="button" @click="navigateToDrafts" class="text-left group cursor-pointer flex flex-col transition-all duration-300">
        <div class="w-full aspect-square mb-4 rounded-xl flex flex-col items-center justify-center relative overflow-hidden
                    bg-gradient-to-br from-primary/20 to-primary/5 dark:from-primary/20 dark:to-transparent 
                    border-2 border-dashed border-primary/40 group-hover:border-primary/80 
                    shadow-sm group-hover:shadow-md transition-all duration-300">

            <div class="text-primary group-hover:scale-110 transition-transform duration-500">
                <PenLine :size="48" stroke-width="1.5" />
            </div>

            <div
                class="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 pointer-events-none">
            </div>
        </div>

        <div class="flex flex-col min-w-0">
            <h3 class="font-bold text-gray-900 dark:text-white truncate text-base mb-1">
                Rascunhos abertos
            </h3>
            <p class="text-sm font-medium text-primary truncate">
                {{ count }} review{{ count !== 1 ? 's' : '' }} em progresso
            </p>
        </div>
    </button>
</template>

<style scoped>
@keyframes shimmer {
    100% {
        transform: translateX(100%);
    }
}
</style>