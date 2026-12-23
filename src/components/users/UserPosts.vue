<script setup>
import { computed, onMounted } from 'vue'
import { BookOpen } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog_store'
import BlogPostItem from '@/components/blog/BlogPostItem.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    userId: { type: String, required: true }
})

const PER_PAGE = 5

const blogStore = useBlogStore()

const pagination = computed(() => blogStore.userPostsPagination)
const isLoading = computed(() => blogStore.isLoading.userPosts)

onMounted(() => blogStore.fetchUserPosts(props.userId, 1, PER_PAGE))

const loadMore = () => blogStore.fetchUserPosts(props.userId, pagination.value.page + 1, PER_PAGE)
</script>

<template>
    <section class="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800/50">
        <div class="flex items-center gap-2">
            <BookOpen :size="16" class="text-gray-400" />
            <h3 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Posts
            </h3>
            <span class="text-xs text-gray-400">({{ pagination.total }})</span>
        </div>

        <div v-if="pagination.items.length" class="space-y-2">
            <BlogPostItem v-for="post in pagination.items" :key="post.id" :post="post" view-mode="list" />
        </div>

        <p v-else class="text-sm text-gray-400 italic">
            {{ isLoading ? 'Carregando...' : blogStore.userPostsError || 'Nenhum post publicado ainda.' }}
        </p>

        <div v-if="pagination.has_next" class="flex justify-center">
            <BaseButton variant="secondary" @click="loadMore" :disabled="isLoading">
                {{ isLoading ? 'Carregando...' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </section>
</template>
