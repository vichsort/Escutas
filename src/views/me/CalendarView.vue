<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { useReviewStore } from '@/stores/reviews_store'
import { useToast } from '@/composables/useToast'
import { formatDay, getMonthYear, parseDay } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import CalendarYear from '@/components/me/CalendarYear.vue'
import CalendarMonth from '@/components/me/CalendarMonth.vue'
import CalendarDayMenu from '@/components/me/CalendarDayMenu.vue'
import CalendarMonthTitle from '@/components/me/CalendarMonthTitle.vue'
import CalendarActions from '@/components/me/CalendarActions.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
    id: { type: String, default: null } // sem valor, é o próprio usuário
})

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()
const reviewStore = useReviewStore()
const { toastError, toastSuccess } = useToast()

// O mês fica na URL (?month=aaaa-mm), para voltar no mesmo ao sair de um dia ou de uma review.
// Sem ele, ou com um que não existe ou ainda não começou, é o mês atual
const readMonth = () => {
    const parsed = parseDay(`${route.query.month}-01`)
    return parsed ? { month: parsed.month, year: parsed.year } : getMonthYear()
}
const shown = ref(readMonth())
const month = computed(() => shown.value.month)
const year = computed(() => shown.value.year)

watch(() => route.query.month, () => {
    // Ao sair da tela, a URL já é a da próxima
    if (['me-calendar', 'user-calendar'].includes(route.name)) shown.value = readMonth()
})

const changeMonth = ({ month, year }) => router.replace({
    query: { ...route.query, month: `${year}-${String(month).padStart(2, '0')}` }
})

const userId = computed(() => props.id || authStore.user.id)
const fetchCalendar = () => userStore.fetchUserCalendar(userId.value, month.value, year.value)
const fetchTitle = () => userStore.fetchMonthlyTitle(userId.value, month.value, year.value)

const title = computed(() => props.id && userStore.currentProfile
    ? `Calendário de ${getUserName(userStore.currentProfile)}`
    : 'Calendário'
)

watch(() => props.id, (id) => {
    if (id) userStore.fetchProfile(id)
}, { immediate: true })

watch([userId, month, year], () => {
    fetchCalendar()
    fetchTitle()
}, { immediate: true })

// - - - Menu do dia - - -

const dayMenuRef = ref(null)

// - - - Álbum arrastado para outro dia - - -

const move = ref(null) // { review, from, to }, com os dias em aaaa-mm-dd
const isMoving = ref(false)

const moveDescription = computed(() => move.value
    ? `A review de "${move.value.review.album_name}" vai do dia ${formatDay(move.value.from)} para ${formatDay(move.value.to)}.`
    : '')

const cancelMove = () => {
    if (!isMoving.value) move.value = null
}

const confirmMove = async () => {
    if (isMoving.value) return
    const { review, to } = move.value
    isMoving.value = true
    try {
        await reviewStore.updateReview(review.id, { listened_date: formatDay(to) })
        await fetchCalendar()
        toastSuccess(`Review movida para ${formatDay(to)}.`)
    } catch (err) {
        // O 429 já aparece no toast do api_service
        if (err.response?.status !== 429) {
            toastError(err.response?.data?.message || 'Não foi possível mudar a data da review.')
        }
    } finally {
        isMoving.value = false
        move.value = null
    }
}
</script>

<template>
    <BasePage size="narrow" class="space-y-6">

        <BackButton />

        <PageTitle>{{ title }}</PageTitle>

        <p v-if="id && userStore.error" class="text-sm text-ink-subtle italic">{{ userStore.error }}</p>

        <template v-else>
            <CalendarYear :month="month" :year="year" @change="changeMonth">
                <template #title>
                    <!-- A key descarta a edição aberta ao trocar de mês -->
                    <CalendarMonthTitle :key="`${year}-${month}`" :month="month" :year="year" :editable="!id"
                        @retry="fetchTitle" />
                </template>

                <CalendarMonth :month="month" :year="year" :calendar="userStore.currentCalendar || {}"
                    :is-loading="userStore.isLoading.calendar" :editable="!id" :pending-move="move"
                    @day-menu="(...args) => dayMenuRef.open(...args)" @move="move = $event" />
            </CalendarYear>

            <CalendarActions v-if="!id" :month="month" :year="year" :calendar="userStore.currentCalendar || {}" />
        </template>

        <CalendarDayMenu ref="dayMenuRef" :user-id="id" />

        <ConfirmModal :is-open="!!move" :is-loading="isMoving" title="Mudar a data da review?"
            :description="moveDescription" confirm-label="Mudar data" @close="cancelMove" @confirm="confirmMove" />

    </BasePage>
</template>
