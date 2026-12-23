import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import { useBlogStore } from '@/stores/blog_store'
import { MENTION_ROUTES } from '@/constants/link_constants'
import { postErrorMessage } from '@/utils/post_errors'

const AUTOSAVE_DELAY = 1500

export function useBlogEditor(postId = null) {
    const router = useRouter()
    const blogStore = useBlogStore()

    const title = ref('')
    const coverImageUrl = ref('')
    const editorInstance = ref(null)
    const isSaving = ref(false)
    const isPublishing = ref(false)
    const error = ref(null)
    const savedPostId = ref(postId)
    // Post existente: nada é gravado antes de o conteúdo original estar no editor
    const isLoaded = ref(!postId)
    // Edição de post publicado só vai ao ar pelo botão, nunca pelo autosave
    const isPublished = ref(false)
    let autosaveTimer = null
    let saveQueue = Promise.resolve()
    // Alteração do usuário que ainda não foi gravada
    let isDirty = false
    let isLeaving = false

    // Mapeamento target_type para rota
    const resolveMentionRoute = (targetType, attrs) => {
        const resolver = MENTION_ROUTES[targetType]
        return resolver ? resolver(attrs) : null
    }

    // Extrai mentions[] do JSON
    const extractMentions = (json) => {
        const mentions = []
        const walk = (node) => {
            if (node.type === 'mention' && node.attrs) {
                mentions.push({
                    target_type: node.attrs.targetType,
                    target_id: node.attrs.targetId,
                    target_name: node.attrs.label,
                    ...(node.attrs.spotifyAlbumId && { spotify_album_id: node.attrs.spotifyAlbumId })
                })
            }
            if (node.content) node.content.forEach(walk)
        }
        if (json?.content) json.content.forEach(walk)
        return mentions
    }

    const buildPayload = () => {
        if (!isLoaded.value || !editorInstance.value || editorInstance.value.isDestroyed) return null
        const json = editorInstance.value.getJSON()
        const html = editorInstance.value.getHTML()
        return {
            title: title.value,
            content: html,
            cover_image_url: coverImageUrl.value || null,
            mentions: extractMentions(json)
        }
    }

    const persist = async (publish, isAutosave) => {
        // Conferido aqui, na vez da fila: o post pode ter sido publicado depois do agendamento
        if (isAutosave && isPublished.value) return

        const payload = buildPayload()
        if (!payload) return

        if (publish) payload.status = 'PUBLISHED'

        const wasDirty = isDirty
        isDirty = false

        try {
            publish ? isPublishing.value = true : isSaving.value = true
            error.value = null

            let post
            if (savedPostId.value) {
                post = await blogStore.updatePost(savedPostId.value, payload)
            } else {
                post = await blogStore.createPost(payload)
                savedPostId.value = post.id
                // Recarregar passa a reabrir o rascunho. Saindo da tela, não: cancelaria a navegação do usuário
                if (!isLeaving) router.replace({ name: 'blog-edit', params: { id: post.id } })
                // A API cria sempre como rascunho: publicar exige o PUT
                if (publish) post = await blogStore.updatePost(post.id, payload)
            }

            isPublished.value = post.status === 'PUBLISHED'

            if (publish) {
                router.push({ name: 'blog-post', params: { slug: post.slug } })
            }

            return post
        } catch (e) {
            isDirty = isDirty || wasDirty
            error.value = postErrorMessage(e.response?.data) || 'Erro ao salvar.'
        } finally {
            isSaving.value = false
            isPublishing.value = false
        }
    }

    // Um salvamento por vez, para o autosave não criar o mesmo post duas vezes
    const save = (publish = false, isAutosave = false) => {
        saveQueue = saveQueue.then(() => persist(publish, isAutosave))
        return saveQueue
    }

    // Post já criado vai mesmo sem título, para o erro da API aparecer
    const canAutosave = () => isLoaded.value && !isPublished.value && !!(title.value || savedPostId.value)

    const markDirty = () => { isDirty = true }

    const scheduleAutosave = () => {
        markDirty()
        clearTimeout(autosaveTimer)
        autosaveTimer = setTimeout(() => {
            if (canAutosave()) save(false, true)
        }, AUTOSAVE_DELAY)
    }

    // Post novo que voltou a ficar vazio não tem o que perder
    const isBlankDraft = () => !savedPostId.value && !title.value && !coverImageUrl.value
        && (editorInstance.value?.isEmpty ?? true)

    const hasUnsavedChanges = () => isDirty && !isBlankDraft()

    // Fechar ou recarregar a aba não espera o salvamento: o navegador pergunta antes
    useEventListener(window, 'beforeunload', (event) => {
        if (hasUnsavedChanges() || isSaving.value || isPublishing.value) event.preventDefault()
    })

    // Segura a saída da tela até gravar o que falta, enquanto o editor ainda existe.
    // Devolve false se sobrou texto que o autosave não pode gravar (sem título, publicado ou erro da API)
    const saveBeforeLeave = async () => {
        isLeaving = true
        await saveQueue
        // Repete porque dá para digitar durante o salvamento
        while (isDirty && canAutosave()) {
            if (!await save(false, true)) break
        }
        if (hasUnsavedChanges()) return false
        clearTimeout(autosaveTimer)
        return true
    }

    // O usuário desistiu de sair: o editor volta ao normal
    const cancelLeave = () => { isLeaving = false }

    const initWithPost = (post) => {
        title.value = post.title
        coverImageUrl.value = post.cover_image_url || ''
        savedPostId.value = post.id
        isPublished.value = post.status === 'PUBLISHED'
        // Sem disparar autosave e fora do histórico, senão o desfazer esvaziaria o post
        editorInstance.value.chain()
            .setMeta('addToHistory', false)
            .setContent(post.content, { emitUpdate: false })
            .run()
        isLoaded.value = true
    }

    const loadPost = async () => {
        try {
            initWithPost(await blogStore.fetchMyPost(postId))
        } catch (e) {
            error.value = e.response?.data?.message || 'Erro ao carregar o post.'
        }
    }

    const initWithMention = (targetType, targetId, targetName) => {
        // Pré-popula menção vinda do ReviewGuide
        if (!editorInstance.value) return
        editorInstance.value.commands.insertContent({
            type: 'mention',
            attrs: { id: targetId, targetType, targetId, label: targetName }
        })
        // Quem inseriu foi a tela, não o usuário
        isDirty = false
    }

    return {
        title,
        coverImageUrl,
        editorInstance,
        isSaving,
        isPublishing,
        error,
        savedPostId,
        isLoaded,
        isPublished,
        save,
        markDirty,
        scheduleAutosave,
        saveBeforeLeave,
        cancelLeave,
        loadPost,
        initWithMention,
        resolveMentionRoute,
        extractMentions
    }
}