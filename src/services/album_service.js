import api from '@/services/api_service'

class AlbumService {
    async searchAlbums(query) {
        if (!query) return []
        const response = await api.get('/albums/search', { params: { q: query } })
        return response.data.data
    }

    async getAlbumDetails(spotifyId) {
        const response = await api.get(`/albums/${spotifyId}`)
        return response.data.data
    }

    async getAlbumReviews(spotifyId, page = 1, perPage = 10) {
        const response = await api.get(`/albums/${spotifyId}/reviews`, { params: { page, per_page: perPage } })
        return response.data // Com o meta: paginação, resumo do álbum e média da comunidade
    }

    async createCustomAlbum(payload) {
        // payload: { name, artist_name, cover_url, tracks: [{ name, track_number, duration_ms }] }
        const response = await api.post('/albums/custom', payload)
        return response.data.data // O id para o resto do app é o spotify_album_id ("custom:...")
    }

    async curateAlbum(spotifyId, isCanonical) {
        const response = await api.post(`/albums/${spotifyId}/curate`, { is_canonical: isCanonical })
        return response.data.data
    }

    async removeCurationVote(spotifyId) {
        const response = await api.delete(`/albums/${spotifyId}/curate`)
        return response.data.data
    }
}

export default new AlbumService()