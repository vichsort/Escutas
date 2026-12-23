import { ref, computed, toValue } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useReviewStore } from '@/stores/reviews_store'
import { useDraftsStore } from '@/stores/drafts_store'
import { useSettingsStore } from '@/stores/settings_store'
import { useToast } from '@/composables/useToast'
import { formatDay, parseDay } from '@/utils/formatters'
import { getReviewDay } from '@/utils/review_day'
import { getRatingError } from '@/utils/review_scores'

export function useReviewDraft(albumIdParam) {
    const route = useRoute()
    const router = useRouter()
    const reviewStore = useReviewStore()
    const draftsStore = useDraftsStore()
    const settingsStore = useSettingsStore()
    const { toastError } = useToast()

    // toValue resolve ref, computed E getter function (() => value)
    const currentId = computed(() => toValue(albumIdParam))

    const isSubmitting = ref(false)
    const error = ref(null)

    const activeDraft = computed(() => draftsStore.drafts[currentId.value])

    const tracks = computed({
        get: () => activeDraft.value?.tracks || [],
        set: (val) => { 
            if (activeDraft.value) {
                activeDraft.value.tracks = val
                draftsStore.touchDraft(currentId.value)
            }
        }
    })

    const reviewText = computed({
        get: () => activeDraft.value?.reviewText || '',
        set: (val) => { 
            if (activeDraft.value) {
                activeDraft.value.reviewText = val
                draftsStore.touchDraft(currentId.value)
            }
        }
    })

    const isLegacyMode = computed({
        get: () => activeDraft.value?.isLegacyMode || false,
        set: (val) => draftsStore.setLegacyMode(currentId.value, val)
    })

    const isPrivate = computed({
        get: () => activeDraft.value?.isPrivate || false,
        set: (val) => {
            if (activeDraft.value) {
                activeDraft.value.isPrivate = val
                draftsStore.touchDraft(currentId.value)
            }
        }
    })

    // O dia escolhido no calendário, ou null: a review fica com a data em que for publicada
    const listenedDay = computed(() => {
        const day = activeDraft.value?.listenedDay
        return parseDay(day) ? day : null
    })

    const clearListenedDay = () => {
        if (!activeDraft.value) return
        activeDraft.value.listenedDay = null
        draftsStore.touchDraft(currentId.value)
        // Na URL, ele voltaria ao recarregar a página
        const { date, ...query } = route.query
        if (date) router.replace({ query })
    }

    const currentAverage = computed(() => draftsStore.getDraftAverage(currentId.value))

    const ratingError = computed(() => getRatingError(tracks.value, isLegacyMode.value))
    const hasValidScores = computed(() => !ratingError.value)

    const initializeDraft = async (albumData, rawTracks) => {
        if (!albumData || !rawTracks) return

        let defaults = null
        if (!draftsStore.drafts[albumData.id]) {
            try {
                defaults = await settingsStore.ensureLoaded()
            } catch {
                // Sem isto, quem prefere privada publicaria como pública sem perceber
                toastError('Suas preferências não carregaram. Confira a privacidade antes de publicar.')
            }
        }

        draftsStore.initDraft(albumData, rawTracks, defaults)
        const day = getReviewDay(route.query)
        if (day) draftsStore.drafts[albumData.id].listenedDay = day
        error.value = null
    }

    const setTrackScore = ({ trackId, score }) => {
        const track = activeDraft.value?.tracks.find(t => t.id === trackId)
        if (!track) return
        track.userScore = score
        track.isRated = true
        draftsStore.touchDraft(currentId.value)
    }

    const toggleIgnoreTrack = (trackId) => {
        if (!activeDraft.value) return
        const track = activeDraft.value.tracks.find(t => t.id === trackId)
        if (track) {
            track.isIgnored = !track.isIgnored
            draftsStore.touchDraft(currentId.value)
        }
    }

    const submitReview = async () => {
        if (!activeDraft.value) return false

        if (ratingError.value) {
            error.value = ratingError.value
            return false
        }

        try {
            isSubmitting.value = true
            error.value = null

            const draft = activeDraft.value

            const payload = {
                album: draft.album,
                tracks: draft.tracks.map(t => ({
                    id: t.id,
                    name: t.name,
                    track_number: t.track_number,
                    userScore: Number(t.userScore),
                    is_ignored: t.isIgnored
                })),
                review_text: draft.reviewText,
                is_private: draft.isPrivate,
                rating_mode: draft.isLegacyMode ? 'legacy' : 'numeric',
                ...(listenedDay.value && { listened_date: formatDay(listenedDay.value) })
            }

            await reviewStore.createReview(payload)
            draftsStore.deleteDraft(currentId.value)
            return true 

        } catch (e) {
            // O 429 já aparece no toast do api_service
            if (e.response?.status !== 429) {
                error.value = e.response?.data?.message || "Erro ao salvar review."
            }
            return false
        } finally {
            isSubmitting.value = false
        }
    }

    return {
        tracks,
        reviewText,
        isLegacyMode,
        isSubmitting,
        error,
        isPrivate,
        listenedDay,
        clearListenedDay,
        currentAverage,
        hasValidScores,
        initializeDraft,
        setTrackScore,
        toggleIgnoreTrack,
        submitReview
    }
}