<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

defineProps({
    // Largura e alinhamento do painel. O conteúdo deve ocupar a largura toda, sem definir a sua
    panelClass: { type: String, default: 'right-0 origin-top-right w-64' }
})

const isOpen = ref(false)
const dropdownRef = ref(null)
const triggerRef = ref(null)

const toggle = () => {
    isOpen.value = !isOpen.value
}

const close = () => {
    isOpen.value = false
}

const handleClickOutside = (event) => {
    // composedPath: o elemento clicado pode já ter saído da tela, por causa do próprio clique
    if (dropdownRef.value && !event.composedPath().includes(dropdownRef.value)) {
        close()
    }
}

const handleEscape = () => {
    if (!isOpen.value) return
    close()
    triggerRef.value?.querySelector('button')?.focus()
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
})

defineExpose({ close })
</script>

<template>
    <div ref="dropdownRef" class="relative inline-block text-left" @keydown.esc="handleEscape">

        <div ref="triggerRef" @click="toggle" class="cursor-pointer">
            <slot name="trigger" :is-open="isOpen"></slot>
        </div>

        <transition enter-active-class="transition ease-out duration-100"
            enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100"
            leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100"
            leave-to-class="transform opacity-0 scale-95">
            <div v-show="isOpen" :class="panelClass"
                class="absolute z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl outline-none">
                <slot :close="close"></slot>
            </div>
        </transition>
    </div>
</template>
