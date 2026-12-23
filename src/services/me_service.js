import api from '@/services/api_service'

class MeService {
    async getProfile() {
        const response = await api.get('/me')
        return response.data.data
    }

    async getSettings() {
        const response = await api.get('/me/settings')
        return response.data.data
    }

    async updateSettings(changes) {
        const response = await api.patch('/me/settings', changes)
        return response.data.data
    }

    async getAccount() {
        const response = await api.get('/me/account')
        return response.data.data
    }

    async updateAccount(changes) {
        const response = await api.patch('/me/account', changes)
        return response.data.data
    }

    async exportAccount() {
        const response = await api.get('/me/account/export')
        return response.data.data
    }

    async deleteAccount(confirmation) {
        await api.delete('/me/account', { data: { confirmation } })
    }

    async getNowPlaying(silent = false) {
        const response = await api.get('/me/now-playing', { silent })
        return response.data.data
    }

    async getSuggestions() {
        const response = await api.get('/me/suggestions')
        return response.data.data
    }

    async getPlatinumSuggestions() {
        const response = await api.get('/me/suggestions/platinums')
        return response.data.data
    }

    async setMonthlyTitle(payload) {
        // payload esperado: { month, year, title }
        const response = await api.post('/me/monthly-title', payload)
        return response.data.data
    }

    async generateMonthlyTitle(payload) {
        // payload esperado: { month, year, previous }. Devolve uma sugestão, sem gravar
        const response = await api.post('/me/monthly-title/generate', payload)
        return response.data.data
    }
}

export default new MeService()