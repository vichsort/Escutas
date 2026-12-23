<script setup>
import { RouterLink } from 'vue-router'

// Item do ContextMenu: link quando tem `to`, botão quando não tem
defineProps({
    to: { type: Object, default: null },
    icon: { type: [Object, Function], default: null },
    keepOpen: { type: Boolean, default: false }
})
</script>

<template>
    <component :is="to ? RouterLink : 'button'" v-bind="to ? { to } : { type: 'button' }" role="menuitem" tabindex="-1"
        :data-keep-open="keepOpen ? '' : undefined"
        class="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-sm outline-none transition-colors
               hover:bg-hover focus:bg-hover">
        <component :is="icon" v-if="icon" :size="16" class="flex-shrink-0 text-ink-subtle" />
        <span class="min-w-0 flex-1">
            <span class="block truncate font-medium"><slot /></span>
            <span v-if="$slots.hint" class="block truncate text-xs text-ink-muted"><slot name="hint" /></span>
        </span>
        <slot name="end" />
    </component>
</template>
