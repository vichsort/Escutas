<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { MONTH_NAMES } from '@/constants/month_constants'
import { getMonthYear } from '@/utils/formatters'
import { latestPerAlbum } from '@/utils/tierlist'
import TierlistBoard from '@/components/me/TierlistBoard.vue'
import TierlistExport from '@/components/me/TierlistExport.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'
import PageLoader from '@/components/ui/PageLoader.vue'

const route = useRoute()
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
    <BasePage size="medium" class="space-y-6">

        <BackButton />

        <PageTitle>{{ title }}</PageTitle>

        <PageLoader v-if="userStore.isLoading.calendar" />

        <template v-else>
            <TierlistExport :reviews="reviews" :title="title" :filename="filename" />
            <TierlistBoard :reviews="latestPerAlbum(reviews)" />
        </template>

    </BasePage>
</template>
