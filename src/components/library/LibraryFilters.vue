<script setup>
import { computed } from 'vue'
import { Search, SlidersHorizontal, Check, ChevronDown, X } from 'lucide-vue-next'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseDropdown from '@/components/ui/BaseDropdown.vue'
import TierBadge from '@/components/review/TierBadge.vue'
import { DEFAULT_FILTERS } from '@/composables/useLibrary'
import { TIER_OPTIONS, SORT_OPTIONS } from '@/constants/filter_constants'

const props = defineProps({
    filters: {
        type: Object,
        required: true
    },
    // Na tierlist a ordem é sempre pela nota
    showSort: {
        type: Boolean,
        default: true
    }
})

const emit = defineEmits(['update'])

const updateFilter = (key, value) => {
    emit('update', { [key]: value })
}

// O select de ordenação usa o formato "campo-ordem" (ex: "created_at-desc")
const currentSort = computed({
    get: () => `${props.filters.sort_by}-${props.filters.sort_order}`,
    set: (combinedValue) => {
        const [sort_by, sort_order] = combinedValue.split('-')
        emit('update', { sort_by, sort_order })
    }
})

// Conta quantos filtros estão ativos, para o número no botão
const activeFilterCount = computed(() => [props.filters.tier, props.filters.is_private].filter(Boolean).length)

const isSorted = computed(() => props.showSort
    && (props.filters.sort_by !== DEFAULT_FILTERS.sort_by || props.filters.sort_order !== DEFAULT_FILTERS.sort_order))

// A busca fica: ela tem o próprio campo, fora do painel
const clearFilters = (closeDropdown) => {
    const { search, ...panelFilters } = DEFAULT_FILTERS
    emit('update', panelFilters)
    closeDropdown()
}
</script>

<template>
    <div class="flex flex-col md:flex-row gap-3 w-full md:items-center">

        <BaseInput :model-value="filters.search" @update:model-value="updateFilter('search', $event)"
            placeholder="Buscar álbum ou artista..." aria-label="Buscar álbum ou artista" class="w-full md:flex-1 min-w-0">
            <template #prefix>
                <Search :size="18" class="text-gray-400" />
            </template>
        </BaseInput>

        <div class="flex items-center gap-3">
            <BaseDropdown class="flex-1 md:flex-none"
                panel-class="left-0 origin-top-left md:left-auto md:right-0 md:origin-top-right w-64 md:w-80">
                <template #trigger="{ isOpen }">
                    <button type="button" :aria-expanded="isOpen"
                        class="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 border"
                        :class="isOpen || activeFilterCount > 0
                            ? 'bg-primary/10 border-primary text-green-700 dark:text-primary'
                            : 'bg-white dark:bg-surfaceDark border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700'">
                        <SlidersHorizontal :size="18" />
                        Filtros

                        <span v-if="activeFilterCount > 0"
                            class="flex items-center justify-center w-5 h-5 ml-1 text-xs font-bold text-black bg-primary rounded-full">
                            {{ activeFilterCount }}
                        </span>
                    </button>
                </template>

                <template #default="{ close }">
                    <div class="p-4 md:p-5 space-y-5">

                        <div v-if="showSort" class="space-y-2">
                            <label for="library-sort"
                                class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ordenação</label>
                            <div class="relative">
                                <select id="library-sort" v-model="currentSort"
                                    class="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg pl-3 pr-9 py-2 text-sm focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer">
                                    <option v-for="opt in SORT_OPTIONS" :key="opt.value" :value="opt.value">
                                        {{ opt.label }}
                                    </option>
                                </select>
                                <ChevronDown :size="16"
                                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div class="space-y-2" role="group" aria-label="Tier">
                            <span class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tier</span>
                            <div class="grid grid-cols-2 gap-2">
                                <button v-for="tier in TIER_OPTIONS" :key="tier.value" type="button"
                                    :aria-pressed="filters.tier === tier.value"
                                    @click="updateFilter('tier', filters.tier === tier.value ? null : tier.value)"
                                    class="flex items-center gap-2 p-1.5 text-xs font-medium rounded-lg border transition-colors text-left"
                                    :class="filters.tier === tier.value
                                        ? 'bg-primary/10 border-primary text-gray-900 dark:text-white'
                                        : 'bg-transparent border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'">
                                    <TierBadge :letter="tier.value" class="!w-6 !h-6 !rounded-md !text-sm flex-shrink-0" />
                                    {{ tier.label }}
                                </button>
                            </div>
                        </div>

                        <label
                            class="flex items-center gap-3 cursor-pointer group pt-4 border-t border-gray-100 dark:border-gray-800">
                            <input type="checkbox" class="peer sr-only" :checked="!!filters.is_private"
                                @change="updateFilter('is_private', $event.target.checked ? true : null)" />
                            <span
                                class="flex items-center justify-center w-5 h-5 flex-shrink-0 rounded border group-hover:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary transition-colors"
                                :class="filters.is_private ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600'">
                                <Check v-if="filters.is_private" :size="14" class="text-black" />
                            </span>
                            <span class="text-sm text-gray-700 dark:text-gray-300 font-medium">Apenas privadas</span>
                        </label>

                        <div v-if="activeFilterCount > 0 || isSorted" class="pt-4 border-t border-gray-100 dark:border-gray-800">
                            <button type="button" @click="clearFilters(close)"
                                class="w-full flex items-center justify-center gap-2 text-sm text-red-600 dark:text-red-400 hover:underline font-medium">
                                <X :size="16" />
                                Limpar filtros
                            </button>
                        </div>

                    </div>
                </template>
            </BaseDropdown>

            <slot name="actions"></slot>
        </div>

    </div>
</template>
