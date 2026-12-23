import api from '@/services/api_service'

class MeService {
    async getProfile() {
        const response = await api.get('/me')
        return response.data.data
    }

    async getNowPlaying(silent = false) {
        const response = await api.get('/me/now-playing', { silent })
        return response.data.data
    }

    async getSuggestions() {
        const response = await api.get('/me/suggestions')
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