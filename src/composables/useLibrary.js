import { computed, onScopeDispose, reactive, ref, toValue, watch } from 'vue'
import { useUserStore } from '@/stores/users_store'

// O máximo que a API aceita por página
const MAX_PER_PAGE = 100
const SEARCH_DELAY = 300

export const DEFAULT_FILTERS = {
    search: '',
    tier: null,
    is_private: null,
    sort_by: 'created_at', // Padrão: mais recentes
    sort_order: 'desc'
}

// Sem argumento, a biblioteca do próprio usuário.
// wholeList (valor, ref ou função): busca todas as páginas de uma vez, para a tierlist. Nesse modo o
// tier e a ordem não vão para a API: quem mostra decide, depois de ver todas as reviews de cada álbum
export function useLibrary(userParam = 'me', perPage = 20, { wholeList = false, initialFilters = {} } = {}) {
    const userStore = useUserStore()

    // dados
    const reviews = ref([])
    const isLoading = ref(true)
    const isLoadingMore = ref(false)
    const error = ref(null) // a lista não carregou
    const loadMoreError = ref(null) // só a página seguinte não carregou

    // paginação
    const pagination = reactive({
        page: 1,
        per_page: perPage,
        total: 0,
        has_next: false
    })

    // filtros
    const filters = reactive({ ...DEFAULT_FILTERS, ...initialFilters })

    // O que vai para a API, sem os filtros vazios
    const query = computed(() => {
        const { search, tier, is_private, sort_by, sort_order } = filters
        const shared = { search: search.trim(), is_private }
        const params = toValue(wholeList) ? shared : { ...shared, tier, sort_by, sort_order }
        return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null && v !== ''))
    })

    // Ao trocar de filtro, a resposta da busca anterior que ainda chegar é descartada
    let request = 0
    let searchTimeout = null

    const fetchPage = (page, per_page = pagination.per_page) =>
        userStore.fetchUserReviews(userParam, { page, per_page, ...query.value })

    const fetchWholeList = async () => {
        const first = await fetchPage(1, MAX_PER_PAGE)
        const rest = await Promise.all(
            Array.from({ length: Math.max(first.meta.total_pages - 1, 0) }, (_, i) => fetchPage(i + 2, MAX_PER_PAGE))
        )
        // Uma review publicada no meio da busca empurra as outras, e uma delas viria em duas páginas
        const unique = new Map([first, ...rest].flatMap(({ data }) => data).map(review => [review.id, review]))
        return { data: [...unique.values()], meta: { total_items: unique.size, total_pages: 1 } }
    }

    // Esvazia a lista na hora: a dos filtros antigos não fica na tela nem recebe a página seguinte
    const startOver = () => {
        clearTimeout(searchTimeout)
        request++
        reviews.value = []
        error.value = null
        loadMoreError.value = null
        isLoading.value = true
        isLoadingMore.value = false
        pagination.page = 1
        pagination.has_next = false
    }

    const fetchReviews = async () => {
        startOver()
        const current = request
        try {
            const { data, meta } = await (toValue(wholeList) ? fetchWholeList() : fetchPage(1))
            if (current !== request) return
            reviews.value = data
            pagination.total = meta.total_items
            pagination.has_next = meta.total_pages > 1
        } catch (err) {
            if (current !== request) return
            console.error('Erro ao buscar biblioteca:', err)
            error.value = 'Não foi possível carregar as reviews.'
        } finally {
            if (current === request) isLoading.value = false
        }
    }

    // Carregar Mais (Paginação)
    const loadMore = async () => {
        if (!pagination.has_next || isLoadingMore.value || isLoading.value) return
        const current = request
        const page = pagination.page + 1
        isLoadingMore.value = true
        loadMoreError.value = null
        try {
            const { data, meta } = await fetchPage(page)
            if (current !== request) return
            const known = new Set(reviews.value.map(review => review.id))
            reviews.value = [...reviews.value, ...data.filter(review => !known.has(review.id))]
            pagination.page = page
            pagination.total = meta.total_items
            pagination.has_next = page < meta.total_pages
        } catch (err) {
            if (current !== request) return
            console.error('Erro ao carregar mais reviews:', err)
            loadMoreError.value = 'Não foi possível carregar mais reviews.'
        } finally {
            if (current === request) isLoadingMore.value = false
        }
    }

    // Atualizar Filtros (A UI vai usar isso)
    const updateFilters = (newFilters) => {
        Object.assign(filters, newFilters)
    }

    // Só a digitação espera; os outros filtros buscam no clique
    watch([() => JSON.stringify(query.value), () => toValue(wholeList)], ([now], [before]) => {
        const isTyping = JSON.parse(now).search !== JSON.parse(before).search
        startOver()
        if (isTyping) searchTimeout = setTimeout(fetchReviews, SEARCH_DELAY)
        else fetchReviews()
    })

    onScopeDispose(() => {
        clearTimeout(searchTimeout)
        request++
    })

    return {
        reviews,
        isLoading,
        isLoadingMore,
        error,
        loadMoreError,
        pagination,
        filters,
        fetchReviews,
        loadMore,
        updateFilters
    }
}
