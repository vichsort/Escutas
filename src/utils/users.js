import { APP_NAME } from '@/constants/brand_constants'

/**
 * Nome para exibir: o Spotify pode devolver a conta sem nome
 */
export function getUserName(user) {
    return user?.display_name || `Usuário do ${APP_NAME}`
}

/**
 * Foto do usuário, ou uma imagem com as iniciais do nome
 */
export function getUserAvatar(user) {
    return user?.avatar_url
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(getUserName(user))}&background=1DB954&color=fff`
}
