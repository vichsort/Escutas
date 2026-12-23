// O que aconteceu com o post na última geração (post_action)
export const POST_ACTION_MESSAGES = {
    CREATED: 'Pronto! O rascunho está no seu blog, e só você o vê até publicar.',
    UPDATED: 'Pronto! O rascunho foi refeito com as suas reviews de agora.',
    KEPT: 'Pronto! O texto do post não mudou, porque você já o editou ou publicou.'
}

// Situação da playlist (playlist_status)
export const PLAYLIST_MESSAGES = {
    READY: 'A melhor faixa de cada álbum que você avaliou.',
    OUTDATED: 'O Spotify falhou ao atualizar a playlist, e ela pode estar desatualizada. Gere de novo para tentar outra vez.',
    FAILED: 'O Spotify falhou ao montar a playlist, e o rascunho foi feito sem ela. Gere de novo para tentar outra vez.',
    NO_TRACKS: 'Este mês ficou sem playlist: nenhuma faixa com nota nas suas reviews públicas existe no Spotify. É o que acontece com álbuns customizados.'
}
