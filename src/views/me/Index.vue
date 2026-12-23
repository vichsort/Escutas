<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { getMonthYear } from '@/utils/formatters'
import UserHeader from '@/components/me/UserHeader.vue'
import UserStats from '@/components/me/UserStats.vue'
import PlatinumPreview from '@/components/me/PlatinumPreview.vue'
import CalendarPreview from '@/components/me/CalendarPreview.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageLoader from '@/components/ui/PageLoader.vue'

const userStore = useUserStore()
const authStore = useAuthStore()

const { month, year } = getMonthYear()

onMounted(() => {
    userStore.fetchFullDashboard(authStore.user.id, month, year)
})
</script>

<template>
    <BasePage size="narrow" class="space-y-10">

        <PageLoader v-if="userStore.isLoading.profile" />

        <template v-else-if="userStore.currentProfile">

            <UserHeader
                :profile="userStore.currentProfile"
                :ranks="userStore.currentProfile.ranks"
            />

            <UserStats
                v-if="userStore.currentStats"
                :overview="userStore.currentStats.overview"
                :tier-distribution="userStore.currentStats.tier_distribution"
                :top-artists="userStore.currentStats.top_artists"
            />

            <PlatinumPreview :platinums="userStore.currentPlatinums" />

            <CalendarPreview :calendar="userStore.currentCalendar || {}" />

        </template>

    </BasePage>
</template>