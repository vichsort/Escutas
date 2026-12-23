import { ref } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { useEventListener } from '@vueuse/core'

/** Pergunta antes de sair de uma tela com alterações. Use na view da rota, com um ConfirmModal ligado ao retorno. */
export function useLeaveGuard(hasUnsavedChanges) {
    const isLeaveModalOpen = ref(false)
    let answerLeave = null

    const closeLeaveModal = (shouldLeave) => {
        isLeaveModalOpen.value = false
        answerLeave?.(shouldLeave)
        answerLeave = null
    }

    const handleLeave = (to, from) => {
        // Mesma página, só com outra query ou âncora: nada se perde
        if (to.path === from.path || !hasUnsavedChanges()) return
        // Outra navegação com a pergunta aberta: a anterior fica cancelada
        answerLeave?.(false)
        isLeaveModalOpen.value = true
        return new Promise((resolve) => { answerLeave = resolve })
    }

    onBeforeRouteLeave(handleLeave)
    onBeforeRouteUpdate(handleLeave)

    // Fechar ou recarregar a aba. Sem token, a sessão acabou e não há o que salvar
    useEventListener(window, 'beforeunload', (event) => {
        if (hasUnsavedChanges() && localStorage.getItem('escutas_token')) event.preventDefault()
    })

    return { isLeaveModalOpen, closeLeaveModal }
}
