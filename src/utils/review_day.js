import { parseDay } from '@/utils/formatters'

/*
 * O dia escolhido no calendário vai na URL (?date=aaaa-mm-dd) da busca até a review.
 * Daí em diante ele fica no rascunho.
 */

/** O dia que está na URL, se for válido; senão, null */
export const getReviewDay = (query) => parseDay(query.date) ? query.date : null

/** O trecho da query que leva o dia adiante; vazio se não houver */
export const reviewDayQuery = (query) => {
    const date = getReviewDay(query)
    return date ? { date } : {}
}

/** O calendário no mês de um dia */
export const calendarRoute = (day) => ({ name: 'me-calendar', query: { month: day.slice(0, 7) } })
