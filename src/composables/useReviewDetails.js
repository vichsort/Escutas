import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'
import { useAlbumStore } from '@/stores/albums_store'
import { useReviewStore } from '@/stores/reviews_store'
import { writeAboutRoute } from '@/constants/link_constants'
import { downloadAsImage } from '@/utils/export_image'
import { calculateAverage, getRatingError } from '@/utils/review_scores'
import { useToast } from '@/composables/useToast'


export function useReviewDetails(exportCardRef) {
    const { toastError, toastSuccess } = useToast()
    const router = useRouter()
    const authStore = useAuthStore()
    const reviewStore = useReviewStore()
    const albumStore = useAlbumStore()

    const isDeleting = ref(false)
    const isExporting = ref(false)
    const isSaving = ref(false)
    const isDeleteModalOpen = ref(false)
    const isDiscardModalOpen = ref(false)

    // Cópia editável da review: só vai para a API no salvar
    const isEditing = ref(false)
    const editText = ref('')
    const editTracks = ref([])
    const editIsLegacy = ref(false)
    const editError = ref(null)

    const review = computed(() => reviewStore.currentReview)
    const isLoading = computed(() => reviewStore.isLoading)

    // Álbum guardado antes de a API saber de cada artista: abrir os detalhes dele completa a lista
    const artists = computed(() => {
        if (review.value?.artists?.length) return review.value.artists
        const details = albumStore.pageDetails
        return (details && details.id === review.value?.spotify_album_id && details.artists) || []
    })
    watch(() => review.value?.id, () => {
        if (!authStore.isAuthenticated || !review.value?.spotify_artist_id || artists.value.length) return
        albumStore.fetchPageDetails(review.value.spotify_album_id)
    }, { immediate: true })

    const isOwner = computed(() =>
        authStore.user && review.value && authStore.user.id === review.value.user_id
    )

    const isLegacyMode = computed(() => review.value?.rating_mode === 'legacy')
    const editAverage = computed(() => calculateAverage(editTracks.value))
    const hasValidScores = computed(() => !getRatingError(editTracks.value, editIsLegacy.value))

    const normalizedTracks = computed(() =>
        (review.value?.tracks ?? []).map(t => ({
            id: t.id,
            name: t.track_name,
            disc_number: t.disc_number,
            track_number: t.track_number,
            userScore: t.score,
            isIgnored: t.is_ignored
        }))
    )

    const fetchReviewData = async (id) => {
        if (!id) return
        isEditing.value = false
        isDiscardModalOpen.value = false
        try {
            await reviewStore.fetchReview(id)
        } catch {
            router.push('/')
        }
    }

    const handleEdit = () => {
        editText.value = review.value.review_text || ''
        editTracks.value = normalizedTracks.value.map(t => ({ ...t }))
        editIsLegacy.value = isLegacyMode.value
        editError.value = null
        isEditing.value = true
    }

    const hasEditChanges = () => isEditing.value && !!review.value && (
        editText.value !== (review.value.review_text || '')
        || editIsLegacy.value !== isLegacyMode.value
        || JSON.stringify(editTracks.value) !== JSON.stringify(normalizedTracks.value)
    )

    const discardEdit = () => {
        isDiscardModalOpen.value = false
        isEditing.value = false
    }

    // Só pergunta quando há o que perder
    const handleCancelEdit = () => {
        if (hasEditChanges()) isDiscardModalOpen.value = true
        else discardEdit()
    }

    const toggleIgnoreTrack = (trackId) => {
        const track = editTracks.value.find(t => t.id === trackId)
        if (track) track.isIgnored = !track.isIgnored
    }

    const handleDelete = async () => {
        try {
            isDeleting.value = true
            await reviewStore.deleteReview(review.value.id)
            router.push('/library')
        } catch (e) {
            toastError(e.response?.data?.message || 'Erro ao deletar review.')
        } finally {
            isDeleting.value = false
            isDeleteModalOpen.value = false
        }
    }

    const handleSaveEdit = async () => {
        editError.value = getRatingError(editTracks.value, editIsLegacy.value)
        if (editError.value) return

        try {
            isSaving.value = true
            await reviewStore.updateReview(review.value.id, {
                review_text: editText.value,
                rating_mode: editIsLegacy.value ? 'legacy' : 'numeric',
                tracks: editTracks.value.map(t => ({
                    id: t.id,
                    userScore: t.isIgnored ? null : t.userScore,
                    is_ignored: t.isIgnored
                }))
            })
            isEditing.value = false
            toastSuccess('Review atualizada.')
        } catch (e) {
            editError.value = e.response?.data?.message || 'Erro ao salvar review.'
        } finally {
            isSaving.value = false
        }
    }

    const handleTogglePrivacy = async () => {
        try {
            await reviewStore.updateReview(review.value.id, { is_private: !review.value.is_private })
        } catch (e) {
            toastError(e.response?.data?.message || 'Erro ao salvar.')
        }
    }

    const handleExport = async () => {
        const el = exportCardRef.value?.$el
        if (!el) return
        try {
            isExporting.value = true
            await downloadAsImage(el, `review-${review.value.album_name.substring(0, 30)}.png`)
        } catch (err) {
            console.error('Erro ao exportar:', err)
            toastError('Não foi possível gerar a imagem.')
        } finally {
            isExporting.value = false
        }
    }

    const handleBlogPost = () => {
        const { id, is_private: isPrivate, spotify_album_id: albumId, album_name: name, cover_url: coverUrl } = review.value
        // Review privada não abre para quem lê o post: a menção vai para o álbum
        router.push(writeAboutRoute(isPrivate ? { type: 'ALBUM', id: albumId, name } : { type: 'REVIEW', id, name }, coverUrl))
    }

    return {
        review,
        artists,
        isLoading,
        isOwner,
        normalizedTracks,
        isDeleting,
        isExporting,
        isSaving,
        isDeleteModalOpen,
        isDiscardModalOpen,
        isLegacyMode,
        isEditing,
        editText,
        editTracks,
        editIsLegacy,
        editError,
        editAverage,
        hasValidScores,
        fetchReviewData,
        handleEdit,
        handleDelete,
        handleSaveEdit,
        handleCancelEdit,
        discardEdit,
        hasEditChanges,
        toggleIgnoreTrack,
        handleTogglePrivacy,
        handleExport,
        handleBlogPost,
    }
}