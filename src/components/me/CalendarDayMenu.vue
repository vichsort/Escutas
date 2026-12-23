<script setup>
import { computed, ref } from 'vue'
import { CalendarDays, Disc, Plus } from 'lucide-vue-next'
import { formatDay } from '@/utils/formatters'
import ContextMenu from '@/components/ui/ContextMenu.vue'
import ContextMenuItem from '@/components/ui/ContextMenuItem.vue'

// Com mais álbuns do que isto, o menu leva à página do dia em vez de listar um por um
const MAX_LISTED = 3

const props = defineProps({
    userId: { type: String, default: null } // sem valor, é o calendário do próprio usuário
})

const menuRef = ref(null)
const day = ref(null)
const reviews = ref([])

const isListed = computed(() => reviews.value.length <= MAX_LISTED)
const dayRoute = computed(() => props.userId
    ? { name: 'user-day', params: { id: props.userId, date: day.value } }
    : { name: 'me-day', params: { date: day.value } })

const open = (date, dayReviews, event) => {
    day.value = date
    reviews.value = dayReviews
    // O clique alterna; o botão direito sempre abre
    if (event.type === 'contextmenu') menuRef.value.open(event)
    else menuRef.value.toggle(event)
}

defineExpose({ open })
</script>

<template>
    <ContextMenu ref="menuRef" balloon :label="day ? `Opções do dia ${formatDay(day)}` : 'Opções do dia'">
        <template v-if="isListed">
            <ContextMenuItem v-for="review in reviews" :key="review.id" :icon="Disc"
                :to="{ name: 'review-details', params: { id: review.id } }">
                Ver {{ review.album_name }}
                <template #hint>{{ review.artist_name }}</template>
            </ContextMenuItem>
        </template>
        <ContextMenuItem v-else :icon="CalendarDays" :to="dayRoute">
            {{ userId ? 'Ver o dia' : 'Ver meu dia' }}
            <template #hint>{{ reviews.length }} álbuns</template>
        </ContextMenuItem>

        <ContextMenuItem v-if="!userId" :icon="Plus" :to="{ name: 'search', query: { date: day } }">
            Adicionar review
        </ContextMenuItem>
    </ContextMenu>
</template>
