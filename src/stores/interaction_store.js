import { defineStore } from 'pinia'
import { ref } from 'vue'
import interactionService from '@/services/interaction_service'

const COMMENTS_PER_PAGE = 10

const emptyComments = () => ({ items: [], total: 0, next_cursor: null, loaded: false })
const noLoading = () => ({ comments: false, more: false, votes: false, send: false, vote: false })
const noErrors = () => ({ comments: null, more: null, votes: null })
const keyOf = (type, id) => `${type}:${id}`

// Comentários e votos da review ou do post que está na tela
export const useInteractionStore = defineStore('interactions', () => {
    const target = ref(null) // { type: 'REVIEW' | 'POST', id }
    const comments = ref(emptyComments())
    const votes = ref(null) // { upvotes, downvotes, score, user_vote: 1 | -1 | null }

    // Texto ainda não enviado, por alvo: a tela recria o bloco ao recarregar a review
    const drafts = ref({})

    // Ids dos comentários com voto em andamento: um não trava os outros
    const votingComments = ref(new Set())

    // Cada ação tem o próprio estado, para uma não travar a outra nem mostrar o erro dela.
    // Falha ao enviar, votar ou excluir sobe para quem chamou.
    const isLoading = ref(noLoading())
    const error = ref(noErrors())

    // Muda a cada alvo aberto: descarta a resposta que chega depois da troca de tela
    let session = 0
    // Muda a cada busca da primeira página
    let commentsRequest = 0

    function open(type, id) {
        session++
        target.value = { type, id }
        comments.value = emptyComments()
        votes.value = null
        isLoading.value = noLoading()
        error.value = noErrors()
        votingComments.value = new Set()
        return Promise.all([fetchComments(), fetchVotes()])
    }

    async function fetchComments() {
        const request = ++commentsRequest
        const { type, id } = target.value
        isLoading.value.comments = true
        error.value.comments = null
        try {
            const { data, meta } = await interactionService.getComments(type, id, { perPage: COMMENTS_PER_PAGE })
            if (request !== commentsRequest) return
            comments.value = { items: data, total: meta.total_items, next_cursor: meta.next_cursor, loaded: true }
        } catch (err) {
            console.error('Erro ao buscar comentários:', err)
            if (request === commentsRequest) error.value.comments = 'Falha ao carregar os comentários.'
        } finally {
            if (request === commentsRequest) isLoading.value.comments = false
        }
    }

    // Continua do último recebido, e não de um número de página, que desloca ao comentar ou excluir
    async function fetchMoreComments() {
        const cursor = comments.value.next_cursor
        if (!cursor || isLoading.value.more) return
        const current = session
        const { type, id } = target.value
        const totalBefore = comments.value.total
        isLoading.value.more = true
        error.value.more = null
        try {
            const { data, meta } = await interactionService.getComments(type, id, { perPage: COMMENTS_PER_PAGE, cursor })
            if (current !== session) return
            const { items, total } = comments.value
            comments.value = {
                items: [...items, ...data],
                // Se comentou ou excluiu durante a busca, o total da resposta pode já estar velho
                total: total === totalBefore ? meta.total_items : total,
                next_cursor: meta.next_cursor,
                loaded: true
            }
        } catch (err) {
            console.error('Erro ao buscar mais comentários:', err)
            if (current === session) error.value.more = 'Falha ao carregar mais comentários.'
        } finally {
            if (current === session) isLoading.value.more = false
        }
    }

    async function addComment(content) {
        if (isLoading.value.send) return
        const current = session
        const { type, id } = target.value
        isLoading.value.send = true
        try {
            const comment = await interactionService.createComment({ target_type: type, target_id: id, content })
            delete drafts.value[keyOf(type, id)]
            if (current !== session) return
            if (comments.value.loaded) {
                comments.value.items.unshift(comment)
                comments.value.total++
            } else {
                // A lista ainda não chegou ou falhou: busca de novo, já com o comentário
                fetchComments()
            }
        } finally {
            if (current === session) isLoading.value.send = false
        }
    }

    async function removeComment(commentId) {
        const current = session
        try {
            await interactionService.deleteComment(commentId)
        } catch (err) {
            // 404: já foi excluído em outra aba
            if (err.response?.status !== 404) throw err
        }
        if (current !== session) return
        comments.value.items = comments.value.items.filter(c => c.id !== commentId)
        comments.value.total = Math.max(0, comments.value.total - 1)
        if (!comments.value.items.length) await fetchMoreComments()
    }

    async function fetchVotes() {
        const current = session
        const { type, id } = target.value
        isLoading.value.votes = true
        error.value.votes = null
        try {
            const counts = await interactionService.getVotes(type, id)
            if (current === session) votes.value = counts
        } catch (err) {
            console.error('Erro ao buscar votos:', err)
            if (current === session) error.value.votes = 'Falha ao carregar os votos.'
        } finally {
            if (current === session) isLoading.value.votes = false
        }
    }

    // Repetir o mesmo valor tira o voto
    async function toggleVote(value) {
        if (isLoading.value.vote) return
        const current = session
        const { type, id } = target.value
        isLoading.value.vote = true
        try {
            const { counts } = await interactionService.toggleVote({ target_type: type, target_id: id, value })
            if (current === session) votes.value = counts
        } finally {
            if (current === session) isLoading.value.vote = false
        }
    }

    async function toggleCommentVote(commentId, value) {
        if (votingComments.value.has(commentId)) return
        const current = session
        votingComments.value.add(commentId)
        try {
            const { counts } = await interactionService.toggleVote({ target_type: 'COMMENT', target_id: commentId, value })
            if (current !== session) return
            // Procurado agora: a lista pode ter mudado durante a espera
            const comment = comments.value.items.find(c => c.id === commentId)
            if (comment) comment.votes = counts
        } finally {
            if (current === session) votingComments.value.delete(commentId)
        }
    }

    const getDraft = (type, id) => drafts.value[keyOf(type, id)] ?? ''
    const setDraft = (type, id, text) => { drafts.value[keyOf(type, id)] = text }

    return {
        target,
        comments,
        votes,
        votingComments,
        isLoading,
        error,
        open,
        fetchComments,
        fetchMoreComments,
        addComment,
        removeComment,
        fetchVotes,
        toggleVote,
        toggleCommentVote,
        getDraft,
        setDraft
    }
})
