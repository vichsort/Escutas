// src/stores/users_store.js
import { defineStore } from 'pinia'
import { ref } from 'vue'
import userService from '@/services/user_service'

export const useUserStore = defineStore('users', () => {
    const searchResults = ref([])
    const currentProfile = ref(null)
    // As "Recentes" da barra lateral
    const recentReviews = ref(null)
    const currentCalendar = ref(null)
    const currentPlatinums = ref([])
    const currentStats = ref(null)
    const currentMonthlyTitle = ref(null) // { month, year, title }, com title nulo se não houver
    const monthlyTitleFailed = ref(false)

    const isLoading = ref({
        search: false,
        profile: false,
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
    let calendarMonth = null
    // O mesmo para o título do mês, com o mês que a tela pediu por último
    let titleRequest = 0
    let titleMonth = null

    function switchProfile(userParam) {
        if (userParam === profileOwner) return
        profileOwner = userParam
        currentProfile.value = null
        currentCalendar.value = null
        currentPlatinums.value = []
        currentStats.value = null
        currentMonthlyTitle.value = null
        monthlyTitleFailed.value = false
        titleMonth = null
        calendarMonth = null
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

    // Devolve a página a quem pediu, sem guardar aqui: duas buscas ao mesmo tempo trocariam as respostas
    function fetchUserReviews(userParam, params = { page: 1, per_page: 10 }) {
        return userService.getUserReviews(userParam, params)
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
        // As reviews de outro mês saem da tela já; as do mesmo ficam até as novas chegarem
        if (calendarMonth?.month !== month || calendarMonth?.year !== year) currentCalendar.value = null
        calendarMonth = { month, year }
        isLoading.value.calendar = !currentCalendar.value
        try {
            const data = await userService.getUserCalendar(userParam, month, year)
            if (isCurrent()) currentCalendar.value = data
        } catch (err) {
            console.error('Erro ao buscar calendário:', err)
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

    const isTitleMonth = (month, year) => titleMonth?.month === month && titleMonth?.year === year

    async function fetchMonthlyTitle(userParam, month, year) {
        switchProfile(userParam)
        // O título de outro mês sai da tela já, sem esperar a resposta
        if (!isTitleMonth(month, year)) currentMonthlyTitle.value = null
        titleMonth = { month, year }
        const request = ++titleRequest
        const isCurrent = () => userParam === profileOwner && request === titleRequest
        isLoading.value.monthlyTitle = true
        monthlyTitleFailed.value = false
        try {
            const data = await userService.getMonthlyTitle(userParam, month, year)
            if (isCurrent()) currentMonthlyTitle.value = data
        } catch (err) {
            console.error('Erro ao buscar título mensal:', err)
            if (isCurrent()) {
                currentMonthlyTitle.value = null
                monthlyTitleFailed.value = true
            }
        } finally {
            if (isCurrent()) isLoading.value.monthlyTitle = false
        }
    }

    // Título recém-gravado: só entra se a tela ainda estiver nessa pessoa e nesse mês
    function applyMonthlyTitle(userParam, data) {
        if (userParam !== profileOwner || !isTitleMonth(data.month, data.year)) return
        titleRequest++ // uma busca feita antes da gravação traria o título antigo
        currentMonthlyTitle.value = data
        monthlyTitleFailed.value = false
        isLoading.value.monthlyTitle = false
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
        recentReviews,
        currentCalendar,
        currentPlatinums, 
        currentStats, 
        currentMonthlyTitle, 
        monthlyTitleFailed,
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
        applyMonthlyTitle,
        fetchFullDashboard
    }
})