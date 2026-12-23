<script setup>
import { computed, watch } from 'vue'
import { CalendarX, Disc, Plus } from 'lucide-vue-next'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { formatDay, parseDay } from '@/utils/formatters'
import { getUserName } from '@/utils/users'
import ReviewListItem from '@/components/review/ReviewListItem.vue'
import BackButton from '@/components/ui/BackButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BasePage from '@/components/ui/BasePage.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'

const props = defineProps({
    id: { type: String, default: null }, // sem valor, é o próprio usuário
    date: { type: String, required: true } // aaaa-mm-dd
})

const userStore = useUserStore()
const authStore = useAuthStore()

const parsed = computed(() => parseDay(props.date)) // null: não existe ou ainda não chegou

// Na ordem em que a API manda, que é a do registro
const reviews = computed(() => userStore.currentCalendar?.[String(parsed.value.day)] ?? [])

const title = computed(() => {
    if (!props.id) return 'Meu dia'
    return userStore.currentProfile ? `Dia de ${getUserName(userStore.currentProfile)}` : 'Dia'
})

watch(() => [props.id, props.date], () => {
    if (!parsed.value) return
    if (props.id) userStore.fetchProfile(props.id)
    userStore.fetchUserCalendar(props.id || authStore.user.id, parsed.value.month, parsed.value.year)
}, { immediate: true })
</script>

<template>
    <BasePage size="narrow" class="space-y-6">

        <BackButton />

        <EmptyState v-if="!parsed">
            <template #icon>
                <CalendarX :size="64" class="text-ink-faint" />
            </template>
            Este dia não existe ou ainda não chegou.
        </EmptyState>

        <template v-else>
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <PageTitle>{{ title }}</PageTitle>
                    <p class="mt-1 text-sm text-ink-muted">{{ formatDay(date) }}</p>
                </div>

                <BaseButton v-if="!id" variant="secondary" size="md" :to="{ name: 'search', query: { date } }">
                    <Plus :size="16" />
                    Adicionar review
                </BaseButton>
            </div>

            <p v-if="id && userStore.error" class="text-sm text-ink-subtle italic">{{ userStore.error }}</p>

            <SkeletonGrid v-else-if="userStore.isLoading.calendar" :count="4" view-mode="list" />

            <div v-else-if="reviews.length" class="flex flex-col gap-2">
                <ReviewListItem v-for="review in reviews" :key="review.id" :review="review" view-mode="list" />
            </div>

            <EmptyState v-else>
                <template #icon>
                    <Disc :size="64" class="text-ink-faint" />
                </template>
                Nenhuma review neste dia.
            </EmptyState>
        </template>

    </BasePage>
</template>
