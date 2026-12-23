<script setup>
import { computed, ref, watch } from 'vue'
import { MessageCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { useInteractionStore } from '@/stores/interaction_store'
import { useToast } from '@/composables/useToast'
import VoteButtons from '@/components/interactions/VoteButtons.vue'
import CommentForm from '@/components/interactions/CommentForm.vue'
import CommentItem from '@/components/interactions/CommentItem.vue'
import LoginModal from '@/components/auth/LoginModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
    targetType: { type: String, required: true, validator: (value) => ['REVIEW', 'POST'].includes(value) },
    targetId: { type: String, required: true }
})

const authStore = useAuthStore()
const interactionStore = useInteractionStore()
const { toastError } = useToast()

const isLoginModalOpen = ref(false)
const commentToDelete = ref(null)
const isDeleting = ref(false)

const comments = computed(() => interactionStore.comments)
const isLoading = computed(() => interactionStore.isLoading)
const error = computed(() => interactionStore.error)

watch(() => [props.targetType, props.targetId], ([type, id]) => {
    commentToDelete.value = null
    interactionStore.open(type, id)
}, { immediate: true })

const handleLogin = () => {
    isLoginModalOpen.value = false
    authStore.loginWithSpotify()
}

// O api_service já avisa no 429
const notify = (err, fallback) => {
    if (err.response?.status !== 429) toastError(err.response?.data?.message || fallback)
}

const handleVote = async (value) => {
    try {
        await interactionStore.toggleVote(value)
    } catch (err) {
        notify(err, 'Erro ao registrar o voto.')
    }
}

const handleCommentVote = async (comment, value) => {
    try {
        await interactionStore.toggleCommentVote(comment.id, value)
    } catch (err) {
        notify(err, 'Erro ao registrar o voto.')
    }
}

const handleDelete = async () => {
    if (isDeleting.value) return
    isDeleting.value = true
    try {
        await interactionStore.removeComment(commentToDelete.value.id)
    } catch (err) {
        notify(err, 'Erro ao excluir o comentário.')
    } finally {
        isDeleting.value = false
        commentToDelete.value = null
    }
}
</script>

<template>
    <section class="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-800/50">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <h3
                class="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                <MessageCircle :size="16" />
                Comentários
                <span v-if="comments.loaded" class="font-normal tracking-normal">({{ comments.total }})</span>
            </h3>

            <VoteButtons :votes="interactionStore.votes" :can-vote="authStore.isAuthenticated"
                :is-voting="isLoading.vote" :error="error.votes" @vote="handleVote"
                @retry="interactionStore.fetchVotes" />
        </div>

        <CommentForm v-if="authStore.isAuthenticated" :key="`${targetType}:${targetId}`" :target-type="targetType"
            :target-id="targetId" />
        <div v-else
            class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-surfaceDark border border-gray-200 dark:border-gray-800">
            <p class="text-sm text-gray-600 dark:text-gray-300">Entre para comentar e votar.</p>
            <BaseButton class="!px-5 !py-2 text-sm" @click="isLoginModalOpen = true">Entrar</BaseButton>
        </div>

        <div v-if="error.comments" class="flex flex-wrap items-center gap-3" role="alert">
            <p class="text-sm text-red-600 dark:text-red-400">{{ error.comments }}</p>
            <BaseButton variant="secondary" class="!px-4 !py-1.5 text-sm" @click="interactionStore.fetchComments">
                Tentar de novo
            </BaseButton>
        </div>

        <ul v-if="comments.items.length" class="space-y-5">
            <CommentItem v-for="comment in comments.items" :key="comment.id" :comment="comment"
                :is-own="!!authStore.user && comment.author.id === authStore.user.id"
                :can-vote="authStore.isAuthenticated" :is-voting="interactionStore.votingComments.has(comment.id)"
                @vote="handleCommentVote(comment, $event)"
                @delete="commentToDelete = comment" />
        </ul>
        <p v-else-if="isLoading.comments || isLoading.more" class="text-sm text-gray-500 dark:text-gray-400 italic">
            Carregando...
        </p>
        <p v-else-if="comments.loaded && !comments.next_cursor"
            class="text-sm text-gray-500 dark:text-gray-400 italic">
            Ninguém comentou ainda.
        </p>

        <div v-if="comments.next_cursor" class="flex flex-col items-center gap-3">
            <p v-if="error.more" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ error.more }}</p>
            <BaseButton variant="secondary" :disabled="isLoading.more" @click="interactionStore.fetchMoreComments">
                {{ isLoading.more ? 'Carregando...' : error.more ? 'Tentar de novo' : 'Carregar Mais' }}
            </BaseButton>
        </div>

        <LoginModal :is-open="isLoginModalOpen" @close="isLoginModalOpen = false" @confirm="handleLogin" />
        <ConfirmModal :is-open="!!commentToDelete" :is-loading="isDeleting" title="Excluir comentário"
            description="Essa ação não pode ser desfeita. Deseja continuar?" confirm-label="Excluir" variant="danger"
            @confirm="handleDelete" @close="commentToDelete = null" />
    </section>
</template>
