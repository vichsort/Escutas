import api from '@/services/api_service'

class WrappedService {
    // O que já foi gerado para o mês; generated_at nulo: nada ainda
    async getMonthlyWrapped(month, year) {
        const response = await api.get('/wrapped/monthly', { params: { month, year } })
        return response.data.data
    }

    async generateMonthlyWrapped(month, year) {
        const response = await api.post('/wrapped/generate-monthly', { month, year })
        return response.data.data
    }
}

export default new WrappedService()
