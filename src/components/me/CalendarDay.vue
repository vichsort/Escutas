<script setup>
import { ref, computed, watch } from 'vue'
import { Disc, Plus } from 'lucide-vue-next'

const props = defineProps({
    day: { type: Number, required: true },
    reviews: { type: Array, default: () => [] },
    isLoading: { type: Boolean, default: false },
    // O dono pode adicionar reviews neste dia e arrastar as que estão nele
    editable: { type: Boolean, default: false },
    // Review arrastada sobre este dia: a capa dela aparece esmaecida no lugar do álbum
    incoming: { type: Object, default: null }
})

const emit = defineEmits(['menu', 'drag-review'])

const currentIndex = ref(0)

const sorted = computed(() =>
    [...props.reviews].sort((a, b) => b.average_score - a.average_score)
)

// Uma review pode sair do dia: o índice volta para o que ainda existe
watch(() => sorted.value.length, (length) => {
    if (currentIndex.value >= length) currentIndex.value = 0
})

const current = computed(() => sorted.value[currentIndex.value] ?? null)

const hasMultiple = computed(() => sorted.value.length > 1)
const canAdd = computed(() => props.editable && !props.isLoading && !current.value)
const isDraggable = computed(() => props.editable && !!current.value)

const label = computed(() => {
    if (canAdd.value) return `Dia ${props.day}, sem reviews. Adicionar review`
    if (current.value) return `Dia ${props.day}: ${sorted.value.map(review => review.album_name).join(', ')}`
    return null
})

const handleClick = (event) => {
    if (canAdd.value) return emit('menu', event)
    if (!hasMultiple.value) return
    currentIndex.value = (currentIndex.value + 1) % sorted.value.length
}

const handleContextMenu = (event) => {
    if (!canAdd.value && !current.value) return
    event.preventDefault()
    emit('menu', event)
}

const handleDragStart = (event) => {
    event.dataTransfer.effectAllowed = 'move'
    // O Firefox só começa a arrastar se houver algum dado
    event.dataTransfer.setData('text/plain', current.value.album_name)
    emit('drag-review', current.value)
}
</script>

<template>
    <div class="group flex flex-col rounded-card overflow-hidden border border-line bg-surface select-none outline-none
                focus-visible:ring-2 focus-visible:ring-primary"
        :class="[
            current || canAdd ? 'cursor-pointer' : '',
            current || isLoading || incoming ? '' : canAdd ? 'opacity-40 hover:opacity-100 focus-visible:opacity-100' : 'opacity-40'
        ]"
        :role="label ? 'button' : undefined" :tabindex="label ? 0 : undefined" :aria-label="label"
        :draggable="isDraggable" @dragstart="handleDragStart"
        @click="handleClick" @contextmenu="handleContextMenu"
        @keydown.enter.prevent="$event.currentTarget.click()" @keydown.space.prevent="$event.currentTarget.click()">
        <!-- Dia -->
        <div class="px-2 pt-1.5 pb-1 flex items-center justify-between">
            <span class="text-xs font-semibold text-ink-muted">{{ day }}</span>
            <span v-if="hasMultiple" class="text-micro text-ink-faint">
                {{ currentIndex + 1 }}/{{ sorted.length }}
            </span>
        </div>

        <!-- Capa -->
        <div class="relative aspect-square w-full bg-fill" :class="{ 'animate-pulse': isLoading }">
            <img v-if="current?.cover_url" :src="current.cover_url" :alt="current.album_name" draggable="false"
                class="w-full h-full object-cover transition-opacity duration-200" />
            <div v-else-if="!isLoading" class="w-full h-full flex items-center justify-center">
                <Disc :size="20" class="text-ink-faint" :class="{ 'group-hover:hidden': canAdd }" />
                <Plus v-if="canAdd" :size="20" class="hidden text-ink-muted group-hover:block" />
            </div>

            <!-- Quem está sendo arrastado para cá -->
            <div v-if="incoming" data-incoming
                class="absolute inset-0 pointer-events-none bg-fill flex items-center justify-center">
                <img v-if="incoming.cover_url" :src="incoming.cover_url" alt="" class="w-full h-full object-cover opacity-40" />
                <Disc v-else :size="20" class="text-ink-faint" />
            </div>
        </div>
    </div>
</template>
