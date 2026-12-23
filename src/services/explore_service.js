import api from '@/services/api_service'

// Cada rota dá um nome ao id; aqui vira `id`, que é o que os cards e as rotas do front usam
const withId = (field) => ({ [field]: id, ...item }) => ({ id, ...item })

class ExploreService {
    async getTrendingAlbums() {
        const response = await api.get('/explore/trending')
        return response.data.data.map(withId('spotify_album_id'))
    }

    async getHallOfFame() {
        const response = await api.get('/explore/hall-of-fame')
        return response.data.data.map(withId('spotify_album_id'))
    }

    async getGlobalFeed() {
        const response = await api.get('/explore/feed')
        return response.data.data
    }

    async getTopReviewers() {
        const response = await api.get('/explore/top-reviewers')
        return response.data.data.map(withId('user_id'))
    }

    // Exige login: para o visitante, o 401 encerraria a sessão e o mandaria para a home
    async getBubble() {
        const response = await api.get('/explore/bubble')
        return response.data.data
    }
}

export default new ExploreService()
