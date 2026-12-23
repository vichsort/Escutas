<script setup>
import { computed, ref, watch } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { RouterLink, useRoute } from 'vue-router'
import {
    Headphones,
    PanelLeftClose,
    PanelLeftOpen,
    LogIn,
    Settings
} from 'lucide-vue-next'

import { useAuthStore } from '@/stores/auth_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import { SIDEBAR_LINKS } from '@/constants/link_constants'

import SidebarRecentReviews from '@/components/layout/SidebarRecentReviews.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoginModal from '@/components/auth/LoginModal.vue'
import { getUserAvatar, getUserName } from '@/utils/users'
import IconButton from '@/components/ui/IconButton.vue'

const authStore = useAuthStore()
const preferencesStore = usePreferencesStore()
const isLoginModalOpen = ref(false)

// No celular, o menu aberto fica por cima da página
const isDrawer = computed(() => preferencesStore.isSmallScreen && preferencesStore.isSidebarOpen)

const route = useRoute()
watch(() => route.fullPath, () => preferencesStore.closeDrawer())
onKeyStroke('Escape', () => preferencesStore.closeDrawer())

const handleLoginConfirm = () => {
    isLoginModalOpen.value = false
    authStore.loginWithSpotify()
}
</script>

<template>
    <template v-if="isDrawer">
        <!-- Guarda o lugar do menu recolhido, para a página não andar -->
        <div class="w-20 flex-shrink-0" />
        <div class="fixed inset-0 z-40 bg-scrim/50" @click="preferencesStore.closeDrawer()" />
    </template>

    <aside
        class="flex-shrink-0 flex flex-col bg-sidebar border-r border-line h-full transition-all duration-300 overflow-hidden"
        :class="[preferencesStore.isSidebarOpen ? 'w-64' : 'w-20', { 'fixed inset-y-0 left-0 z-50 shadow-overlay': isDrawer }]">
        <div class="h-20 flex items-center transition-all duration-300"
            :class="preferencesStore.isSidebarOpen ? 'px-6 justify-between' : 'px-0 justify-center'">

            <div v-if="preferencesStore.isSidebarOpen" class="flex items-center gap-3 overflow-hidden">
                <div
                    class="w-8 h-8 bg-primary rounded-control flex items-center justify-center text-on-primary shadow-raised shadow-primary/20 flex-shrink-0">
                    <Headphones :size="18" fill="currentColor" />
                </div>
                <h1 class="text-xl font-bold tracking-tighter text-ink whitespace-nowrap">Escutas
                </h1>
            </div>

            <IconButton @click="preferencesStore.toggleSidebar()"
                :title="preferencesStore.isSidebarOpen ? 'Recolher menu' : 'Expandir menu'">
                <PanelLeftClose v-if="preferencesStore.isSidebarOpen" :size="20" />
                <PanelLeftOpen v-else :size="20" />
            </IconButton>
        </div>

        <nav class="px-3 space-y-1">
            <template v-for="link in SIDEBAR_LINKS" :key="link.name">
                <RouterLink v-if="!link.requiresAuth || authStore.user" :to="link.to"
                    active-class="bg-primary-soft text-primary font-bold"
                    class="flex items-center rounded-card text-sm font-medium transition-all duration-200 text-ink-soft hover:bg-hover group"
                    :class="preferencesStore.isSidebarOpen ? 'gap-3 px-4 py-3' : 'justify-center p-3'"
                    :title="!preferencesStore.isSidebarOpen ? link.name : ''">
                    <component :is="link.icon" :size="20" class="flex-shrink-0" />
                    <span v-if="preferencesStore.isSidebarOpen" class="whitespace-nowrap overflow-hidden text-ellipsis">
                        {{ link.name }}
                    </span>
                </RouterLink>
            </template>
        </nav>

        <SidebarRecentReviews :is-expanded="preferencesStore.isSidebarOpen" class="mt-4" />

        <div class="p-4 border-t border-line flex justify-center"
            :class="preferencesStore.isSidebarOpen ? '' : 'px-2'">

            <div v-if="authStore.user" class="flex items-center gap-2 w-full min-w-0"
                :class="preferencesStore.isSidebarOpen ? '' : 'flex-col'">
                <RouterLink :to="{ name: 'me' }" title="Ver meu perfil" class="group flex items-center gap-3 rounded-card min-w-0"
                    :class="preferencesStore.isSidebarOpen
                        ? 'flex-1 p-2 bg-soft transition-colors hover:bg-hover'
                        : ''">
                    <img :src="getUserAvatar(authStore.user)" :alt="preferencesStore.isSidebarOpen ? '' : 'Meu perfil'"
                        class="w-9 h-9 rounded-full object-cover border border-line-strong group-hover:border-primary transition-colors flex-shrink-0" />
                    <span v-if="preferencesStore.isSidebarOpen"
                        class="text-xs font-bold truncate text-ink">
                        {{ getUserName(authStore.user) }}
                    </span>
                </RouterLink>

                <RouterLink :to="{ name: 'settings' }" title="Configurações" aria-label="Configurações"
                    active-class="text-primary"
                    class="p-2 rounded-full flex-shrink-0 text-ink-subtle hover:bg-hover transition-colors"
                    :class="preferencesStore.isSidebarOpen ? '' : 'order-first'">
                    <Settings :size="20" />
                </RouterLink>
            </div>

            <template v-else>
                <div v-if="preferencesStore.isSidebarOpen" class="w-full">
                    <BaseButton block class="whitespace-nowrap" @click="isLoginModalOpen = true">
                        Entrar
                    </BaseButton>
                </div>

                <button v-else @click="isLoginModalOpen = true" title="Entrar"
                    class="w-10 h-10 flex items-center justify-center rounded-card bg-soft text-ink-soft hover:bg-primary-soft hover:text-primary transition-colors border border-transparent hover:border-primary/30 flex-shrink-0 group">
                    <LogIn :size="20" class="group-hover:scale-110 transition-transform" />
                </button>
            </template>
        </div>

        <LoginModal :is-open="isLoginModalOpen" @close="isLoginModalOpen = false" @confirm="handleLoginConfirm" />
    </aside>
</template>