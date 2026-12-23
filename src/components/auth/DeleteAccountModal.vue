<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { Loader2 } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings_store'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps({
    confirmation: { type: String, required: true } // o que digitar para liberar o botão
})

const emit = defineEmits(['close'])

const settingsStore = useSettingsStore()

const typed = ref('')
const error = ref(null)
const isDeleting = ref(false)
const formRef = ref(null)

// A API confere de novo, com a mesma regra: espaços a mais não contam, maiúsculas sim
const matches = computed(() => typed.value.trim().split(/\s+/).join(' ') === props.confirmation)

onMounted(async () => {
    await nextTick()
    formRef.value?.querySelector('input')?.focus()
})

const close = () => {
    if (!isDeleting.value) emit('close')
}

// Na página toda: ao excluir, o botão desabilitado perde o foco
onKeyStroke('Escape', close)

const confirm = async () => {
    if (!matches.value || isDeleting.value) return
    isDeleting.value = true
    error.value = null
    try {
        // Se der certo, a sessão é encerrada e a página recarrega
        await settingsStore.deleteAccount(typed.value)
    } catch (e) {
        isDeleting.value = false
        // Sem resposta, a exclusão pode ter acontecido
        if (!e.response) error.value = 'O servidor não respondeu. Recarregue a página para ver se a conta ainda existe.'
        else if (e.response.status === 400) error.value = e.response.data?.message
        else if (e.response.status !== 429) error.value = 'Algo deu errado, e a conta não foi excluída. Tente de novo.'
    }
}
</script>

<template>
    <BaseModal is-open title="Excluir conta" @close="close">
        <form id="delete-account" ref="formRef" class="space-y-4 text-sm text-gray-600 dark:text-gray-300"
            @submit.prevent="confirm">
            <p>Isto apaga para sempre:</p>
            <ul class="list-disc pl-5 space-y-1">
                <li>suas reviews, com as notas de cada faixa, e suas platinas;</li>
                <li>seus posts, inclusive os rascunhos;</li>
                <li>seus comentários e votos, e os que outras pessoas deixaram no que é seu;</li>
                <li>títulos do mês, Wrappeds e álbuns que você criou fora do Spotify;</li>
                <li>seu acesso ao Spotify guardado aqui e os rascunhos deste navegador.</li>
            </ul>
            <p>As playlists já criadas continuam no seu Spotify. Se quiser uma cópia dos dados, exporte antes.</p>

            <div class="space-y-2">
                <p>
                    Para confirmar, digite <strong class="break-words select-all text-gray-900 dark:text-white">{{
                        confirmation }}</strong>
                </p>
                <BaseInput v-model="typed" aria-label="Digite o seu nome para confirmar" />
                <p v-if="error" class="text-red-600 dark:text-red-400" role="alert">{{ error }}</p>
            </div>
        </form>

        <template #footer>
            <BaseButton variant="ghost" class="text-sm" :disabled="isDeleting" @click="close">Cancelar</BaseButton>
            <BaseButton type="submit" form="delete-account" variant="danger" :disabled="!matches || isDeleting"
                class="text-sm disabled:opacity-50 disabled:pointer-events-none">
                <Loader2 v-if="isDeleting" :size="16" class="animate-spin" />
                {{ isDeleting ? 'Excluindo...' : 'Excluir minha conta' }}
            </BaseButton>
        </template>
    </BaseModal>
</template>
