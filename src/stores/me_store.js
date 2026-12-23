import { defineStore } from 'pinia'
import { ref } from 'vue'
import meService from '@/services/me_service'
import { useAuthStore } from '@/stores/auth_store'
import { useUserStore } from '@/stores/users_store'

export const useMeStore = defineStore('me', () => {
    const profile = ref(null)
    const nowPlaying = ref(null)
    const suggestions = ref([])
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
        isLoading, 
        error,
        fetchProfile, 
        fetchNowPlaying, 
        fetchSuggestions,
        updateMonthlyTitle,
        suggestTitle
    }
})