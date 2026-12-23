import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useAuthStore } from '@/stores/auth_store'
import { calculateAverage } from '@/utils/review_scores'
import { applyAlbumDiscs } from '@/utils/discs'
import { DEFAULT_LEGACY_SCORE, DEFAULT_NUMERIC_SCORE } from '@/constants/review_constants'

const LEGACY_KEY = 'review-drafts'

export const useDraftsStore = defineStore('drafts', () => {

    // estado persistente
    // Um cofre por conta: quem entra depois no mesmo navegador não vê os rascunhos dos outros
    const authStore = useAuthStore()
    const storageKey = () => `${LEGACY_KEY}:${authStore.user?.id ?? 'visitante'}`

    // Rascunhos de quando o cofre era um só: ficam com a primeira conta que abrir o app
    const legacyDrafts = localStorage.getItem(LEGACY_KEY)
    if (legacyDrafts && authStore.user?.id) {
        if (!localStorage.getItem(storageKey())) localStorage.setItem(storageKey(), legacyDrafts)
        localStorage.removeItem(LEGACY_KEY)
    }

    const drafts = useLocalStorage(storageKey, () => ({}))

    // getters
    const allDrafts = computed(() => {
        return Object.values(drafts.value).sort((a, b) => {
            return new Date(b.updatedAt) - new Date(a.updatedAt)
        })
    })

    const getDraftAverage = (albumId) => calculateAverage(drafts.value[albumId]?.tracks)

    // defaults: preferências da conta (settings_store); sem elas, valem os padrões do app
    const initDraft = (albumData, tracksData, defaults = null) => {
        const albumId = albumData.id

        if (!drafts.value[albumId]) {
            const isLegacyMode = defaults?.default_rating_mode === 'legacy'
            const defaultScores = {
                numeric: defaults?.default_numeric_score ?? DEFAULT_NUMERIC_SCORE,
                legacy: defaults?.default_legacy_score ?? DEFAULT_LEGACY_SCORE
            }
            const canonicalMode = defaults?.canonical_tracks_mode ?? 'smart'
            // Num disco todo ao vivo ou de remixes, o smart não desliga nada: não sobraria o que avaliar
            const autoIgnore = canonicalMode === 'on'
                || (canonicalMode === 'smart' && tracksData.some(t => !t.suggested_ignore))

            drafts.value[albumId] = {
                album: {
                    id: albumData.id,
                    name: albumData.name,
                    artist: albumData.artist,
                    cover_url: albumData.cover_url,
                    // O rascunho já guarda o álbum como o POST /reviews espera: lá o campo é artist_id
                    artist_id: albumData.spotify_artist_id || null
                },
                tracks: tracksData.map(t => ({
                    id: t.id,
                    name: t.name,
                    disc_number: t.disc_number ?? null,
                    track_number: t.track_number,
                    duration_ms: t.duration_ms || 0,
                    userScore: isLegacyMode ? defaultScores.legacy : defaultScores.numeric,
                    isRated: false, // vira true quando a pessoa dá a nota
                    isIgnored: autoIgnore && !!t.suggested_ignore
                })),
                reviewText: '',
                listenedDay: null, // aaaa-mm-dd escolhido no calendário; sem valor, é o dia em que publicar
                isLegacyMode,
                defaultScores,
                isPrivate: defaults?.default_review_private ?? false,
                updatedAt: new Date().toISOString()
            }
            return
        }

        // Rascunho de antes de existir o número do disco
        const draft = drafts.value[albumId]
        if (draft.tracks.some(t => t.disc_number === undefined)) {
            draft.tracks = applyAlbumDiscs(draft.tracks, tracksData)
        }
    }

    // Só as faixas sem nota dada mudam para o padrão do outro modo. Rascunho antigo não sabe quais são
    const setLegacyMode = (albumId, isLegacy) => {
        const draft = drafts.value[albumId]
        if (!draft || draft.isLegacyMode === isLegacy) return
        draft.isLegacyMode = isLegacy
        for (const track of draft.tracks) {
            if (track.isRated === false && draft.defaultScores) {
                track.userScore = isLegacy ? draft.defaultScores.legacy : draft.defaultScores.numeric
            }
        }
        touchDraft(albumId)
    }

    const deleteDraft = (albumId) => {
        if (drafts.value[albumId]) {
            delete drafts.value[albumId]
        }
    }

    // Conta excluída: apaga a chave dela, e não só o conteúdo
    const clearAccountDrafts = () => localStorage.removeItem(storageKey())

    const touchDraft = (albumId) => {
        if (drafts.value[albumId]) {
            drafts.value[albumId].updatedAt = new Date().toISOString()
        }
    }

    return {
        drafts,
        allDrafts,
        getDraftAverage,
        initDraft,
        setLegacyMode,
        deleteDraft,
        clearAccountDrafts,
        touchDraft
    }
})