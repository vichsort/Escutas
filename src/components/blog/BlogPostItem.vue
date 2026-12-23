<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen } from 'lucide-vue-next'
import { formatDate, getPostDate } from '@/utils/formatters'
import AuthorLink from '@/components/users/AuthorLink.vue'

const props = defineProps({
    post: { type: Object, required: true },
    viewMode: { type: String, default: 'grid', validator: (v) => ['grid', 'list'].includes(v) },
    // Na comunidade; nas listas de uma pessoa só, o autor é sempre o mesmo
    showAuthor: { type: Boolean, default: false }
})

const router = useRouter()

const handleClick = (event) => {
    // O nome do autor tem o próprio link
    if (event.target.closest('a')) return
    router.push(isDraft.value
        ? { name: 'blog-edit', params: { id: props.post.id } }
        : { name: 'blog-post', params: { slug: props.post.slug } })
}

const isDraft = computed(() => props.post.status !== 'PUBLISHED')

const formattedDate = computed(() => formatDate(getPostDate(props.post)))
</script>

<template>
    <div
        @click="handleClick"
        class="group relative cursor-pointer transition-all duration-300 bg-surface hover:bg-surface-hover"
        :class="[
            viewMode === 'grid'
                ? 'flex flex-col p-4 rounded-card border border-transparent hover:border-line shadow-card hover:shadow-raised'
                : 'flex flex-row items-center p-3 rounded-control border border-transparent hover:border-line gap-4'
        ]"
    >
        <!-- Capa -->
        <div
            class="relative overflow-hidden bg-fill flex-shrink-0"
            :class="viewMode === 'grid' ? 'w-full aspect-square rounded-control mb-3' : 'w-14 h-14 rounded-control'"
        >
            <img
                v-if="post.cover_image_url"
                :src="post.cover_image_url"
                :alt="post.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
                <BookOpen class="text-ink-faint" :size="32" />
            </div>

            <!-- Draft badge (grid) -->
            <div
                v-if="isDraft && viewMode === 'grid'"
                class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold bg-warning-soft text-warning"
            >
                Rascunho
            </div>
        </div>

        <!-- Info -->
        <div class="flex flex-col min-w-0" :class="{ 'flex-1 justify-center': viewMode === 'list' }">
            <h3
                class="font-bold text-ink line-clamp-2 break-words"
                :class="viewMode === 'grid' ? 'text-base mb-0.5' : 'text-sm mb-0.5'"
            >
                {{ post.title }}
            </h3>

            <p v-if="post.excerpt" class="text-sm text-ink-muted break-words"
                :class="viewMode === 'grid' ? 'line-clamp-3 mt-1' : 'line-clamp-1'">
                {{ post.excerpt }}
            </p>

            <span v-if="showAuthor" class="text-xs text-ink-muted truncate mt-1.5">
                por <AuthorLink :author="post.author" class="font-bold text-ink" />
            </span>

            <span class="text-xs text-ink-subtle" :class="showAuthor ? 'mt-0.5' : 'mt-1.5'">
                {{ formattedDate }}
            </span>
        </div>

        <!-- Draft badge + data (list) -->
        <div v-if="viewMode === 'list'" class="ml-auto flex items-center gap-3 pr-2 flex-shrink-0">
            <span
                v-if="isDraft"
                class="px-2 py-0.5 rounded-full text-xs font-bold bg-warning-soft text-warning"
            >
                Rascunho
            </span>
        </div>

    </div>
</template>