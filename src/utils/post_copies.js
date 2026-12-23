/**
 * Cópias, neste navegador, do texto do blog que ainda não chegou à API.
 * Uma chave por conta e por editor aberto: outra conta não vê, e duas abas não apagam uma à outra.
 */
const PREFIX = 'blog-copies'

const keyOf = (userId, copyId) => `${PREFIX}:${userId}:${copyId}`

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key))
    } catch {
        return null
    }
}

/** Cópias de um post ou, com postId nulo, de posts que ainda não foram criados. Da mais recente à mais antiga. */
export function listCopies(userId, postId = null) {
    const prefix = keyOf(userId, '')
    return Object.keys(localStorage)
        .filter(key => key.startsWith(prefix))
        .map(read)
        .filter(copy => copy?.id && copy.postId === postId)
        .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

/** copy: { id, postId, title, coverImageUrl, content }. Devolve false se o navegador não conseguiu guardar. */
export function saveCopy(userId, copy) {
    try {
        localStorage.setItem(keyOf(userId, copy.id), JSON.stringify({ ...copy, savedAt: new Date().toISOString() }))
        return true
    } catch {
        return false
    }
}

export function deleteCopy(userId, copyId) {
    localStorage.removeItem(keyOf(userId, copyId))
}

/** Conta excluída: apaga todas as cópias dela neste navegador. */
export function deleteAllCopies(userId) {
    const prefix = keyOf(userId, '')
    Object.keys(localStorage).filter(key => key.startsWith(prefix)).forEach(key => localStorage.removeItem(key))
}
