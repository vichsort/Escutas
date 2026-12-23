import { ref, reactive, watch } from 'vue'
import { useUserStore } from '@/stores/users_store'

// Sem argumento, a biblioteca do próprio usuário
export function useLibrary(userParam = 'me', perPage = 20) {
    const userStore = useUserStore()

    // dados
    const reviews = ref([])
    const isLoading = ref(true)
    const isLoadingMore = ref(false)

    // paginação
    const pagination = reactive({
        page: 1,
        per_page: perPage,
        total: 0,
        has_next: false
    })

    // filtros
    const filters = reactive({
        search: '',
        tier: null,
        is_private: null,
        sort_by: 'created_at', // Padrão: mais recentes
        sort_order: 'desc'
    })

    // Buscar Dados
    const fetchReviews = async (reset = false) => {
        if (reset) {
            pagination.page = 1
            isLoading.value = true
            reviews.value = []
        } else {
            isLoadingMore.value = true
        }

        try {
            // Limpa os filtros nulos/vazios antes de mandar pra API
            const cleanFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== null && v !== '')
            )

            const params = {
                page: pagination.page,
                per_page: pagination.per_page,
                ...cleanFilters
            }

            await userStore.fetchUserReviews(userParam, params)

            const response = userStore.currentReviews
            if (!response) return

            const { data: items, meta } = response

            if (reset) {
                reviews.value = items
            } else {
                reviews.value = [...reviews.value, ...items]
            }

            pagination.total = meta.total_items
            pagination.has_next = pagination.page < meta.total_pages

        } catch (error) {
            console.error('Erro ao buscar biblioteca:', error)
        } finally {
            isLoading.value = false
            isLoadingMore.value = false
        }
    }

    // Carregar Mais (Paginação)
    const loadMore = () => {
        if (pagination.has_next && !isLoadingMore.value) {
            pagination.page++
            fetchReviews(false)
        }
    }

    // Atualizar Filtros (A UI vai usar isso)
    const updateFilters = (newFilters) => {
        Object.assign(filters, newFilters)
    }

    // ve mudanças nos filtros e dispara a busca com Debounce
    let searchTimeout = null
    watch(filters, () => {
        clearTimeout(searchTimeout)
        searchTimeout = setTimeout(() => {
            fetchReviews(true)
        }, 300) // 300ms de debounce para não afogar o backend enquanto digita/clica
    }, { deep: true })

    return {
        reviews,
        isLoading,
        isLoadingMore,
        pagination,
        filters,
        fetchReviews,
        loadMore,
        updateFilters
    }
}