<script setup>
import { computed, onMounted } from 'vue'
import { BookOpen } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import BlogHeader from '@/components/blog/BlogHeader.vue'
import BlogPostList from '@/components/blog/BlogPostList.vue'
import ExploreSection from '@/components/explore/ExploreSection.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'

const blogStore = useBlogStore()
const preferences = usePreferencesStore()

const pagination = computed(() => blogStore.postsPagination)
const isLoadingMore = computed(() => blogStore.isLoading.morePosts)

onMounted(blogStore.fetchPosts)
</script>

<template>
    <div class="max-w-[1400px] mx-auto p-6 md:p-8 lg:p-12 space-y-10">
        <BlogHeader title="Comunidade" />

        <ExploreSection title="Posts recentes" description="O que a comunidade anda escrevendo sobre música."
            :icon="BookOpen" :items="pagination.items" :is-loading="blogStore.isLoading.posts"
            :error="blogStore.listError.posts" empty-text="Ninguém publicou um post ainda."
            @retry="blogStore.fetchPosts">
            <BlogPostList :posts="pagination.items" :view-mode="preferences.viewMode" show-author />

            <template #skeleton>
                <SkeletonGrid :count="10" />
            </template>
        </ExploreSection>

        <div v-if="pagination.has_next" class="flex flex-col items-center gap-3">
            <p v-if="blogStore.listError.morePosts" class="text-sm text-red-600 dark:text-red-400" role="alert">
                {{ blogStore.listError.morePosts }}
            </p>
            <BaseButton variant="secondary" :disabled="isLoadingMore || blogStore.isLoading.posts"
                @click="blogStore.fetchMorePosts">
                {{ isLoadingMore ? 'Carregando...' : blogStore.listError.morePosts ? 'Tentar de novo' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </div>
</template>
