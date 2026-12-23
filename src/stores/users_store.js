// src/stores/users_store.js
import { defineStore } from 'pinia'
import { ref } from 'vue'
import userService from '@/services/user_service'

export const useUserStore = defineStore('users', () => {
    const searchResults = ref([])
    const currentProfile = ref(null)
    const currentReviews = ref(null)
    // As "Recentes" da barra lateral: separadas de currentReviews, que segue os filtros da biblioteca
    const recentReviews = ref(null)
    const currentCalendar = ref(null)
    const currentPlatinums = ref([])
    const currentStats = ref(null)
    const currentMonthlyTitle = ref(null)

    const isLoading = ref({
        search: false,
        profile: false,
        reviews: false,
        recentReviews: false,
        calendar: false,
        platinums: false,
        stats: false,
        monthlyTitle: false
    })
    const error = ref(null)

    // De quem são os dados de perfil acima. Ao trocar de pessoa, os da anterior saem da tela,
    // e a resposta dela que ainda chegar é descartada.
    let profileOwner = null
    // Última busca do calendário: ao trocar de mês depressa, a resposta atrasada é descartada
    let calendarRequest = 0

    function switchProfile(userParam) {
        if (userParam === profileOwner) return
        profileOwner = userParam
        currentProfile.value = null
        currentCalendar.value = null
        currentPlatinums.value = []
        currentStats.value = null
        currentMonthlyTitle.value = null
        error.value = null
        Object.assign(isLoading.value, {
            profile: false, calendar: false, platinums: false, stats: false, monthlyTitle: false
        })
    }

    async function search(query) {
        if (!query || query.length < 2) {
            searchResults.value = []
            return
        }
        isLoading.value.search = true
        try {
            searchResults.value = await userService.searchUsers(query)
        } catch (err) {
            console.error('Erro na busca de usuários:', err)
            searchResults.value = []
        } finally {
            isLoading.value.search = false
        }
    }

    async function fetchProfile(userParam) {
        switchProfile(userParam)
        isLoading.value.profile = true
        error.value = null
        try {
            const data = await userService.getProfile(userParam)
            if (userParam === profileOwner) currentProfile.value = data
        } catch (err) {
            if (userParam === profileOwner) error.value = err.response?.data?.message || 'Erro ao carregar perfil'
        } finally {
            if (userParam === profileOwner) isLoading.value.profile = false
        }
    }

    async function fetchUserReviews(userParam, params = { page: 1, per_page: 10 }) {
        isLoading.value.reviews = true
        try {
            currentReviews.value = await userService.getUserReviews(userParam, params)
        } catch (err) {
            console.error('Erro ao buscar reviews do usuário:', err)
            // Sem isto, quem chamou leria a lista anterior, que pode ser de outra pessoa
            currentReviews.value = null
        } finally {
            isLoading.value.reviews = false
        }
    }

    async function fetchRecentReviews() {
        // Ao atualizar, a lista atual continua na tela até a nova chegar
        isLoading.value.recentReviews = !recentReviews.value
        try {
            const { data } = await userService.getUserReviews('me', { page: 1, per_page: 5 })
            recentReviews.value = data
        } catch (err) {
            console.error('Erro ao buscar reviews recentes:', err)
        } finally {
            isLoading.value.recentReviews = false
        }
    }

    async function fetchUserCalendar(userParam, month, year) {
        switchProfile(userParam)
        const request = ++calendarRequest
        const isCurrent = () => userParam === profileOwner && request === calendarRequest
        isLoading.value.calendar = true
        try {
            const data = await userService.getUserCalendar(userParam, month, year)
            if (isCurrent()) currentCalendar.value = data
        } catch (err) {
            console.error('Erro ao buscar calendário:', err)
            // Sem isto, ficaria na tela o mês anterior
            if (isCurrent()) currentCalendar.value = null
        } finally {
            if (isCurrent()) isLoading.value.calendar = false
        }
    }

    async function fetchUserPlatinums(userParam) {
        switchProfile(userParam)
        isLoading.value.platinums = true
        try {
            const data = await userService.getUserPlatinums(userParam)
            if (userParam === profileOwner) currentPlatinums.value = data
        } catch (err) {
            console.error('Erro ao buscar platinas:', err)
        } finally {
            if (userParam === profileOwner) isLoading.value.platinums = false
        }
    }

    async function fetchUserStats(userParam) {
        switchProfile(userParam)
        isLoading.value.stats = true
        try {
            const data = await userService.getUserStats(userParam)
            if (userParam === profileOwner) currentStats.value = data
        } catch (err) {
            console.error('Erro ao buscar estatísticas:', err)
        } finally {
            if (userParam === profileOwner) isLoading.value.stats = false
        }
    }

    async function fetchMonthlyTitle(userParam, month, year) {
        switchProfile(userParam)
        isLoading.value.monthlyTitle = true
        try {
            const data = await userService.getMonthlyTitle(userParam, month, year)
            if (userParam === profileOwner) currentMonthlyTitle.value = data
        } catch (err) {
            console.error('Erro ao buscar título mensal:', err)
            if (userParam === profileOwner) currentMonthlyTitle.value = null
        } finally {
            if (userParam === profileOwner) isLoading.value.monthlyTitle = false
        }
    }

    async function fetchFullDashboard(userParam, month, year) {
        await Promise.allSettled([
            fetchProfile(userParam),
            fetchUserStats(userParam),
            fetchUserPlatinums(userParam),
            fetchUserCalendar(userParam, month, year),
            fetchMonthlyTitle(userParam, month, year)
        ])
    }

    return {
        searchResults, 
        currentProfile, 
        currentReviews, 
        recentReviews,
        currentCalendar,
        currentPlatinums, 
        currentStats, 
        currentMonthlyTitle, 
        isLoading, 
        error,
        search, 
        fetchProfile, 
        fetchUserReviews, 
        fetchRecentReviews,
        fetchUserCalendar,
        fetchUserPlatinums, 
        fetchUserStats, 
        fetchMonthlyTitle, 
        fetchFullDashboard
    }
})