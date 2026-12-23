import { LEGACY_OPTIONS } from '@/constants/review_constants'

export const MAX_SCORE = 10

// Mesmas faixas de TIER_THRESHOLDS, em app/constants.py da API, que é quem grava a classe
const TIER_THRESHOLDS = [['S', 9.5], ['A', 8], ['B', 6], ['C', 4], ['D', 2], ['E', 0]]

export const getTier = (average) => TIER_THRESHOLDS.find(([, min]) => Number(average) >= min)?.[0] ?? 'E'

const getLegacyLabel = (score) => LEGACY_OPTIONS.find(opt => opt.value === score)?.label

/**
 * Texto da nota para leitura: o símbolo do legado, se a review foi feita nele, ou o número
 */
export const formatScore = (score, isLegacy = false) => (isLegacy && getLegacyLabel(score)) || (score ?? '—')

/**
 * Mensagem de erro da nota, ou null se ela for válida
 */
export function getScoreError(score) {
    if (score === '' || score === null || score === undefined) return 'Dê uma nota'
    if (score > MAX_SCORE) return `O limite é ${MAX_SCORE}`
    if (score < 0) return 'O mínimo é 0'
    return null
}

const getRatedTracks = (tracks) => tracks.filter(t => !t.isIgnored)

/**
 * Motivo para não salvar as notas, ou null se estiver tudo certo
 */
export function getRatingError(tracks, isLegacy) {
    const rated = getRatedTracks(tracks)
    if (!rated.length) return 'Avalie pelo menos uma faixa.'
    if (rated.some(t => getScoreError(t.userScore))) return 'Corrija as notas em vermelho antes de salvar.'
    // Nota sem símbolo no legado aparece em branco: não pode ser gravada sem a pessoa ver
    if (isLegacy && rated.some(t => !getLegacyLabel(t.userScore))) return 'Escolha uma nota para as faixas em branco.'
    return null
}

export function calculateAverage(tracks = []) {
    const rated = getRatedTracks(tracks)
    if (!rated.length) return '0.0'
    return (rated.reduce((acc, t) => acc + (Number(t.userScore) || 0), 0) / rated.length).toFixed(1)
}
