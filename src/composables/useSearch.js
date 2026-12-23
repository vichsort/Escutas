import { ref, computed, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { reviewDayQuery } from '@/utils/review_day'
import { useAuthStore } from '@/stores/auth_store'
import { useAlbumStore } from '@/stores/albums_store'
import { useArtistStore } from '@/stores/artists_store'
import { useUserStore } from '@/stores/users_store'

const DEFAULT_FILTERS = ['album'] // Padrão: começa buscando por álbuns
const FILTERS = ['album', 'artist', 'user']

export function useSearch() {
    const route = useRoute()
    const router = useRouter()
    const authStore = useAuthStore()
    const albumStore = useAlbumStore()
    const artistStore = useArtistStore()
    const userStore = useUserStore()

    // A busca fica na URL (?q=...&in=album,artist), para voltar igual da página do álbum
    const textFromUrl = () => String(route.query.q ?? '')
    const filtersFromUrl = () => {
        const filters = String(route.query.in ?? '').split(',').filter(filter => FILTERS.includes(filter))
        return filters.length ? filters : DEFAULT_FILTERS
    }

    // busca
    const query = ref(textFromUrl())
    const activeFilters = ref(filtersFromUrl())

    // loading
    // É true se qualquer uma das stores estiver buscando no momento
    const isSearching = computed(() => {
        return albumStore.isLoading || artistStore.isLoading?.search || userStore.isLoading.search
    })

    // Resultados Unificados
    const combinedResults = computed(() => {
        const results = []
        
        // Se a tag 'album' estiver ativa, processa e injeta os álbuns
        if (activeFilters.value.includes('album') && albumStore.searchResults) {
            const mappedAlbums = albumStore.searchResults.map(album => ({
                ...album,
                itemType: 'album'
            }))
            results.push(...mappedAlbums)
        }
        
        // Se a tag 'artist' estiver ativa, processa e injeta os artistas
        if (activeFilters.value.includes('artist') && artistStore.searchResults) {
            const mappedArtists = artistStore.searchResults.map(artist => ({
                ...artist,
                itemType: 'artist'
            }))
            results.push(...mappedArtists)
        }

        // Se a tag 'user' estiver ativa, processa e injeta as pessoas
        if (activeFilters.value.includes('user')) {
            results.push(...userStore.searchResults.map(user => ({ ...user, itemType: 'user' })))
        }
        
        return results
    })

    const runSearch = () => {
        const text = query.value
        // A busca exige login: para o visitante, o 401 o mandaria para a home
        const canSearch = authStore.isAuthenticated && text.length >= 2

        const stores = { album: albumStore, artist: artistStore, user: userStore }
        for (const [filter, store] of Object.entries(stores)) {
            if (canSearch && activeFilters.value.includes(filter)) store.search(text)
            else store.searchResults = [] // Limpa se desmarcou ou apagou o texto
        }
    }

    const saveToUrl = () => {
        const filters = activeFilters.value.join(',')
        router.replace({
            query: {
                ...reviewDayQuery(route.query),
                ...(query.value && { q: query.value }),
                ...(filters !== DEFAULT_FILTERS.join(',') && { in: filters })
            }
        })
    }

    // Observador com Debounce (O coração do motor)
    let searchTimeout = null

    watch([query, activeFilters], () => {
        // A mudança veio da própria URL: já foi buscada
        if (query.value === textFromUrl() && activeFilters.value.join() === filtersFromUrl().join()) return
        clearTimeout(searchTimeout)

        // Se a busca tiver menos de 2 letras, limpa os resultados na hora
        if (query.value.length < 2) runSearch()

        // Aguarda 500ms de inatividade antes de bater na API
        searchTimeout = setTimeout(() => {
            saveToUrl()
            if (query.value.length >= 2) runSearch()
        }, 500)
    })

    // "Buscar" no menu, com a tela já aberta, volta para a busca vazia
    watch(() => route.query, () => {
        if (route.name !== 'search') return
        if (query.value === textFromUrl() && activeFilters.value.join() === filtersFromUrl().join()) return
        clearTimeout(searchTimeout)
        query.value = textFromUrl()
        activeFilters.value = filtersFromUrl()
        runSearch()
    })

    // Sem isto, a espera terminaria no meio da troca de tela e a cancelaria
    onBeforeRouteLeave(() => clearTimeout(searchTimeout))

    // Ao abrir a tela: busca o que está na URL ou limpa o que sobrou da vez anterior
    runSearch()

    return {
        query,
        activeFilters,
        isSearching,
        combinedResults
    }
}