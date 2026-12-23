import { watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { DEFAULT_FILTERS } from '@/composables/useLibrary'
import { SORT_OPTIONS, TIER_OPTIONS } from '@/constants/filter_constants'

const SAVE_DELAY = 300
const DEFAULT_SORT = `${DEFAULT_FILTERS.sort_by}-${DEFAULT_FILTERS.sort_order}`

const knownValue = (options, value) => options.some(option => option.value === value) ? value : null

export function filtersFromQuery(query) {
    const [sort_by, sort_order] = (knownValue(SORT_OPTIONS, query.sort) ?? DEFAULT_SORT).split('-')
    return {
        search: String(query.q ?? ''),
        tier: knownValue(TIER_OPTIONS, query.tier),
        is_private: query.private === '1' ? true : null,
        sort_by,
        sort_order
    }
}

function queryFromFilters({ search, tier, is_private, sort_by, sort_order }) {
    const sort = `${sort_by}-${sort_order}`
    return {
        ...(search.trim() && { q: search.trim() }),
        ...(tier && { tier }),
        ...(is_private && { private: '1' }),
        ...(sort !== DEFAULT_SORT && { sort })
    }
}

// Os filtros ficam na URL, como na busca, para voltar igual da página de uma review
export function useLibraryUrl(filters, updateFilters) {
    const route = useRoute()
    const router = useRouter()

    const urlOf = (value) => JSON.stringify(queryFromFilters(value))
    const isSaved = () => urlOf(filters) === urlOf(filtersFromQuery(route.query))

    let saveTimeout = null
    let lastSaved = null

    watch(filters, () => {
        clearTimeout(saveTimeout)
        if (isSaved()) return
        saveTimeout = setTimeout(() => {
            lastSaved = urlOf(filters)
            router.replace({ query: queryFromFilters(filters) })
        }, SAVE_DELAY)
    })

    // "Sua Biblioteca" no menu, com a tela já aberta, volta para a lista sem filtros
    watch(() => route.query, () => {
        if (route.name !== 'library' || isSaved()) return
        // Gravada por esta tela, e a pessoa já continuou digitando
        if (urlOf(filtersFromQuery(route.query)) === lastSaved) return
        clearTimeout(saveTimeout)
        lastSaved = null
        updateFilters(filtersFromQuery(route.query))
    })

    // Sem isto, a espera terminaria no meio da troca de tela e a cancelaria
    onBeforeRouteLeave(() => clearTimeout(saveTimeout))
}
