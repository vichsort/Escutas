<script setup>
import { nextTick, onBeforeUnmount, ref, useId } from 'vue'

/*
 * Menu de contexto, aberto pelo botão direito ou por um botão:
 *   <div @contextmenu.prevent="menu.open($event)"> ... <button @click="menu.toggle($event)">
 *   <ContextMenu ref="menu" label="Opções"> <ContextMenuItem ... /> </ContextMenu>
 *
 * Setas, Home, End e Esc funcionam, e ao fechar o foco volta para onde estava. Os itens são
 * ContextMenuItem; o clique em um deles fecha o menu, a não ser que ele tenha keep-open.
 */
const props = defineProps({
    label: { type: String, required: true },
    // Altura que o menu pode vir a ter quando o conteúdo carrega depois de aberto: ele já abre
    // onde ela cabe, para os itens não saírem do lugar debaixo do dedo
    reservedHeight: { type: Number, default: 0 },
    // Aberto por um clique, vira um balão centralizado em quem o abriu, com a ponta virada para ele
    balloon: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])

const MARGIN = 8
const BALLOON_GAP = 10 // entre o balão e quem o abriu: é onde fica a ponta
const TIP_SIZE = 12 // o w-3 h-3 da ponta

const isOpen = ref(false)
const menuRef = ref(null)
const position = ref({})
const tip = ref(null) // ponta do balão: { isAbove, style }, ou null no menu comum
const isBalloon = ref(false)
const id = useId()

let trigger = null // botão que abriu: o clique nele alterna, em vez de fechar e abrir de novo
let returnFocusTo = null

const items = () => [...(menuRef.value?.querySelectorAll('[role=menuitem]:not([aria-disabled=true])') ?? [])]

const open = async (event) => {
    if (!isOpen.value) returnFocusTo = document.activeElement
    const isRightClick = event.type === 'contextmenu'
    trigger = isRightClick ? null : event.currentTarget
    if (trigger) returnFocusTo = trigger

    // A tecla de menu e o Shift+F10 também disparam contextmenu, sem o botão direito
    const isPointer = isRightClick && event.button === 2
    const focused = isRightClick && !isPointer && event.target !== event.currentTarget ? event.target : null
    const anchor = (trigger ?? focused)?.getBoundingClientRect()
    const { clientX, clientY } = event

    isBalloon.value = props.balloon && !!anchor
    tip.value = null
    position.value = { visibility: 'hidden', top: 0, left: 0 }
    isOpen.value = true
    addListeners()
    await nextTick()
    if (!menuRef.value) return

    const { offsetWidth, offsetHeight } = menuRef.value
    const maxHeight = window.innerHeight - 2 * MARGIN
    const height = Math.min(Math.max(offsetHeight, props.reservedHeight), maxHeight)
    const clamp = (value, max) => Math.max(MARGIN, Math.min(value, max - MARGIN))
    const top = clamp(anchor ? anchor.bottom + 4 : clientY, window.innerHeight - height)
    if (isBalloon.value) placeBalloon(anchor, offsetWidth, height, clamp)
    else position.value = {
        top: `${top}px`,
        left: `${clamp(anchor ? anchor.right - offsetWidth : clientX, window.innerWidth - offsetWidth)}px`,
        maxHeight: `${window.innerHeight - top - MARGIN}px`
    }

    await nextTick()
    // Com o mouse, nenhum item começa marcado
    const isMouseClick = isBalloon.value && event.detail > 0 // pelo teclado, detail é 0
    const first = isPointer || isMouseClick ? null : items()[0]
    ;(first ?? menuRef.value)?.focus({ preventScroll: true })
}

// Embaixo de quem abriu; sem espaço ali, em cima
const placeBalloon = (anchor, width, height, clamp) => {
    const isAbove = anchor.bottom + BALLOON_GAP + height > window.innerHeight - MARGIN
        && anchor.top - BALLOON_GAP - height >= MARGIN
    const top = isAbove
        ? anchor.top - BALLOON_GAP - height
        : clamp(anchor.bottom + BALLOON_GAP, window.innerHeight - height)
    const center = anchor.left + anchor.width / 2

    position.value = {
        top: `${top}px`,
        left: `${clamp(center - width / 2, window.innerWidth - width)}px`,
        maxHeight: `${window.innerHeight - top - MARGIN}px`
    }
    // Metade da ponta fica por cima da borda do balão
    tip.value = {
        isAbove,
        style: {
            top: `${(isAbove ? top + height : top) - TIP_SIZE / 2 + (isAbove ? -1 : 1)}px`,
            left: `${center - TIP_SIZE / 2}px`
        }
    }
}

const close = () => {
    if (!isOpen.value) return
    isOpen.value = false
    removeListeners()
    if (returnFocusTo?.isConnected) returnFocusTo.focus({ preventScroll: true })
    trigger = returnFocusTo = null
    emit('close')
}

const toggle = (event) => isOpen.value ? close() : open(event)

const handleKeydown = (event) => {
    const list = items()
    const index = list.indexOf(document.activeElement)
    const targets = {
        ArrowDown: list[(index + 1) % list.length],
        ArrowUp: list[index <= 0 ? list.length - 1 : index - 1],
        Home: list[0],
        End: list.at(-1)
    }

    if (event.key in targets) {
        event.preventDefault()
        targets[event.key]?.focus()
    } else if (event.key === 'Escape' || event.key === 'Tab') {
        event.preventDefault()
        close()
    } else if (event.key === ' ' && index >= 0) {
        // No link, o espaço rolaria a página
        event.preventDefault()
        list[index].click()
    }
}

const handleClick = (event) => {
    const item = event.target.closest('[role=menuitem]')
    if (item && item.getAttribute('aria-disabled') !== 'true' && !('keepOpen' in item.dataset)) close()
}

const isOutside = (event) => !menuRef.value?.contains(event.target)
const handlePointerDown = (event) => {
    if (isOutside(event) && !trigger?.contains(event.target)) close()
}
const handleScroll = (event) => {
    if (isOutside(event)) close()
}

const LISTENERS = [
    [document, 'keydown', handleKeydown],
    [document, 'pointerdown', handlePointerDown],
    [document, 'scroll', handleScroll],
    [window, 'resize', close]
]
const addListeners = () => LISTENERS.forEach(([target, name, handler]) => target.addEventListener(name, handler, true))
const removeListeners = () => LISTENERS.forEach(([target, name, handler]) => target.removeEventListener(name, handler, true))

onBeforeUnmount(removeListeners)

defineExpose({ open, close, toggle, isOpen, id })
</script>

<template>
    <Teleport to="body">
        <div v-if="isOpen" :id="id" ref="menuRef" role="menu" :aria-label="label" tabindex="-1" :style="position"
            class="fixed z-50 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-card p-1.5 shadow-overlay outline-none
                   bg-surface border border-line text-ink"
            :class="isBalloon ? 'w-max' : 'w-72'"
            @click="handleClick" @contextmenu.prevent>
            <slot />
        </div>
        <div v-if="isOpen && tip" :style="tip.style" aria-hidden="true"
            class="fixed z-50 w-3 h-3 rotate-45 pointer-events-none bg-surface border-line"
            :class="tip.isAbove ? 'border-b border-r' : 'border-t border-l'"></div>
    </Teleport>
</template>
