<script setup>
import { Trash2 } from 'lucide-vue-next'
import VoteButtons from '@/components/interactions/VoteButtons.vue'
import AuthorLink from '@/components/users/AuthorLink.vue'
import { formatDate } from '@/utils/formatters'
import { getUserAvatar } from '@/utils/users'
import IconButton from '@/components/ui/IconButton.vue'

defineProps({
    comment: { type: Object, required: true },
    isOwn: { type: Boolean, default: false },
    canVote: { type: Boolean, default: false },
    isVoting: { type: Boolean, default: false }
})

defineEmits(['delete', 'vote'])
</script>

<template>
    <li class="flex gap-3">
        <img :src="getUserAvatar(comment.author)" alt="" class="w-9 h-9 rounded-full object-cover flex-shrink-0" />

        <div class="min-w-0 flex-1">
            <p class="text-sm text-ink-muted break-words">
                <AuthorLink :author="comment.author" class="font-semibold text-ink" />
                · {{ formatDate(comment.created_at) }}
            </p>
            <!-- Texto puro de qualquer usuário: só com interpolação, nunca como HTML -->
            <p class="mt-1 text-ink-soft whitespace-pre-wrap [overflow-wrap:anywhere]">{{ comment.content }}</p>
            <VoteButtons compact class="mt-2" :votes="comment.votes" :can-vote="canVote" :is-voting="isVoting"
                @vote="$emit('vote', $event)" />
        </div>

        <IconButton v-if="isOwn" variant="danger" class="self-start" title="Excluir comentário" aria-label="Excluir comentário"
            @click="$emit('delete')">
            <Trash2 :size="16" />
        </IconButton>
    </li>
</template>
