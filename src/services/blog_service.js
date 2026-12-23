import api from '@/services/api_service'

class BlogService {
    async listPosts(page = 1, perPage = 10) {
        const response = await api.get('/blog', { 
            params: { page, per_page: perPage } 
        })
        return response.data.data
    }

    // Só os que mencionam o álbum, a faixa ou um dos artistas
    async listPostsMentioning({ albumId, trackId, artistIds = [] }, page = 1, perPage = 10) {
        const params = new URLSearchParams({ page, per_page: perPage, album_id: albumId })
        if (trackId) params.append('track_id', trackId)
        artistIds.forEach(id => params.append('artist_id', id))
        const response = await api.get('/blog', { params })
        return response.data.data
    }

    async listMyPosts(page = 1, perPage = 10, status = null) {
        const params = { page, per_page: perPage }
        if (status) params.status = status
        const response = await api.get('/blog/my-posts', { params })
        return response.data.data
    }

    async getPostBySlug(slug) {
        const response = await api.get(`/blog/${slug}`)
        return response.data.data
    }

    async getMyPost(postId) {
        const response = await api.get(`/blog/my-posts/${postId}`)
        return response.data.data
    }

    async createPost(payload) {
        // payload esperado: { title, content, mentions: [...] }
        const response = await api.post('/blog', payload)
        return response.data.data
    }

    async updatePost(postId, payload) {
        const response = await api.put(`/blog/${postId}`, payload)
        return response.data.data
    }

    async deletePost(postId) {
        const response = await api.delete(`/blog/${postId}`)
        return response.data
    }
}

export default new BlogService()