export const TIERS = ['S', 'A', 'B', 'C', 'D', 'E']

/**
 * Uma review por álbum: a mais recente. Quem avalia de novo muda o álbum de lugar, sem repeti-lo
 */
export function latestPerAlbum(reviews) {
    const latest = new Map()
    for (const review of reviews) {
        const known = latest.get(review.spotify_album_id)
        if (!known || new Date(review.created_at) > new Date(known.created_at)) latest.set(review.spotify_album_id, review)
    }
    return [...latest.values()]
}

/**
 * Separa por classe ({ S: [...], A: [...] }), da maior nota para a menor
 */
export function groupByTier(reviews) {
    const sorted = [...reviews].sort((a, b) => b.average_score - a.average_score)
    return Object.fromEntries(TIERS.map(tier => [tier, sorted.filter(review => review.tier === tier)]))
}
