import { defineStore } from 'pinia'
import { ref } from 'vue'
import meService from '@/services/me_service'
import { useAuthStore } from '@/stores/auth_store'
import { useUserStore } from '@/stores/users_store'

export const useMeStore = defineStore('me', () => {
    const profile = ref(null)
    const nowPlaying = ref(null)
    const suggestions = ref([])
    const platinumSuggestions = ref([])
    const platinumSuggestionsStatus = ref('loading') // loading, ready ou error
    const isLoading = ref(false)
    const error = ref(null)

    async function fetchProfile() {
        isLoading.value = true
        error.value = null
        try {
            profile.value = await meService.getProfile()
            return profile.value
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao carregar perfil.'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    let isFetchingNowPlaying = false

    // silent: atualização periódica, que não avisa da falha nem tira o cartão da tela por causa dela
    async function fetchNowPlaying(silent = false) {
        if (isFetchingNowPlaying) return
        isFetchingNowPlaying = true
        try {
            nowPlaying.value = await meService.getNowPlaying(silent)
        } catch (err) {
            console.error('Erro ao buscar o que está tocando:', err)
            if (!silent) nowPlaying.value = null
        } finally {
            isFetchingNowPlaying = false
        }
    }

    async function fetchSuggestions() {
        isLoading.value = true
        try {
            suggestions.value = await meService.getSuggestions()
        } catch (err) {
            console.error('Erro ao buscar sugestões:', err)
        } finally {
            isLoading.value = false
        }
    }

    let platinumSuggestionsRequest = 0

    // Ao atualizar, a lista atual fica na tela até a nova chegar. Se falhar, ela sai: pode ter
    // um disco que acabou de ser avaliado
    async function fetchPlatinumSuggestions() {
        const request = ++platinumSuggestionsRequest
        platinumSuggestionsStatus.value = 'loading'
        try {
            const data = await meService.getPlatinumSuggestions()
            if (request !== platinumSuggestionsRequest) return
            platinumSuggestions.value = data
            platinumSuggestionsStatus.value = 'ready'
        } catch (err) {
            console.error('Erro ao buscar sugestões de platina:', err)
            if (request !== platinumSuggestionsRequest) return
            platinumSuggestions.value = []
            platinumSuggestionsStatus.value = 'error'
        }
    }

    // As falhas sobem para a tela, que mostra a mensagem no mês em que aconteceram
    async function updateMonthlyTitle(month, year, title) {
        const data = await meService.setMonthlyTitle({ month, year, title })
        useUserStore().applyMonthlyTitle(useAuthStore().user?.id, data)
        return data
    }

    // Só uma sugestão: nada é gravado. previous é o título a não repetir
    async function suggestTitle(month, year, previous) {
        const data = await meService.generateMonthlyTitle({ month, year, previous })
        return data.title
    }

    return { 
        profile, 
        nowPlaying, 
        suggestions,
        platinumSuggestions,
        platinumSuggestionsStatus,
        isLoading, 
        error,
        fetchProfile, 
        fetchNowPlaying, 
        fetchSuggestions,
        fetchPlatinumSuggestions,
        updateMonthlyTitle,
        suggestTitle
    }
})