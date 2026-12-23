// Limites do título em PostCreate/PostUpdate, na API
export const TITLE_MIN = 5
const TITLE_MAX = 255

/**
 * Traduz o erro de validação da API (errors: [{ loc, msg, type }]) para os campos do editor do blog.
 * Sem detalhe conhecido, devolve a message da API.
 */
export function postErrorMessage(data) {
    for (const { loc, type } of data?.errors ?? []) {
        const field = loc?.[0]
        if (field === 'title' && type === 'string_too_short') return `O título precisa ter pelo menos ${TITLE_MIN} caracteres.`
        if (field === 'title' && type === 'string_too_long') return `O título pode ter no máximo ${TITLE_MAX} caracteres.`
        if (field === 'cover_image_url' && type === 'string_too_long') return 'O endereço da capa é longo demais (máximo de 500 caracteres).'
        if (field === 'mentions') return 'Uma das menções é inválida. Remova-a e tente de novo.'
    }
    return data?.message
}
