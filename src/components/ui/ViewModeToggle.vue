<script setup>
import { computed } from 'vue'
import { LayoutGrid, List, Rows3 } from 'lucide-vue-next'

const MODES = {
  grid: { label: 'Grade', Icon: LayoutGrid },
  list: { label: 'Lista', Icon: List },
  tierlist: { label: 'Tierlist', Icon: Rows3 }
}

const props = defineProps({
  modelValue: {
    type: String,
    default: 'grid',
    validator: (v) => ['grid', 'list', 'tierlist'].includes(v)
  },
  // A tierlist só faz sentido para reviews: quem a oferece pede aqui
  modes: {
    type: Array,
    default: () => ['grid', 'list']
  }
})

const emit = defineEmits(['update:modelValue'])

const options = computed(() => props.modes.map(mode => ({ mode, ...MODES[mode] })))
</script>

<template>
  <div class="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-white/5" role="group" aria-label="Modo de exibição">
    <button
      v-for="{ mode, label, Icon } in options"
      :key="mode"
      type="button"
      @click="emit('update:modelValue', mode)"
      :class="[
        'p-1.5 rounded-md transition-all duration-200',
        modelValue === mode
          ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm'
          : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
      ]"
      :title="label"
      :aria-label="label"
      :aria-pressed="modelValue === mode"
    >
      <component :is="Icon" :size="18" />
    </button>
  </div>
</template>
