const NUMBER_PREFIX = /^(\d{1,3})(?:[.)]\s*|\s*[-–—]\s+|\t+)(?=\S)/
const DURATION_SUFFIX = /[\s\-–—]+\(?((?:\d{1,2}:)?\d{1,3}:\d{2})\)?$/

/** "3:45" ou "1:02:03" em milissegundos. Vazio devolve null; formato errado, NaN. */
export function parseTrackDuration(text) {
    const value = (text ?? '').trim()
    if (!value) return null
    if (!/^(\d{1,2}:)?\d{1,3}:[0-5]\d$/.test(value)) return NaN
    return value.split(':').reduce((total, part) => total * 60 + Number(part), 0) * 1000
}

/**
 * Lista de faixas colada, uma por linha: [{ name, duration }].
 * Tira a duração do fim da linha ("Nome 3:45") e a numeração do começo ("1. Nome"), esta só
 * quando todas as linhas seguem a sequência: "99 Problems" e "7 Rings" são nomes.
 */
export function parseTrackList(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    const numbers = lines.map(line => Number(NUMBER_PREFIX.exec(line)?.[1] ?? NaN))
    const isNumbered = lines.length > 1 && numbers.every((number, index) => number === numbers[0] + index)

    return lines.map(line => {
        const text = isNumbered ? line.replace(NUMBER_PREFIX, '') : line
        const duration = DURATION_SUFFIX.exec(text)
        const isDuration = duration && !Number.isNaN(parseTrackDuration(duration[1]))
        return {
            name: (isDuration ? text.slice(0, duration.index) : text).trim(),
            duration: isDuration ? duration[1] : ''
        }
    })
}
