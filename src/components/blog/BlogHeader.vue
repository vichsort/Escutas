<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { PenLine } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import ViewModeToggle from '@/components/ui/ViewModeToggle.vue'

defineProps({
    title: { type: String, required: true }
})

const TABS = [
    { name: 'blog-home', label: 'Comunidade' },
    { name: 'blog-my-posts', label: 'Seus posts' }
]

const router = useRouter()
const authStore = useAuthStore()
const preferences = usePreferencesStore()
</script>

<template>
    <header class="space-y-6 border-b border-gray-200 dark:border-gray-800/50" :class="{ 'pb-8': !authStore.isAuthenticated }">
        <div class="space-y-4">
            <span class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Blog
            </span>

            <div class="flex flex-wrap items-end justify-between gap-4">
                <h1 class="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tighter leading-none">
                    {{ title }}
                </h1>

                <div class="flex items-center gap-3 pb-1">
                    <ViewModeToggle v-model="preferences.viewMode" />
                    <button
                        v-if="authStore.isAuthenticated"
                        @click="router.push({ name: 'blog-write' })"
                        class="flex items-center gap-2 bg-primary text-black px-5 py-2.5 rounded-full font-bold text-sm hover:brightness-110 transition-all shadow-lg shadow-primary/20"
                    >
                        <PenLine :size="16" />
                        Novo post
                    </button>
                </div>
            </div>
        </div>

        <!-- O visitante só tem a comunidade -->
        <nav v-if="authStore.isAuthenticated" class="flex gap-6" aria-label="Posts do blog">
            <RouterLink
                v-for="tab in TABS"
                :key="tab.name"
                :to="{ name: tab.name }"
                class="-mb-px pb-3 border-b-2 border-transparent text-sm font-bold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                exact-active-class="!border-primary !text-gray-900 dark:!text-white"
            >
                {{ tab.label }}
            </RouterLink>
        </nav>
    </header>
</template>
