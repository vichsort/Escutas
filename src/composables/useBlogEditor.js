import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import { useBlogStore } from '@/stores/blog_store'
import { MENTION_ROUTES } from '@/constants/link_constants'
import { useAuthStore } from '@/stores/auth_store'
import { deleteCopy, listCopies, saveCopy } from '@/utils/post_copies'
import { postErrorMessage, TITLE_MIN } from '@/utils/post_errors'

const AUTOSAVE_DELAY = 1500

export function useBlogEditor(postId = null) {
    const router = useRouter()
    const blogStore = useBlogStore()
    // Guardado na abertura: se a sessão cair, a cópia continua sendo de quem escreveu
    const userId = useAuthStore().user?.id

    const title = ref('')
    const coverImageUrl = ref('')
    const editorInstance = ref(null)
    const isSaving = ref(false)
    const isPublishing = ref(false)
    const error = ref(null)
    const loadError = ref(null)
    const savedPostId = ref(postId)
    // Post existente: nada é gravado antes de o conteúdo original estar no editor
    const isLoaded = ref(!postId)
    // Edição de post publicado só vai ao ar pelo botão, nunca pelo autosave
    const isPublished = ref(false)
    let autosaveTimer = null
    let saveQueue = Promise.resolve()
    // Alteração do usuário que ainda não foi gravada na API
    const isDirty = ref(false)
    const wasSaved = ref(false)
    let lastStatus = null
    // Mudança feita pela própria tela, que não conta como edição
    let isSystemChange = false

    // Cópia local deste editor: existe enquanto houver algo que a API não tem
    let copyId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const hasLocalCopy = ref(false)
    // Textos de outra vez que não chegaram à API. A pessoa decide sobre eles antes de escrever
    const pendingCopies = ref(postId ? [] : listCopies(userId))
    const pendingCopy = computed(() => pendingCopies.value[0] ?? null)
    const isReady = computed(() => isLoaded.value && !pendingCopy.value)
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

    const persist = async (status, isAutosave) => {
        // Conferido aqui, na vez da fila: o post pode ter sido publicado depois do agendamento
        if (isAutosave && isPublished.value) return

        const payload = buildPayload()
        if (!payload) return

        const publish = status === 'PUBLISHED'
        if (status) payload.status = status

        const wasDirty = isDirty.value
        isDirty.value = false
        lastStatus = status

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
            wasSaved.value = true
            updateLocalCopy()

            if (publish) {
                router.push({ name: 'blog-post', params: { slug: post.slug } })
            }

            return post
        } catch (e) {
            isDirty.value = isDirty.value || wasDirty
            error.value = postErrorMessage(e.response?.data) || 'Erro ao salvar.'
        } finally {
            isSaving.value = false
            isPublishing.value = false
        }
    }

    // Um salvamento por vez, para o autosave não criar o mesmo post duas vezes
    // status: 'PUBLISHED', 'DRAFT' ou, para manter o atual, null
    const save = (status = null, isAutosave = false) => {
        saveQueue = saveQueue.then(() => persist(status, isAutosave))
        return saveQueue
    }

    const retrySave = () => save(lastStatus)

    const needsTitle = computed(() => !savedPostId.value && title.value.trim().length < TITLE_MIN)

    // Post já criado vai mesmo sem título, para o erro da API aparecer
    const canAutosave = () => isReady.value && !isPublished.value && !needsTitle.value

    // Guarda o que a API ainda não tem, ou apaga a cópia quando não falta mais nada
    const updateLocalCopy = () => {
        const content = editorInstance.value
        if (isDirty.value && !isBlankDraft()) {
            // Com o editor já fechado, a última cópia é a que vale
            if (!content || content.isDestroyed) return
            hasLocalCopy.value = saveCopy(userId, {
                id: copyId,
                postId: savedPostId.value,
                title: title.value,
                coverImageUrl: coverImageUrl.value,
                content: content.getHTML()
            })
        } else {
            deleteCopy(userId, copyId)
            hasLocalCopy.value = false
        }
    }

    // Toda edição da pessoa passa por aqui: título, capa e texto
    const handleChange = () => {
        if (isSystemChange || !isReady.value) return
        isDirty.value = true
        updateLocalCopy()
        clearTimeout(autosaveTimer)
        autosaveTimer = setTimeout(() => {
            if (canAutosave()) save(null, true)
        }, AUTOSAVE_DELAY)
    }

    // Post novo que voltou a ficar vazio não tem o que perder
    const isBlankDraft = () => !savedPostId.value && !title.value && !coverImageUrl.value
        && (editorInstance.value?.isEmpty ?? true)

    const hasUnsavedChanges = () => isDirty.value && !isBlankDraft()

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
        while (isDirty.value && canAutosave()) {
            if (!await save(null, true)) break
        }
        if (hasUnsavedChanges()) return false
        clearTimeout(autosaveTimer)
        return true
    }

    // Apaga o rascunho e as cópias dele neste navegador. Sem alteração pendente, sair da tela não grava de novo
    const deleteDraft = () => {
        clearTimeout(autosaveTimer)
        const remove = saveQueue.then(async () => {
            const id = savedPostId.value
            try {
                await blogStore.deletePost(id)
            } catch (e) {
                // O salvamento automático que estava agendado volta a valer
                if (isDirty.value) handleChange()
                throw e
            }
            isDirty.value = false
            deleteCopy(userId, copyId)
            listCopies(userId, id).forEach(copy => deleteCopy(userId, copy.id))
        })
        // A falha é de quem chamou: a fila segue para os próximos salvamentos
        saveQueue = remove.catch(() => {})
        return remove
    }

    // O usuário desistiu de sair: o editor volta ao normal
    const cancelLeave = () => { isLeaving = false }

    // Sem contar como edição e fora do histórico, senão o desfazer esvaziaria o post
    const setEditorContent = (html) => {
        editorInstance.value.chain()
            .setMeta('addToHistory', false)
            .setContent(html, { emitUpdate: false })
            .run()
    }

    const initWithPost = (post) => {
        title.value = post.title
        coverImageUrl.value = post.cover_image_url || ''
        savedPostId.value = post.id
        isPublished.value = post.status === 'PUBLISHED'
        setEditorContent(post.content)

        const isSame = (copy) => copy.title === title.value && copy.coverImageUrl === coverImageUrl.value
            && copy.content === editorInstance.value.getHTML()
        const copies = listCopies(userId, post.id)
        copies.filter(isSame).forEach(copy => deleteCopy(userId, copy.id))
        pendingCopies.value = copies.filter(copy => !isSame(copy))
        isLoaded.value = true
    }

    const loadPost = async () => {
        loadError.value = null
        try {
            initWithPost(await blogStore.fetchMyPost(postId))
        } catch (e) {
            loadError.value = e.response?.data?.message || 'Erro ao carregar o post.'
        }
    }

    const restoreCopy = () => {
        const copy = pendingCopy.value
        title.value = copy.title
        coverImageUrl.value = copy.coverImageUrl
        setEditorContent(copy.content)
        // Continua na mesma cópia. Outras que existam são oferecidas na próxima vez
        copyId = copy.id
        pendingCopies.value = []
        handleChange()
    }

    const discardCopy = () => {
        deleteCopy(userId, pendingCopy.value.id)
        pendingCopies.value = pendingCopies.value.slice(1)
    }

    // Pré-popula a menção e a capa vindas de "Escrever sobre este disco"
    const initWithMention = (targetType, targetId, targetName, coverUrl = null) => {
        const editor = editorInstance.value
        if (!editor) return

        // O texto restaurado pode já ter uma capa e a menção
        if (coverUrl && !coverImageUrl.value) coverImageUrl.value = coverUrl
        const hasMention = extractMentions(editor.getJSON())
            .some(m => m.target_type === targetType && m.target_id === targetId)
        if (!hasMention) {
            // Quem inseriu foi a tela, não o usuário
            isSystemChange = true
            editor.chain().setTextSelection(editor.state.doc.content.size).insertContent({
                type: 'mention',
                attrs: { id: targetId, targetType, targetId, label: targetName }
            }).run()
            isSystemChange = false
        }
        // Com um texto restaurado, a cópia precisa levar os dois
        if (isDirty.value) handleChange()
    }

    // O que a tela mostra sobre o salvamento
    const saveStatus = computed(() => {
        if (isSaving.value || isPublishing.value) return 'saving'
        if (error.value) return 'failed'
        if (isDirty.value && !hasLocalCopy.value) return isBlankDraft() ? null : 'unsaved'
        if (isDirty.value && isPublished.value) return 'local-published'
        if (isDirty.value && needsTitle.value) return 'local-untitled'
        if (isDirty.value) return 'pending'
        return wasSaved.value ? 'saved' : null
    })

    return {
        title,
        coverImageUrl,
        editorInstance,
        isSaving,
        isPublishing,
        error,
        loadError,
        saveStatus,
        savedPostId,
        isLoaded,
        isReady,
        pendingCopy,
        hasLocalCopy,
        isPublished,
        save,
        retrySave,
        deleteDraft,
        handleChange,
        restoreCopy,
        discardCopy,
        saveBeforeLeave,
        cancelLeave,
        loadPost,
        initWithMention,
        resolveMentionRoute,
        extractMentions
    }
}