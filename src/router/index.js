import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'
import { useLoadingStore } from '@/stores/loading_store'

const HomeView = () => import('@/views/HomeView.vue')
const ExploreView = () => import('@/views/ExploreView.vue')
const SearchView = () => import('@/views/SearchView.vue')
const Callback = () => import('@/views/auth/Callback.vue')
const LibraryView = () => import('@/views/LibraryView.vue')
const DraftsView = () => import('@/views/DraftsView.vue')
const ReviewDetailsView = () => import('@/views/review/DetailsView.vue')
const CreateReviewView = () => import('@/views/review/CreateView.vue')
const AlbumView = () => import('@/views/albums/AlbumView.vue')
const CreateAlbumView = () => import('@/views/albums/CreateAlbumView.vue')
const ArtistView = () => import('@/views/ArtistsView.vue')
const BlogHomeView = () => import('@/views/blog/Index.vue')
const BlogMyPostsView = () => import('@/views/blog/MyPostsView.vue')
const BlogWriteView = () => import('@/views/blog/WriteView.vue')
const BlogPostView = () => import('@/views/blog/PostView.vue')
const MeIndex = () => import('@/views/me/Index.vue')
const MeCalendar = () => import('@/views/me/CalendarView.vue')
const MeDay = () => import('@/views/me/DayView.vue')
const MePlatinums = () => import('@/views/me/PlatinumsView.vue')
const MeTierlist = () => import('@/views/me/TierlistView.vue')
const SettingsView = () => import('@/views/SettingsView.vue')
const UserProfile = () => import('@/views/users/ProfileView.vue')

// O próprio perfil fica em /me, com os textos e atalhos do dono
const ownProfileTo = (name) => (to) => {
    if (['me', useAuthStore().user?.id].includes(to.params.id)) {
        const { id, ...params } = to.params
        return { name, params, query: to.query }
    }
}

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', name: 'home', component: HomeView },
        { path: '/explore', name: 'explore', component: ExploreView },
        { path: '/search', name: 'search', component: SearchView },
        { path: '/auth/callback', name: 'auth-callback', component: Callback },
        { path: '/library', name: 'library', component: LibraryView, meta: { requiresAuth: true } },
        { path: '/library/drafts', name: 'drafts', component: DraftsView, meta: { requiresAuth: true } },
        { path: '/reviews/:id', name: 'review-details', component: ReviewDetailsView },
        { path: '/albums/new', name: 'create-album', component: CreateAlbumView, meta: { requiresAuth: true } },
        { path: '/albums/:id', name: 'album', component: AlbumView, props: true },
        { path: '/albums/:id/review', name: 'create-review', component: CreateReviewView, meta: { requiresAuth: true, layout: 'review' } },
        { path: '/artists/:id', name: 'artist', component: ArtistView, meta: { requiresAuth: true } },
        {
            // Rota-pai: mantém "Blog" destacado na barra lateral em todas as telas do blog
            path: '/blog',
            children: [
                { path: '', name: 'blog-home', component: BlogHomeView },
                // Rota fixa em /blog/<algo> vem antes de /blog/:slug e entra em RESERVED_SLUGS (blog_service.py, na API)
                { path: '/blog/my-posts', name: 'blog-my-posts', component: BlogMyPostsView, meta: { requiresAuth: true } },
                { path: '/blog/write', name: 'blog-write', component: BlogWriteView, meta: { requiresAuth: true } },
                { path: '/blog/write/:id', name: 'blog-edit', component: BlogWriteView, meta: { requiresAuth: true } },
                { path: '/blog/:slug', name: 'blog-post', component: BlogPostView },
            ]
        },
        { path: '/me', name: 'me', component: MeIndex, meta: { requiresAuth: true } },
        { path: '/me/calendar', name: 'me-calendar', component: MeCalendar, meta: { requiresAuth: true } },
        { path: '/me/calendar/:date', name: 'me-day', component: MeDay, props: true, meta: { requiresAuth: true } },
        { path: '/me/platinums', name: 'me-platinums', component: MePlatinums, meta: { requiresAuth: true } },
        { path: '/me/tierlist', name: 'me-tierlist', component: MeTierlist, meta: { requiresAuth: true } },
        { path: '/settings', name: 'settings', component: SettingsView, meta: { requiresAuth: true } },
        // Endereço antigo: o wrapped agora é gerado no calendário
        { path: '/me/wrapped', redirect: () => ({ name: 'me-calendar', query: {} }) },
        { path: '/users/:id', name: 'user', component: UserProfile, props: true, beforeEnter: ownProfileTo('me'), meta: { requiresAuth: true } },
        { path: '/users/:id/calendar', name: 'user-calendar', component: MeCalendar, props: true, beforeEnter: ownProfileTo('me-calendar'), meta: { requiresAuth: true } },
        { path: '/users/:id/calendar/:date', name: 'user-day', component: MeDay, props: true, beforeEnter: ownProfileTo('me-day'), meta: { requiresAuth: true } },
        { path: '/users/:id/platinums', name: 'user-platinums', component: MePlatinums, props: true, beforeEnter: ownProfileTo('me-platinums'), meta: { requiresAuth: true } },
    ]
})

// Marca o "Redirect Humanizado": o afterEach precisa saber que o overlay foi ligado pelo guard
// (o `from` do afterEach é a rota de origem, não a rota protegida que foi barrada)
let redirectedByAuthGuard = false

// Antes da rota mudar
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()
    const loadingStore = useLoadingStore()

    // Usuário tenta acessar rota protegida sem estar logado
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        // Ligamos a tela cheia com uma mensagem de aviso para quebrar o choque
        loadingStore.start('Você precisa estar logado para acessar esta página.')

        // Redireciona para a home
        redirectedByAuthGuard = true
        next({ name: 'home' })
    } else {
        // Rota de Callback do Spotify: Ligamos o loader aqui. 
        // Ele ficará girando até o Callback.vue terminar de falar com a API e desligá-lo.
        if (to.name === 'auth-callback') {
            loadingStore.start('Sincronizando com o Spotify...')
        }
        next()
    }
})

// Depois que a rota já mudou
router.afterEach((to, from) => {
    const loadingStore = useLoadingStore()

    // Se acabamos de sofrer um "Redirect Humanizado" para a Home, 
    // seguramos o overlay por 1.5s para o usuário ter tempo de ler a mensagem.
    if (redirectedByAuthGuard) {
        redirectedByAuthGuard = false
        setTimeout(() => {
            loadingStore.stop()
        }, 1500)
    }
})

// Falha ao carregar uma rota (ex: chunk lazy): não deixa o overlay preso na tela
router.onError(() => {
    redirectedByAuthGuard = false
    useLoadingStore().stop()
})

export default router