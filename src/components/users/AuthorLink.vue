<script setup>
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth_store'
import { getUserName } from '@/utils/users'

defineProps({
    author: { type: Object, default: null }
})

const authStore = useAuthStore()
</script>

<template>
    <!-- O perfil exige login: para o visitante, o nome é só texto -->
    <RouterLink v-if="author?.id && authStore.isAuthenticated" :to="{ name: 'user', params: { id: author.id } }"
        class="hover:underline transition-colors">
        {{ getUserName(author) }}
    </RouterLink>
    <span v-else>{{ getUserName(author) }}</span>
</template>
