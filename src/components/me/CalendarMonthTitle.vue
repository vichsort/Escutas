<script setup>
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { Dices, Loader2, Pencil } from 'lucide-vue-next'
import { useMeStore } from '@/stores/me_store'
import { useUserStore } from '@/stores/users_store'
import { useToast } from '@/composables/useToast'
import { MONTH_NAMES } from '@/constants/month_constants'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const MAX_LENGTH = 30 // MONTH_TITLE_MAX_LENGTH na API

const props = defineProps({
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    editable: { type: Boolean, default: false } // só o dono
})

defineEmits(['retry'])

const meStore = useMeStore()
const userStore = useUserStore()
const { toastError } = useToast()

const current = computed(() => {
    const data = userStore.currentMonthlyTitle
    return data?.month === props.month && data?.year === props.year ? data : null
})
const title = computed(() => current.value?.title || '')

// - - - Edição - - -

const isEditing = ref(false)
const draft = ref('')
const isSaving = ref(false)
const error = ref(null)
const formRef = ref(null)
const openButtonRef = ref(null)

const trimmedDraft = computed(() => draft.value.trim())

const open = async () => {
    draft.value = title.value
    needsConfirm = true
    lastDrawn.value = ''
    error.value = null
    isEditing.value = true
    await nextTick()
    formRef.value?.querySelector('input')?.focus()
}

const close = async () => {
    if (isSaving.value) return
    cancelDraw()
    isEditing.value = false
    error.value = null
    await nextTick()
    openButtonRef.value?.focus()
}

const onEsc = () => (isConfirming.value ? closeConfirm() : close())

const onType = (value) => {
    draft.value = value
    needsConfirm = true
    cancelDraw() // o que a pessoa escreve vale mais que o sorteio a caminho
}

let isUnmounted = false
onUnmounted(() => {
    isUnmounted = true
    cancelDraw()
})

const save = async () => {
    if (isSaving.value || !trimmedDraft.value) return
    if (trimmedDraft.value === title.value) return close()
    cancelDraw()
    isSaving.value = true
    error.value = null
    try {
        await meStore.updateMonthlyTitle(props.month, props.year, trimmedDraft.value)
        isSaving.value = false
        if (!isUnmounted) close()
    } catch (err) {
        console.error('Erro ao gravar o título do mês:', err)
        isSaving.value = false
        const message = errorMessage(err, 'Não foi possível gravar o título.')
        // A pessoa já foi para outro mês: o aviso diz de qual ele é
        if (message && isUnmounted) toastError(`Título de ${MONTH_NAMES[props.month - 1]} ${props.year}: ${message}`)
        else error.value = message
    }
}

// - - - Dado: sorteia para o campo; só Salvar grava - - -

const isDrawing = ref(false)
const isConfirming = ref(false)
const lastDrawn = ref('') // para o leitor de tela
const diceRef = ref(null)

// O texto do campo foi escrito à mão ou já estava salvo. Vira false quando a pessoa aceita
// trocá-lo ou quando ele vem do dado, e volta a true quando ela escreve
let needsConfirm = true
let drawId = 0

// A resposta de um sorteio cancelado é descartada
function cancelDraw() {
    drawId++
    isDrawing.value = false
}

const draw = async () => {
    if (isDrawing.value || isSaving.value) return
    const id = ++drawId
    isDrawing.value = true
    error.value = null
    try {
        const suggestion = await meStore.suggestTitle(props.month, props.year, trimmedDraft.value)
        if (id !== drawId) return
        draft.value = lastDrawn.value = suggestion
        needsConfirm = false
    } catch (err) {
        console.error('Erro ao sortear um título:', err)
        if (id === drawId) error.value = errorMessage(err, 'Não foi possível sortear um título.')
    } finally {
        if (id === drawId) isDrawing.value = false
    }
}

const askDraw = () => {
    if (trimmedDraft.value && needsConfirm) isConfirming.value = true
    else draw()
}

const closeConfirm = () => {
    isConfirming.value = false
    diceRef.value?.focus()
}

const confirmDraw = () => {
    needsConfirm = false
    closeConfirm()
    draw()
}

const confirmDescription = computed(() => {
    const text = trimmedDraft.value === title.value ? 'o título salvo' : 'o texto que você escreveu'
    return `O sorteio vai tirar do campo ${text}, "${trimmedDraft.value}". Nada muda no calendário até você salvar.`
})

function errorMessage(err, fallback) {
    const status = err.response?.status
    // 401 encerra a sessão, e 429 já tem o aviso do api_service
    if ([401, 429].includes(status)) return null
    if (!status) return 'O servidor não respondeu. Confira a conexão e tente de novo.'
    // O 500 vem com um texto técnico
    if (status >= 500) return 'Algo deu errado. Tente de novo.'
    return err.response.data?.message || fallback
}
</script>

<template>
    <!-- Quem vê de fora -->
    <h2 v-if="!editable && title" class="text-center text-lg font-bold break-words text-gray-900 dark:text-white">
        {{ title }}
    </h2>

    <div v-else-if="editable" class="min-h-9 flex flex-col items-center justify-center">
        <form v-if="isEditing" ref="formRef" class="w-full max-w-md" :aria-busy="isSaving || isDrawing"
            @submit.prevent="save" @keydown.esc="onEsc">
            <fieldset :disabled="isSaving" class="space-y-3 min-w-0">
                <div class="flex items-center gap-2">
                    <BaseInput :model-value="draft" :maxlength="MAX_LENGTH" aria-label="Título do mês"
                        placeholder="Ex.: A fase do jazz" class="flex-1 min-w-0" @update:model-value="onType" />

                    <!-- Sem disabled enquanto sorteia: o foco do teclado sairia do botão -->
                    <button ref="diceRef" type="button" aria-label="Sortear um título" title="Sortear um título"
                        @click="askDraw"
                        class="shrink-0 p-3 rounded-2xl text-gray-500 bg-gray-50 hover:bg-gray-200 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all active:scale-90 disabled:opacity-50">
                        <Dices :size="22" :class="{ 'animate-spin': isDrawing }" />
                    </button>
                </div>

                <div class="flex items-start justify-between gap-3 px-2 text-xs">
                    <p v-if="error" class="text-red-600 dark:text-red-400" role="alert">{{ error }}</p>
                    <span class="ml-auto shrink-0 text-gray-500 dark:text-gray-400">
                        {{ draft.length }}/{{ MAX_LENGTH }}
                    </span>
                </div>
                <p class="sr-only" role="status">{{ lastDrawn && `Título sorteado: ${lastDrawn}` }}</p>

                <div class="flex flex-wrap items-center gap-2">
                    <BaseButton type="submit" :disabled="isSaving || !trimmedDraft"
                        class="!px-5 !py-2 text-sm !text-black disabled:opacity-50 disabled:pointer-events-none">
                        <Loader2 v-if="isSaving" :size="16" class="animate-spin" />
                        {{ isSaving ? 'Salvando...' : 'Salvar' }}
                    </BaseButton>
                    <BaseButton type="button" variant="ghost" @click="close"
                        class="!px-4 !py-2 text-sm disabled:opacity-50 disabled:pointer-events-none">
                        Cancelar
                    </BaseButton>
                </div>
            </fieldset>
        </form>

        <div v-else-if="title" class="flex items-center justify-center gap-1 max-w-full">
            <h2 class="min-w-0 text-center text-lg font-bold break-words text-gray-900 dark:text-white">{{ title }}</h2>
            <button ref="openButtonRef" type="button" aria-label="Editar título do mês" title="Editar título" @click="open"
                class="shrink-0 p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white transition-colors">
                <Pencil :size="14" />
            </button>
        </div>

        <!-- Sem saber se há título, não convida a criar um -->
        <p v-else-if="userStore.monthlyTitleFailed" class="text-sm text-gray-500 dark:text-gray-400" role="alert">
            Não foi possível carregar o título do mês.
            <button type="button" class="underline" @click="$emit('retry')">Tentar de novo</button>
        </p>

        <button v-else-if="current" ref="openButtonRef" type="button" @click="open"
            class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white transition-colors">
            <Pencil :size="14" />
            Dar um título a este mês
        </button>

        <ConfirmModal :is-open="isConfirming" title="Trocar o título do campo?" :description="confirmDescription"
            confirm-label="Sortear" @close="closeConfirm" @confirm="confirmDraw" />
    </div>
</template>
