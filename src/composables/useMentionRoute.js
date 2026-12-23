import { useRouter } from 'vue-router'
import { MENTION_ROUTES } from '@/constants/link_constants'
import { useAuthStore } from '@/stores/auth_store'

/** Para onde a menção leva: null quando não há destino, ou quando a tela exige login e quem lê é visitante. */
export function useMentionRoute() {
    const router = useRouter()
    const authStore = useAuthStore()

    const getMentionRoute = (mention) => {
        const target = MENTION_ROUTES[mention.target_type]?.(mention)
        if (!target) return null
        return authStore.isAuthenticated || !router.resolve(target).meta.requiresAuth ? target : null
    }

    return { getMentionRoute }
}
