import { defineStore } from 'pinia'
import { ref } from 'vue'
import exploreService from '@/services/explore_service'

export const useExploreStore = defineStore('explore', () => {
    const trendingAlbums = ref([])
    const hallOfFame = ref([])
    const globalFeed = ref([])
    const topReviewers = ref([])
    // Aclamados que o usuário ainda não avaliou
    const bubbleAlbums = ref([])

    // Um por bloco: a falha de um não aparece nos outros nem passa por lista vazia
    const isLoading = ref({ trending: false, fame: false, feed: false, reviewers: false, bubble: false })
    const error = ref({ trending: null, fame: null, feed: null, reviewers: null, bubble: null })

    // Ao atualizar, a lista atual continua na tela até a nova chegar
    async function load(block, list, request, message) {
        isLoading.value[block] = true
        error.value[block] = null
        try {
            list.value = await request()
        } catch (err) {
            console.error(message, err)
            error.value[block] = message
        } finally {
            isLoading.value[block] = false
        }
    }

    const fetchTrending = () =>
        load('trending', trendingAlbums, exploreService.getTrendingAlbums, 'Não foi possível carregar os álbuns em alta.')

    const fetchHallOfFame = () =>
        load('fame', hallOfFame, exploreService.getHallOfFame, 'Não foi possível carregar o hall da fama.')

    const fetchGlobalFeed = () =>
        load('feed', globalFeed, exploreService.getGlobalFeed, 'Não foi possível carregar as reviews recentes.')

    const fetchTopReviewers = () =>
        load('reviewers', topReviewers, exploreService.getTopReviewers, 'Não foi possível carregar os top avaliadores.')

    // Só com login
    const fetchBubble = () =>
        load('bubble', bubbleAlbums, exploreService.getBubble, 'Não foi possível carregar os álbuns aclamados.')

    return {
        trendingAlbums,
        hallOfFame,
        globalFeed,
        topReviewers,
        bubbleAlbums,
        isLoading,
        error,
        fetchTrending,
        fetchHallOfFame,
        fetchGlobalFeed,
        fetchTopReviewers,
        fetchBubble
    }
})
