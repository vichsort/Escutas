<script setup>
import { watch } from 'vue'
import { UserX } from 'lucide-vue-next'
import { useUserStore } from '@/stores/users_store'
import { getMonthYear } from '@/utils/formatters'
import UserHeader from '@/components/me/UserHeader.vue'
import UserStats from '@/components/me/UserStats.vue'
import PlatinumPreview from '@/components/me/PlatinumPreview.vue'
import CalendarPreview from '@/components/me/CalendarPreview.vue'
import UserPosts from '@/components/users/UserPosts.vue'
import UserReviews from '@/components/users/UserReviews.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

// Perfil de outra pessoa: o próprio fica em /me (views/me/Index.vue)
const props = defineProps({
    id: { type: String, required: true }
})

const userStore = useUserStore()

watch(() => props.id, (id) => {
    const { month, year } = getMonthYear()
    userStore.fetchFullDashboard(id, month, year)
}, { immediate: true })
</script>

<template>
    <div class="max-w-2xl mx-auto px-4 py-10 space-y-10">

        <div v-if="userStore.isLoading.profile" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-organic-spin" />
        </div>

        <template v-else-if="userStore.currentProfile">

            <UserHeader
                :profile="userStore.currentProfile"
                :ranks="userStore.currentProfile.ranks"
                :is-owner="false"
            />

            <UserStats
                v-if="userStore.currentStats"
                :overview="userStore.currentStats.overview"
                :tier-distribution="userStore.currentStats.tier_distribution"
                :top-artists="userStore.currentStats.top_artists"
            />

            <PlatinumPreview :platinums="userStore.currentPlatinums" :user-id="id" />

            <CalendarPreview :calendar="userStore.currentCalendar || {}" :user-id="id" />

            <UserPosts :key="`posts-${id}`" :user-id="id" />

            <UserReviews :key="`reviews-${id}`" :user-id="id" />

        </template>

        <EmptyState v-else>
            <template #icon>
                <UserX :size="64" class="text-gray-300 dark:text-gray-700" />
            </template>
            {{ userStore.error }}
        </EmptyState>

    </div>
</template>
