import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAlbumStore } from '@/stores/albums_store'
import { reviewDayQuery } from '@/utils/review_day'
import { normalizeUrl } from '@/utils/links'
import { parseTrackDuration, parseTrackList } from '@/utils/track_list'

// Limites de CustomAlbumCreate, na API
export const ALBUM_LIMITS = { name: 255, artist: 200, coverUrl: 500, trackName: 255, tracks: 500 }

export function useCreateAlbum(initialName = '') {
    const route = useRoute()
    const router = useRouter()
    const albumStore = useAlbumStore()

    let nextKey = 0
    const newTrack = (name = '', duration = '') => ({ key: nextKey++, name, duration })
    const isBlank = (track) => !track.name.trim() && !track.duration.trim()

    const startName = initialName.slice(0, ALBUM_LIMITS.name)
    const name = ref(startName)
    const artist = ref('')
    const coverUrl = ref('')
    const tracks = ref([newTrack()])

    const isSubmitting = ref(false)
    const submitError = ref(null)
    // Os erros dos campos só aparecem depois da primeira tentativa
    const wasSubmitted = ref(false)
    const isCreated = ref(false)

    // O nome que veio da busca não conta: a pessoa não escreveu nada aqui
    const hasUnsavedChanges = () => !isCreated.value && (
        name.value !== startName || !!artist.value.trim() || !!coverUrl.value.trim()
        || tracks.value.some(track => !isBlank(track))
    )

    const addTrack = () => {
        const track = newTrack()
        tracks.value.push(track)
        return track
    }

    const removeTrack = (index) => {
        tracks.value.splice(index, 1)
        if (!tracks.value.length) addTrack()
    }

    const moveTrack = (index, step) => {
        const target = index + step
        if (target < 0 || target >= tracks.value.length) return
        const [track] = tracks.value.splice(index, 1)
        tracks.value.splice(target, 0, track)
    }

    // As linhas em branco do formulário dão lugar às coladas. Devolve quantas entraram
    const addTrackList = (text, index = tracks.value.length) => {
        const pasted = parseTrackList(text).map(track => newTrack(track.name, track.duration))
        tracks.value.splice(index, 0, ...pasted)
        tracks.value = tracks.value.filter(track => !isBlank(track))
        if (!tracks.value.length) addTrack()
        return pasted.length
    }

    const trackError = (track) => {
        if (isBlank(track)) return null
        if (!track.name.trim()) return 'Dê um nome à faixa ou remova-a.'
        if (track.name.trim().length > ALBUM_LIMITS.trackName) return `O nome pode ter no máximo ${ALBUM_LIMITS.trackName} caracteres.`
        if (Number.isNaN(parseTrackDuration(track.duration))) return 'Escreva a duração como 3:45.'
        return null
    }

    const errors = computed(() => {
        if (!wasSubmitted.value) return { tracks: {} }
        const filled = tracks.value.filter(track => !isBlank(track))
        const url = coverUrl.value.trim()
        return {
            name: name.value.trim() ? null : 'Escreva o nome do álbum.',
            artist: artist.value.trim() ? null : 'Escreva o nome do artista.',
            coverUrl: url && !/^https?:/i.test(normalizeUrl(url) ?? '') ? 'Endereço inválido. Use algo como https://site.com/capa.jpg.' : null,
            list: !filled.length ? 'Adicione pelo menos uma faixa.'
                : filled.length > ALBUM_LIMITS.tracks ? `O álbum pode ter no máximo ${ALBUM_LIMITS.tracks} faixas.` : null,
            tracks: Object.fromEntries(tracks.value.map(track => [track.key, trackError(track)]).filter(([, error]) => error))
        }
    })

    const hasErrors = computed(() => {
        const { tracks: trackErrors, ...fields } = errors.value
        return Object.values(fields).some(Boolean) || Object.keys(trackErrors).length > 0
    })

    const submit = async () => {
        if (isSubmitting.value) return
        wasSubmitted.value = true
        submitError.value = null
        if (hasErrors.value) return

        isSubmitting.value = true
        try {
            const album = await albumStore.createCustomAlbum({
                name: name.value.trim(),
                artist_name: artist.value.trim(),
                cover_url: normalizeUrl(coverUrl.value),
                tracks: tracks.value.filter(track => !isBlank(track)).map((track, index) => ({
                    name: track.name.trim(),
                    track_number: index + 1,
                    duration_ms: parseTrackDuration(track.duration)
                }))
            })
            isCreated.value = true
            // replace: voltar da avaliação não reabre o formulário, que criaria o álbum de novo
            await router.replace({
                name: 'create-review',
                params: { id: album.spotify_album_id },
                query: reviewDayQuery(route.query)
            })
        } catch (err) {
            // O 429 já aparece no toast do api_service
            if (err.response?.status !== 429) {
                submitError.value = err.response?.data?.message || 'Erro ao criar o álbum. Tente de novo.'
            }
        } finally {
            isSubmitting.value = false
        }
    }

    return {
        name, artist, coverUrl, tracks,
        errors, hasErrors, isSubmitting, submitError, isCreated, hasUnsavedChanges,
        addTrack, removeTrack, moveTrack, addTrackList, submit
    }
}
