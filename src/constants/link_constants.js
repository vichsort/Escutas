import { Home, Compass, Search, Library, BookOpen } from 'lucide-vue-next'

export const SIDEBAR_LINKS = [
    { 
        name: 'Início', 
        to: '/', 
        icon: Home, 
        requiresAuth: false 
    },
    {
        name: 'Explorar',
        to: '/explore',
        icon: Compass,
        requiresAuth: false
    },
    {
        name: 'Buscar',
        to: '/search',
        icon: Search,
        requiresAuth: false
    },
    { 
        name: 'Sua Biblioteca', 
        to: '/library', 
        icon: Library, 
        requiresAuth: true 
    },
    { 
        name: 'Blog', 
        to: '/blog', 
        icon: BookOpen, 
        requiresAuth: false 
    }
]

/** Editor do blog com a capa e a menção já preenchidas. mention: { type, id, name } */
export const writeAboutRoute = (mention, coverUrl) => ({
    name: 'blog-write',
    query: {
        mentionType: mention.type,
        mentionId: mention.id,
        mentionName: mention.name,
        ...(coverUrl && { cover: coverUrl })
    }
})

export const MENTION_ROUTES = {
    REVIEW: (mention) => ({ name: 'review-details', params: { id: mention.target_id } }),
    ARTIST: (mention) => ({ name: 'artist', params: { id: mention.target_id } }),
    ALBUM: (mention) => ({ name: 'album', params: { id: mention.target_id } }),
    // Menção antiga pode não ter o álbum da faixa: aí não há para onde ir
    TRACK: (mention) => mention.spotify_album_id ? { name: 'album', params: { id: mention.spotify_album_id } } : null
}