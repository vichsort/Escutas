// O dia é sempre o de Brasília, como na API, e não o do fuso do aparelho
const TIME_ZONE = 'America/Sao_Paulo'

/**
 * Soma a duração de um array de faixas e retorna no formato do Spotify (ex: "37min 54s" ou "1 h 15 min")
 */
export function formatAlbumDuration(tracks = []) {
    if (!tracks || tracks.length === 0) return '0 s'

    return formatDuration(tracks.reduce((acc, track) => acc + (Number(track.duration_ms) || 0), 0))
}

/**
 * Formata uma duração em milissegundos (ex: "37min 54s" ou "1h 15min")
 */
export function formatDuration(totalMs) {
    const totalSeconds = Math.floor(totalMs / 1000)
    
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    if (hours > 0) {
        return `${hours}h ${minutes}min`
    }
    
    return `${minutes}min ${seconds}s`
}

/**
 * Pega uma data no formato "YYYY-MM-DD" e retorna apenas o ano
 */
export function getReleaseYear(dateString) {
    if (!dateString) return ''
    return dateString.split('-')[0]
}

/**
 * Retorna o tempo decorrido de forma curta e agnóstica (ex: 15m, 2h, 1d)
 */
export function timeAgo(dateString) {
    if (!dateString) return ''
    
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now - date
    
    // Converter para minutos
    const diffMins = Math.floor(diffMs / (1000 * 60))

    if (diffMins < 60) {
        return diffMins <= 0 ? 'agora' : `${diffMins}m`
    }

    // Converter para horas
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) {
        return `${diffHours}h`
    }

    // Converter para dias
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays}d`
}

/**
 * Formata uma data para exibição em português (ex: "12 de jan. de 2025")
 */
export function formatDate(dateString) {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: TIME_ZONE
    })
}

/**
 * Formata uma data como dd/mm/aaaa
 */
export function formatShortDate(dateString) {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: TIME_ZONE })
}

/**
 * Formata data e hora como dd/mm/aaaa, hh:mm
 */
export function formatDateTime(dateString) {
    if (!dateString) return ''
    return new Date(dateString).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: TIME_ZONE })
}

/**
 * Mês (1-12) e ano de uma data em Brasília; sem argumento, os atuais
 */
export function getMonthYear(date = new Date()) {
    const [month, year] = new Date(date)
        .toLocaleDateString('en-US', { month: 'numeric', year: 'numeric', timeZone: TIME_ZONE })
        .split('/')
        .map(Number)
    return { month, year }
}

/**
 * Data que aparece em um post: a de publicação ou, fora do ar, a de criação.
 * Pelo status: um post que saiu do ar continua com o published_at de quando foi publicado
 */
export function getPostDate(post) {
    return (post.status === 'PUBLISHED' && post.published_at) || post.created_at
}


// - - - Dia escolhido, em texto 'aaaa-mm-dd' (o formato das URLs e do rascunho) - - -

/** Hoje, em Brasília */
export function getToday() {
    return new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE })
}

/** Junta ano, mês (1-12) e dia em 'aaaa-mm-dd' */
export function toDay(year, month, day) {
    return [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
}

/** { year, month, day } de um dia que existe, a partir de 1900 e até hoje; senão, null */
export function parseDay(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text ?? '')
    if (!match || text > getToday()) return null
    const [year, month, day] = match.slice(1).map(Number)
    const exists = month >= 1 && month <= 12 && day >= 1 && day <= new Date(year, month, 0).getDate()
    return exists && year >= 1900 ? { year, month, day } : null
}

/** 'aaaa-mm-dd' como dd/mm/aaaa, que é também como a API recebe a data da review */
export function formatDay(day) {
    return day.split('-').reverse().join('/')
}
