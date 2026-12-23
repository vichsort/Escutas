<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/users_store'
import { useAuthStore } from '@/stores/auth_store'
import { getUserName } from '@/utils/users'
import PlatinumArtistCard from '@/components/me/PlatinumArtistCard.vue'
import PlatinumSuggestions from '@/components/me/PlatinumSuggestions.vue'
import { Trophy } from 'lucide-vue-next'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'
import PageLoader from '@/components/ui/PageLoader.vue'

const props = defineProps({
    id: { type: String, default: null } // sem valor, é o próprio usuário
})

const userStore = useUserStore()
const authStore = useAuthStore()
const router = useRouter()

const title = computed(() => props.id && userStore.currentProfile
    ? `Platinas de ${getUserName(userStore.currentProfile)}`
    : 'Platinas'
)

onMounted(() => {
    userStore.fetchUserPlatinums(props.id || authStore.user.id)
    if (props.id) userStore.fetchProfile(props.id)
})
</script>

<template>
    <BasePage size="narrow" class="space-y-6">

        <BackButton />

        <div class="flex items-center gap-2">
            <PageTitle :icon="Trophy">{{ title }}</PageTitle>
            <span class="text-sm text-ink-subtle">({{ userStore.currentPlatinums.length }})</span>
        </div>

        <p v-if="id && userStore.error" class="text-sm text-ink-subtle italic">{{ userStore.error }}</p>

        <PageLoader v-else-if="userStore.isLoading.platinums" />

        <div v-else-if="userStore.currentPlatinums.length" class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-6">
            <PlatinumArtistCard
                v-for="artist in userStore.currentPlatinums"
                :key="artist.spotify_artist_id"
                :artist="artist"
                @click="router.push({ name: 'artist', params: { id: artist.spotify_artist_id } })"
            />
        </div>

        <p v-else class="text-sm text-ink-subtle italic">
            Nenhuma platina ainda.
        </p>

        <PlatinumSuggestions v-if="!id" class="pt-6 border-t border-line" />

    </BasePage>
</template>