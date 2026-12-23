/**
 * Nome para exibir: o Spotify pode devolver a conta sem nome
 */
export function getUserName(user) {
    return user?.display_name || 'Usuário do Escutas'
}

/**
 * Foto do usuário, ou uma imagem com as iniciais do nome
 */
export function getUserAvatar(user) {
    return user?.avatar_url
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(getUserName(user))}&background=1DB954&color=fff`
}
