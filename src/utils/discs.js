/**
 * Separa as faixas, já em ordem, por disco: [{ label, tracks }].
 * Com um disco só, label é null e não há o que mostrar.
 */
export function groupByDisc(tracks = []) {
    const groups = new Map()
    for (const track of tracks) {
        const disc = track.disc_number ?? null
        if (!groups.has(disc)) groups.set(disc, [])
        groups.get(disc).push(track)
    }

    const hasManyDiscs = [...groups.keys()].filter(disc => disc !== null).length > 1
    if (!hasManyDiscs) return [{ label: null, tracks }]

    return [...groups].map(([disc, discTracks]) => ({
        label: disc === null ? 'Outras faixas' : `Disco ${disc}`,
        tracks: discTracks
    }))
}

/**
 * Põe nas faixas de um rascunho o disco e a ordem do álbum. As que não estão mais nele vão para o fim
 */
export function applyAlbumDiscs(draftTracks, albumTracks) {
    const positions = new Map(albumTracks.map((track, index) => [track.id, index]))
    const position = (track) => positions.get(track.id) ?? albumTracks.length

    return draftTracks
        .map(track => ({ ...track, disc_number: albumTracks[positions.get(track.id)]?.disc_number ?? null }))
        .sort((a, b) => position(a) - position(b))
}
