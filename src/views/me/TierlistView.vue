<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { MONTH_NAMES } from '@/constants/month_constants'
import { getMonthYear } from '@/utils/formatters'
import { latestPerAlbum } from '@/utils/tierlist'
import TierlistBoard from '@/components/me/TierlistBoard.vue'
import TierlistExport from '@/components/me/TierlistExport.vue'
import { ChevronLeft } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()

const now = getMonthYear()
const month = Number(route.query.month) || now.month
const year = Number(route.query.year) || now.year

const title = `Tierlist de ${MONTH_NAMES[month - 1]} de ${year}`
const filename = `tierlist-${year}-${String(month).padStart(2, '0')}.png`

const reviews = computed(() => Object.values(userStore.currentCalendar || {}).flat())

onMounted(() => {
    userStore.fetchUserCalendar(authStore.user.id, month, year)
})
</script>

<template>
    <div class="max-w-5xl mx-auto px-4 py-10 space-y-6">

        <button @click="router.back()"
            class="flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-fit -ml-1">
            <ChevronLeft :size="18" />
            Voltar
        </button>

        <h1 class="text-xl font-bold text-gray-900 dark:text-white">{{ title }}</h1>

        <div v-if="userStore.isLoading.calendar" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-organic-spin" />
        </div>

        <template v-else>
            <TierlistExport :reviews="reviews" :title="title" :filename="filename" />
            <TierlistBoard :reviews="latestPerAlbum(reviews)" />
        </template>

    </div>
</template>
