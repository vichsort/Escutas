<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { getMonthYear } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import CalendarYear from '@/components/me/CalendarYear.vue'
import CalendarMonthTitle from '@/components/me/CalendarMonthTitle.vue'
import CalendarActions from '@/components/me/CalendarActions.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'
import PageLoader from '@/components/ui/PageLoader.vue'

const props = defineProps({
    id: { type: String, default: null } // sem valor, é o próprio usuário
})

const userStore = useUserStore()
const authStore = useAuthStore()

const now = getMonthYear()
const month = ref(now.month)
const year = ref(now.year)

const userId = computed(() => props.id || authStore.user.id)
const fetchTitle = () => userStore.fetchMonthlyTitle(userId.value, month.value, year.value)
const fetch = () => {
    userStore.fetchUserCalendar(userId.value, month.value, year.value)
    fetchTitle()
}

const title = computed(() => props.id && userStore.currentProfile
    ? `Calendário de ${getUserName(userStore.currentProfile)}`
    : 'Calendário'
)

onMounted(() => {
    fetch()
    if (props.id) userStore.fetchProfile(props.id)
})
watch([month, year], fetch)
</script>

<template>
    <BasePage size="narrow" class="space-y-6">

        <BackButton />

        <PageTitle>{{ title }}</PageTitle>

        <p v-if="id && userStore.error" class="text-sm text-ink-subtle italic">{{ userStore.error }}</p>

        <PageLoader v-else-if="userStore.isLoading.calendar" />

        <template v-else>
            <CalendarYear
                :month="month"
                :year="year"
                :calendar="userStore.currentCalendar || {}"
                @update:month="month = $event"
                @update:year="year = $event"
            >
                <template #title>
                    <!-- A key descarta a edição aberta ao trocar de mês -->
                    <CalendarMonthTitle :key="`${year}-${month}`" :month="month" :year="year" :editable="!id"
                        @retry="fetchTitle" />
                </template>
            </CalendarYear>

            <CalendarActions v-if="!id" :month="month" :year="year" :calendar="userStore.currentCalendar || {}" />
        </template>

    </BasePage>
</template>
