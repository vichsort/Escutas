// Os mesmos esquemas que a API mantém ao limpar o post (ALLOWED_PROTOCOLS, em html_util.py)
const SAFE_SCHEME = /^(https?|mailto):/i
const EMAIL = /^[^\s@/:?#]+@[^\s@/:?#]+\.[^\s@/:?#]+$/

// "google.com:8080" não é esquema: depois dos dois-pontos vem a porta
const getScheme = (text) => /^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.exec(text)?.[0] ?? null

// Caracteres que o navegador ignora dentro do esquema ("java\nscript:")
const removeInvisible = (text) => text.replace(/[\u0000-\u0020\u00a0\u200b-\u200d\u2028\u2029\ufeff]/g, '')

export const hasUnsafeScheme = (href) => {
    const text = removeInvisible(href ?? '')
    return !!getScheme(text) && !SAFE_SCHEME.test(text)
}

/**
 * Endereço digitado pela pessoa, pronto para o href: completa "google.com" com https:// e
 * "eu@site.com" com mailto:. Devolve null se não for um endereço da web ou de e-mail.
 */
export function normalizeUrl(input) {
    const text = (input ?? '').trim()
    if (!text || /\s/.test(text) || hasUnsafeScheme(text)) return null
    if (EMAIL.test(text)) return `mailto:${text}`

    const isMail = /^mailto:/i.test(text)
    if (isMail) return EMAIL.test(text.slice(7).split('?')[0]) ? text : null

    const url = getScheme(text) ? text : `https://${text.replace(/^\/\//, '')}`
    try {
        const { hostname } = new URL(url)
        // Sem ponto é palavra solta ("oi"), e não um site
        return /[^.]\.[^.]/.test(hostname) ? url : null
    } catch {
        return null
    }
}
