<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { getMonthYear } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import CalendarYear from '@/components/me/CalendarYear.vue'
import CalendarMonthTitle from '@/components/me/CalendarMonthTitle.vue'
import CalendarActions from '@/components/me/CalendarActions.vue'
import { ChevronLeft } from 'lucide-vue-next'

const props = defineProps({
    id: { type: String, default: null } // sem valor, é o próprio usuário
})

const userStore = useUserStore()
const authStore = useAuthStore()
const router = useRouter()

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
    <div class="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <button
            @click="router.back()"
            class="flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-fit -ml-1"
        >
            <ChevronLeft :size="18" />
            Voltar
        </button>

        <h1 class="text-xl font-bold text-gray-900 dark:text-white">{{ title }}</h1>

        <p v-if="id && userStore.error" class="text-sm text-gray-400 italic">{{ userStore.error }}</p>

        <div v-else-if="userStore.isLoading.calendar" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-organic-spin" />
        </div>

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

    </div>
</template>
