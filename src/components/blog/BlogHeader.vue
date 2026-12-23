<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { PenLine } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import ViewModeToggle from '@/components/ui/ViewModeToggle.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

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
    <header class="space-y-6 border-b border-line" :class="{ 'pb-8': !authStore.isAuthenticated }">
        <div class="space-y-4">
            <SectionTitle as="span">
                Blog
            </SectionTitle>

            <div class="flex flex-wrap items-end justify-between gap-4">
                <PageTitle size="hero">
                    {{ title }}
                </PageTitle>

                <div class="flex items-center gap-3 pb-1">
                    <ViewModeToggle v-model="preferences.viewMode" />
                    <BaseButton v-if="authStore.isAuthenticated" size="md" @click="router.push({ name: 'blog-write' })">
                        <PenLine :size="16" />
                        Novo post
                    </BaseButton>
                </div>
            </div>
        </div>

        <!-- O visitante só tem a comunidade -->
        <nav v-if="authStore.isAuthenticated" class="flex gap-6" aria-label="Posts do blog">
            <RouterLink
                v-for="tab in TABS"
                :key="tab.name"
                :to="{ name: tab.name }"
                class="-mb-px pb-3 border-b-2 border-transparent text-sm font-bold text-ink-muted hover:text-ink transition-colors"
                exact-active-class="!border-primary !text-ink"
            >
                {{ tab.label }}
            </RouterLink>
        </nav>
    </header>
</template>
