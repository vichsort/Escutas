<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'

/*
 * Artistas de um álbum, cada um com o link para a própria página:
 *   <ArtistLinks :album="album" link-class="font-bold hover:underline" />
 *
 * A página do artista exige login: para o visitante, os nomes são só texto.
 * Pode ficar dentro de um card clicável: o clique num nome não chega ao card.
 */
const props = defineProps({
    // { artists: [{ id, name }], artist, spotify_artist_id }, como a API devolve. Sem a lista
    // (álbum ainda não atualizado, customizado), valem os outros dois; sem id, é só texto
    album: { type: Object, required: true },
    // Classes de cada nome, com ou sem link
    linkClass: { type: String, default: '' }
})

const authStore = useAuthStore()

const artists = computed(() => props.album.artists?.length
    ? props.album.artists
    : [{ id: props.album.spotify_artist_id, name: props.album.artist }]
)
</script>

<template>
    <span>
        <template v-for="(artist, index) in artists" :key="artist.id ?? index">
            <template v-if="index">, </template>
            <RouterLink v-if="artist.id && authStore.isAuthenticated" :to="{ name: 'artist', params: { id: artist.id } }"
                class="hover:underline" :class="linkClass" @click.stop @keydown.enter.stop>{{ artist.name }}</RouterLink>
            <span v-else :class="linkClass">{{ artist.name }}</span>
        </template>
    </span>
</template>
