<script setup>
import { computed, onMounted } from 'vue'
import { BookOpen } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog_store'
import BlogPostItem from '@/components/blog/BlogPostItem.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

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
    <section class="space-y-4 pt-4 border-t border-line">
        <div class="flex items-center gap-2">
            <BookOpen :size="16" class="text-ink-subtle" />
            <SectionTitle as="h3">
                Posts
            </SectionTitle>
            <span class="text-xs text-ink-subtle">({{ pagination.total }})</span>
        </div>

        <div v-if="pagination.items.length" class="space-y-2">
            <BlogPostItem v-for="post in pagination.items" :key="post.id" :post="post" view-mode="list" />
        </div>

        <p v-else class="text-sm text-ink-subtle italic">
            {{ isLoading ? 'Carregando...' : blogStore.userPostsError || 'Nenhum post publicado ainda.' }}
        </p>

        <div v-if="pagination.has_next" class="flex justify-center">
            <BaseButton variant="secondary" @click="loadMore" :disabled="isLoading">
                {{ isLoading ? 'Carregando...' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </section>
</template>
