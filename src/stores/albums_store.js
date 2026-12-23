import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import albumService from '@/services/album_service'

const REVIEWS_PER_PAGE = 10

export const useAlbumStore = defineStore('albums', () => {
    const searchResults = ref([])
    const currentAlbum = ref(null)
    const isLoading = ref(false)
    const error = ref(null)

    // Página do álbum: separada de currentAlbum, que o modal de review também usa
    const pageDetails = ref(null)
    const pageSummary = ref(null)
    const pageReviews = ref([])
    const pageCommunity = ref(null)
    const pagePagination = ref({ page: 0, total: 0, has_next: false })
    const pageLoading = ref({ details: false, reviews: false, more: false, curation: false })
    const pageError = ref({ details: null, reviews: null })

    // Os detalhes vêm do Spotify e exigem login; o resumo vem junto com as reviews, para qualquer um
    const pageAlbum = computed(() => pageDetails.value ?? pageSummary.value)

    // De qual álbum são os dados da página. Ao trocar, os do anterior saem da tela, e a resposta
    // dele que ainda chegar é descartada.
    let pageAlbumId = null
    // Muda a cada busca da primeira página: descarta também um "Carregar Mais" da lista antiga
    let reviewsRequest = 0

    function switchAlbumPage(spotifyId) {
        if (spotifyId === pageAlbumId) return
        pageAlbumId = spotifyId
        reviewsRequest++
        pageDetails.value = null
        pageSummary.value = null
        pageReviews.value = []
        pageCommunity.value = null
        pagePagination.value = { page: 0, total: 0, has_next: false }
        pageLoading.value = { details: false, reviews: false, more: false, curation: false }
        pageError.value = { details: null, reviews: null }
    }

    async function fetchPageDetails(spotifyId) {
        switchAlbumPage(spotifyId)
        pageLoading.value.details = true
        pageError.value.details = null
        try {
            const data = await albumService.getAlbumDetails(spotifyId)
            if (spotifyId === pageAlbumId) pageDetails.value = data
        } catch (err) {
            if (spotifyId === pageAlbumId) pageError.value.details = err.response?.data?.message || 'Erro ao carregar o álbum'
        } finally {
            if (spotifyId === pageAlbumId) pageLoading.value.details = false
        }
    }

    // Ao atualizar o mesmo álbum, a lista atual continua na tela até a nova chegar
    async function fetchPageReviews(spotifyId) {
        switchAlbumPage(spotifyId)
        const request = ++reviewsRequest
        pageLoading.value.reviews = true
        pageLoading.value.more = false
        pageError.value.reviews = null
        try {
            const { data, meta } = await albumService.getAlbumReviews(spotifyId, 1, REVIEWS_PER_PAGE)
            if (request !== reviewsRequest) return
            pageReviews.value = data
            applyReviewsMeta(meta)
        } catch (err) {
            if (request === reviewsRequest) pageError.value.reviews = err.response?.data?.message || 'Erro ao carregar as reviews'
        } finally {
            if (request === reviewsRequest) pageLoading.value.reviews = false
        }
    }

    async function fetchMorePageReviews() {
        if (!pagePagination.value.has_next || pageLoading.value.reviews || pageLoading.value.more) return
        const request = reviewsRequest
        pageLoading.value.more = true
        pageError.value.reviews = null
        try {
            const { data, meta } = await albumService.getAlbumReviews(
                pageAlbumId, pagePagination.value.page + 1, REVIEWS_PER_PAGE
            )
            if (request !== reviewsRequest) return
            // Uma review publicada nesse meio-tempo empurra para cá uma que já está na lista
            const shown = new Set(pageReviews.value.map(review => review.id))
            pageReviews.value = [...pageReviews.value, ...data.filter(review => !shown.has(review.id))]
            applyReviewsMeta(meta)
        } catch (err) {
            if (request === reviewsRequest) pageError.value.reviews = err.response?.data?.message || 'Erro ao carregar as reviews'
        } finally {
            if (request === reviewsRequest) pageLoading.value.more = false
        }
    }

    // Menu do "Ouvindo agora": quem chama guarda o resultado, para não mexer na página do álbum
    function fetchReviewsPreview(spotifyId) {
        return albumService.getAlbumReviews(spotifyId, 1, REVIEWS_PER_PAGE)
    }

    function applyReviewsMeta(meta) {
        pageSummary.value = meta.album
        pageCommunity.value = meta.community
        pagePagination.value = { page: meta.page, total: meta.total_items, has_next: meta.has_next }
    }

    async function search(query) {
        if (!query) {
            searchResults.value = []
            return
        }
        isLoading.value = true
        error.value = null
        try {
            searchResults.value = await albumService.searchAlbums(query)
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao buscar álbuns'
            searchResults.value = []
        } finally {
            isLoading.value = false
        }
    }

    async function fetchAlbumDetails(spotifyId) {
        isLoading.value = true
        error.value = null
        try {
            currentAlbum.value = await albumService.getAlbumDetails(spotifyId)
            return currentAlbum.value
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao carregar detalhes do álbum'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    // isCanonical nulo retira o voto. A resposta traz a situação do álbum já com os votos de todos
    // Quem chama mostra o erro e controla a espera: o formulário não disputa o isLoading da busca
    const createCustomAlbum = (payload) => albumService.createCustomAlbum(payload)

    async function submitCuration(spotifyId, isCanonical) {
        pageLoading.value.curation = true
        try {
            const curation = isCanonical === null
                ? await albumService.removeCurationVote(spotifyId)
                : await albumService.curateAlbum(spotifyId, isCanonical)

            for (const album of [pageDetails.value, currentAlbum.value]) {
                if (album?.id !== spotifyId) continue
                album.curation = curation
                album.is_canonical = curation.is_canonical
            }
            return curation
        } finally {
            if (spotifyId === pageAlbumId) pageLoading.value.curation = false
        }
    }

    return { 
        searchResults, currentAlbum, isLoading, error, 
        pageAlbum, pageDetails, pageReviews, pageCommunity, pagePagination, pageLoading, pageError,
        search, fetchAlbumDetails, createCustomAlbum, submitCuration,
        fetchPageDetails, fetchPageReviews, fetchMorePageReviews, fetchReviewsPreview
    }
})