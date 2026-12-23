<script setup>
import { useRouter } from 'vue-router'
import { ChevronLeft } from 'lucide-vue-next'

const router = useRouter()
</script>

<template>
    <button type="button" @click="router.back()"
        class="flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink transition-colors w-fit -ml-1">
        <ChevronLeft :size="18" />
        Voltar
    </button>
</template>
