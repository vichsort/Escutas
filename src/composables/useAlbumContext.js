import { ref } from 'vue'
import { useAlbumStore } from '@/stores/albums_store'
import { useAuthStore } from '@/stores/auth_store'
import { useBlogStore } from '@/stores/blog_store'

const POSTS_PER_PAGE = 3

/**
 * O que já existe no Escutas sobre o que está tocando: as reviews do próprio usuário, a média da
 * comunidade e os posts que mencionam o disco, a faixa ou os artistas.
 */
export function useAlbumContext() {
    const albumStore = useAlbumStore()
    const authStore = useAuthStore()
    const blogStore = useBlogStore()

    const ownReviews = ref([])
    const community = ref(null)
    const posts = ref([])
    const postsTotal = ref(0)
    const isLoading = ref(false)
    const isLoadingMore = ref(false)
    const error = ref(null)

    let target = null
    let postsPage = 0
    // Muda a cada busca: a resposta de um disco que já foi trocado por outro é descartada
    let request = 0

    async function load(track) {
        const current = ++request
        target = {
            albumId: track.album.id,
            trackId: track.track_id,
            artistIds: (track.artists ?? []).map(artist => artist.id)
        }
        ownReviews.value = []
        community.value = null
        posts.value = []
        postsTotal.value = 0
        postsPage = 0
        error.value = null
        isLoading.value = true
        isLoadingMore.value = false

        const [reviewsResult, postsResult] = await Promise.allSettled([
            albumStore.fetchReviewsPreview(target.albumId),
            blogStore.fetchPostsMentioning(target, 1, POSTS_PER_PAGE)
        ])
        if (current !== request) return

        if (reviewsResult.status === 'fulfilled') {
            const { data, meta } = reviewsResult.value
            // A API manda as do próprio usuário primeiro
            ownReviews.value = data.filter(review => review.user_id === authStore.user?.id)
            community.value = meta.community
        }
        if (postsResult.status === 'fulfilled') applyPosts(postsResult.value)

        const failed = [
            reviewsResult.status === 'rejected' && 'as reviews',
            postsResult.status === 'rejected' && 'os posts do blog'
        ].filter(Boolean)
        if (failed.length) error.value = `Não foi possível carregar ${failed.join(' e ')}.`
        isLoading.value = false
    }

    async function loadMorePosts() {
        if (isLoadingMore.value) return
        const current = request
        isLoadingMore.value = true
        try {
            const data = await blogStore.fetchPostsMentioning(target, postsPage + 1, POSTS_PER_PAGE)
            if (current === request) applyPosts(data)
        } catch (err) {
            // Os que já vieram continuam, e o botão permite tentar de novo
            console.error('Erro ao buscar mais posts:', err)
        } finally {
            if (current === request) isLoadingMore.value = false
        }
    }

    function applyPosts(data) {
        const shown = new Set(posts.value.map(post => post.id))
        posts.value = [...posts.value, ...data.items.filter(post => !shown.has(post.id))]
        postsPage = data.page
        // Na última página não há mais nada, mesmo que um post tenha saído do ar nesse meio-tempo
        postsTotal.value = data.page < data.pages ? data.total : posts.value.length
    }

    return { ownReviews, community, posts, postsTotal, isLoading, isLoadingMore, error, load, loadMorePosts }
}
