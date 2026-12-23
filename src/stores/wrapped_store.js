import { defineStore } from 'pinia'
import { ref } from 'vue'
import wrappedService from '@/services/wrapped_service'

const keyOf = (month, year) => `${year}-${month}`
const emptyEntry = () => ({
    wrapped: null, // situação do mês na API
    postAction: null, // CREATED | UPDATED | KEPT, da última geração feita aqui
    isLoading: false,
    isGenerating: false,
    loadError: null,
    generateError: null
})

// Cada mês tem o próprio estado: trocar de mês não mostra o resultado nem o erro de outro,
// e a resposta atrasada cai no mês a que pertence
export const useWrappedStore = defineStore('wrapped', () => {
    const entries = ref({})
    // Última requisição de cada mês: uma consulta antiga não apaga o que a geração trouxe
    const requests = {}

    const getEntry = (month, year) => entries.value[keyOf(month, year)] ?? emptyEntry()

    function ensureEntry(month, year) {
        const key = keyOf(month, year)
        entries.value[key] ??= emptyEntry()
        return entries.value[key]
    }

    async function fetchWrapped(month, year) {
        const entry = ensureEntry(month, year)
        // A resposta da geração já traz a situação do mês
        if (entry.isGenerating) return
        const key = keyOf(month, year)
        const request = requests[key] = (requests[key] ?? 0) + 1
        entry.isLoading = true
        entry.loadError = null
        try {
            const wrapped = await wrappedService.getMonthlyWrapped(month, year)
            if (request === requests[key]) entry.wrapped = wrapped
        } catch (err) {
            console.error('Erro ao buscar o Wrapped:', err)
            if (request === requests[key]) entry.loadError = 'Falha ao carregar o Wrapped deste mês.'
        } finally {
            if (request === requests[key]) entry.isLoading = false
        }
    }

    async function generateWrapped(month, year) {
        const entry = ensureEntry(month, year)
        if (entry.isGenerating) return
        const key = keyOf(month, year)
        requests[key] = (requests[key] ?? 0) + 1
        entry.isLoading = false
        entry.isGenerating = true
        entry.loadError = null
        entry.generateError = null
        entry.postAction = null
        try {
            const { post_action, ...wrapped } = await wrappedService.generateMonthlyWrapped(month, year)
            entry.wrapped = wrapped
            entry.postAction = post_action
        } catch (err) {
            console.error('Erro ao gerar o Wrapped:', err)
            entry.isGenerating = false
            entry.generateError = generateErrorMessage(err)
            // Parte pode ter sido feita, ou outra aba está gerando. O 401 já está saindo da tela
            if (err.response?.status !== 401) await fetchWrapped(month, year)
        } finally {
            entry.isGenerating = false
        }
    }

    return {
        getEntry,
        fetchWrapped,
        generateWrapped
    }
})

function generateErrorMessage(err) {
    const status = err.response?.status
    // 401 encerra a sessão, 429 já tem o aviso do api_service, e no 409 a tela mostra a outra geração
    if ([401, 409, 429].includes(status)) return null
    if (!status) return 'O servidor não respondeu. Confira a conexão e tente de novo.'
    // O 500 vem com um texto técnico, em inglês
    if (status === 500) return 'Algo deu errado ao gerar o Wrapped. Tente de novo: o que já foi feito é reaproveitado.'
    return err.response.data?.message || 'Falha ao gerar o Wrapped. Tente de novo.'
}
