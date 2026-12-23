import api from '@/services/api_service'

class InteractionService {
    async createComment(payload) {
        // payload: { target_id, target_type, content }
        const response = await api.post('/interactions/comment', payload)
        return response.data.data
    }

    // cursor: o meta.next_cursor da resposta anterior, para continuar a lista
    async getComments(targetType, targetId, { perPage = 10, cursor } = {}) {
        const response = await api.get(`/interactions/${targetType}/${targetId}/comments`, {
            params: { per_page: perPage, cursor }
        })
        return response.data // Retorna { data: [comentários], meta: { total_items, next_cursor, ... } }
    }

    async deleteComment(commentId) {
        const response = await api.delete(`/interactions/comment/${commentId}`)
        return response.data
    }

    async toggleVote(payload) {
        // payload: { target_id, target_type, value: 1 ou -1 }
        const response = await api.post('/interactions/vote', payload)
        return response.data.data // Retorna { action: "added|updated|removed", counts: {...} }
    }

    async getVotes(targetType, targetId) {
        const response = await api.get(`/interactions/${targetType}/${targetId}/votes`)
        return response.data.data // Retorna { upvotes, downvotes, score, user_vote }
    }
}

export default new InteractionService()