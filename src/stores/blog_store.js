import { defineStore } from 'pinia'
import { ref } from 'vue'
import blogService from '@/services/blog_service'
import userService from '@/services/user_service'

const POSTS_PER_PAGE = 20
const MY_POSTS_PER_PAGE = 50

export const useBlogStore = defineStore('blog', () => {
    // Posts da comunidade: abre sem login
    const postsPagination = ref({ items: [], page: 0, total: 0, has_next: false })
    // Posts do usuário logado, em qualquer status
    const myPosts = ref([])
    const myPostsPage = ref({ page: 0, has_next: false })
    // Cada lista tem a própria falha, para uma não aparecer na outra nem passar por lista vazia
    const listError = ref({ posts: null, morePosts: null, myPosts: null, moreMyPosts: null })

    // Posts publicados de um usuário, na tela de perfil
    const userPostsPagination = ref({ user_id: null, items: [], page: 1, total: 0, has_next: false })
    const userPostsError = ref(null)

    const currentPost = ref(null)

    const isLoading = ref({
        posts: false,
        morePosts: false,
        myPosts: false,
        moreMyPosts: false,
        userPosts: false,
        post: false,
        action: false
    })
    const error = ref(null)

    // Muda a cada busca da primeira página: descarta também um "Carregar Mais" da lista antiga
    let postsRequest = 0

    // Ao atualizar, a lista atual continua na tela até a nova chegar
    async function fetchPosts() {
        const request = ++postsRequest
        isLoading.value.posts = true
        isLoading.value.morePosts = false
        listError.value.posts = null
        listError.value.morePosts = null
        try {
            const data = await blogService.listPosts(1, POSTS_PER_PAGE)
            if (request !== postsRequest) return
            postsPagination.value = { items: data.items, page: 1, total: data.total, has_next: 1 < data.pages }
        } catch (err) {
            console.error('Erro ao listar posts:', err)
            if (request === postsRequest) listError.value.posts = 'Falha ao carregar os posts da comunidade.'
        } finally {
            if (request === postsRequest) isLoading.value.posts = false
        }
    }

    async function fetchMorePosts() {
        if (!postsPagination.value.has_next || isLoading.value.posts || isLoading.value.morePosts) return
        const request = postsRequest
        const page = postsPagination.value.page + 1
        isLoading.value.morePosts = true
        listError.value.morePosts = null
        try {
            const data = await blogService.listPosts(page, POSTS_PER_PAGE)
            if (request !== postsRequest) return
            // Um post publicado nesse meio-tempo empurra para cá um que já está na lista
            const shown = new Set(postsPagination.value.items.map(post => post.id))
            postsPagination.value = {
                items: [...postsPagination.value.items, ...data.items.filter(post => !shown.has(post.id))],
                page,
                total: data.total,
                has_next: page < data.pages
            }
        } catch (err) {
            console.error('Erro ao listar mais posts:', err)
            if (request === postsRequest) listError.value.morePosts = 'Falha ao carregar mais posts.'
        } finally {
            if (request === postsRequest) isLoading.value.morePosts = false
        }
    }

    // Menu do "Ouvindo agora": quem chama guarda a lista, para não mexer na da comunidade
    function fetchPostsMentioning(target, page, perPage) {
        return blogService.listPostsMentioning(target, page, perPage)
    }

    let myPostsRequest = 0

    async function fetchMyPosts() {
        const request = ++myPostsRequest
        isLoading.value.myPosts = true
        isLoading.value.moreMyPosts = false
        listError.value.myPosts = null
        listError.value.moreMyPosts = null
        try {
            const data = await blogService.listMyPosts(1, MY_POSTS_PER_PAGE)
            if (request !== myPostsRequest) return
            myPosts.value = data.items
            myPostsPage.value = { page: 1, has_next: 1 < data.pages }
        } catch (err) {
            console.error('Erro ao listar meus posts:', err)
            if (request === myPostsRequest) listError.value.myPosts = 'Falha ao carregar seus posts.'
        } finally {
            if (request === myPostsRequest) isLoading.value.myPosts = false
        }
    }

    async function fetchMoreMyPosts() {
        if (!myPostsPage.value.has_next || isLoading.value.myPosts || isLoading.value.moreMyPosts) return
        const request = myPostsRequest
        const page = myPostsPage.value.page + 1
        isLoading.value.moreMyPosts = true
        listError.value.moreMyPosts = null
        try {
            const data = await blogService.listMyPosts(page, MY_POSTS_PER_PAGE)
            if (request !== myPostsRequest) return
            // Um post criado em outra aba nesse meio-tempo empurra para cá um que já está na lista
            const shown = new Set(myPosts.value.map(post => post.id))
            myPosts.value = [...myPosts.value, ...data.items.filter(post => !shown.has(post.id))]
            myPostsPage.value = { page, has_next: page < data.pages }
        } catch (err) {
            console.error('Erro ao listar mais dos meus posts:', err)
            if (request === myPostsRequest) listError.value.moreMyPosts = 'Falha ao carregar mais posts.'
        } finally {
            if (request === myPostsRequest) isLoading.value.moreMyPosts = false
        }
    }

    async function fetchUserPosts(userId, page = 1, perPage = 10) {
        if (page === 1) {
            userPostsPagination.value = { user_id: userId, items: [], page: 1, total: 0, has_next: false }
        }
        // A resposta de um perfil que já foi trocado por outro é descartada
        const isStale = () => userPostsPagination.value.user_id !== userId

        isLoading.value.userPosts = true
        userPostsError.value = null
        try {
            const data = await userService.getUserPosts(userId, page, perPage)
            if (isStale()) return

            userPostsPagination.value = {
                user_id: userId,
                items: page === 1 ? data.items : [...userPostsPagination.value.items, ...data.items],
                page,
                total: data.total,
                has_next: page < data.pages
            }
        } catch (err) {
            console.error('Erro ao listar posts do usuário:', err)
            if (!isStale()) userPostsError.value = 'Falha ao carregar os posts.'
        } finally {
            if (!isStale()) isLoading.value.userPosts = false
        }
    }

    async function fetchPostBySlug(slug) {
        isLoading.value.post = true
        error.value = null
        try {
            currentPost.value = await blogService.getPostBySlug(slug)
            return currentPost.value
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao carregar o post.'
            throw err
        } finally {
            isLoading.value.post = false
        }
    }

    async function fetchMyPost(postId) {
        isLoading.value.post = true
        error.value = null
        try {
            return await blogService.getMyPost(postId)
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao carregar o post.'
            throw err
        } finally {
            isLoading.value.post = false
        }
    }

    async function createPost(payload) {
        isLoading.value.action = true
        error.value = null
        try {
            const newPost = await blogService.createPost(payload)
            return newPost
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao criar o rascunho.'
            throw err
        } finally {
            isLoading.value.action = false
        }
    }

    async function updatePost(postId, payload) {
        isLoading.value.action = true
        error.value = null
        try {
            const updatedPost = await blogService.updatePost(postId, payload)
            // Se o post atualizado for o que está aberto na tela, atualiza localmente
            if (currentPost.value && currentPost.value.id === postId) {
                currentPost.value = updatedPost
            }
            return updatedPost
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao atualizar o post.'
            throw err
        } finally {
            isLoading.value.action = false
        }
    }

    async function deletePost(postId) {
        isLoading.value.action = true
        error.value = null
        try {
            await blogService.deletePost(postId)
            postsPagination.value.items = postsPagination.value.items.filter(p => p.id !== postId)
            myPosts.value = myPosts.value.filter(p => p.id !== postId)
            if (currentPost.value && currentPost.value.id === postId) {
                currentPost.value = null
            }
            return true
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao deletar o post.'
            throw err
        } finally {
            isLoading.value.action = false
        }
    }

    return {
        postsPagination,
        myPosts,
        myPostsPage,
        listError,
        userPostsPagination,
        userPostsError,
        currentPost,
        isLoading,
        error,
        fetchPosts,
        fetchMorePosts,
        fetchPostsMentioning,
        fetchMyPosts,
        fetchMoreMyPosts,
        fetchUserPosts,
        fetchPostBySlug,
        fetchMyPost,
        createPost,
        updatePost,
        deletePost
    }
})