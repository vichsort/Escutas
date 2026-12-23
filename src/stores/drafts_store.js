import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { calculateAverage } from '@/utils/review_scores'
import { applyAlbumDiscs } from '@/utils/discs'

export const useDraftsStore = defineStore('drafts', () => {

    // estado persistente
    const drafts = useLocalStorage('review-drafts', {})

    // getters
    const allDrafts = computed(() => {
        return Object.values(drafts.value).sort((a, b) => {
            return new Date(b.updatedAt) - new Date(a.updatedAt)
        })
    })

    const getDraftAverage = (albumId) => calculateAverage(drafts.value[albumId]?.tracks)

    const initDraft = (albumData, tracksData) => {
        const albumId = albumData.id

        if (!drafts.value[albumId]) {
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
                    userScore: 5.0,
                    isIgnored: t.suggested_ignore || false
                })),
                reviewText: '',
                isLegacyMode: false,
                isPrivate: false,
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

    const deleteDraft = (albumId) => {
        if (drafts.value[albumId]) {
            delete drafts.value[albumId]
        }
    }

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
        deleteDraft,
        touchDraft
    }
})