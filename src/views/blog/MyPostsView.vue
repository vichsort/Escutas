<script setup>
import { computed, onMounted } from 'vue'
import { BookOpen, FilePen } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import BlogHeader from '@/components/blog/BlogHeader.vue'
import BlogPostList from '@/components/blog/BlogPostList.vue'
import ExploreSection from '@/components/explore/ExploreSection.vue'
import WrappedLink from '@/components/me/WrappedLink.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'

const blogStore = useBlogStore()
const preferences = usePreferencesStore()

const drafts = computed(() => blogStore.myPosts.filter(post => post.status !== 'PUBLISHED'))
const published = computed(() => blogStore.myPosts.filter(post => post.status === 'PUBLISHED'))

// As duas seções dividem a mesma lista: a página carregada pode ter só rascunhos
const emptyPublishedText = computed(() => blogStore.myPostsPage.has_next
    ? 'Nenhum entre os posts carregados até agora.'
    : 'Você ainda não publicou nenhum post.'
)
const isLoadingMore = computed(() => blogStore.isLoading.moreMyPosts)

onMounted(blogStore.fetchMyPosts)
</script>

<template>
    <div class="max-w-[1400px] mx-auto p-6 md:p-8 lg:p-12 space-y-10">
        <BlogHeader title="Seus posts" />

        <WrappedLink class="max-w-2xl" />

        <ExploreSection v-if="drafts.length" title="Rascunhos" description="Só você vê." :icon="FilePen"
            :items="drafts" empty-text="Nenhum rascunho.">
            <BlogPostList :posts="drafts" :view-mode="preferences.viewMode" />
        </ExploreSection>

        <!-- As duas seções vêm da mesma busca: o carregamento e a falha aparecem só nesta -->
        <ExploreSection title="Publicados" :icon="BookOpen" :items="published"
            :is-loading="blogStore.isLoading.myPosts" :error="blogStore.listError.myPosts"
            :empty-text="emptyPublishedText" @retry="blogStore.fetchMyPosts">
            <BlogPostList :posts="published" :view-mode="preferences.viewMode" />

            <template #skeleton>
                <SkeletonGrid :count="5" />
            </template>
        </ExploreSection>

        <div v-if="blogStore.myPostsPage.has_next" class="flex flex-col items-center gap-3">
            <p v-if="blogStore.listError.moreMyPosts" class="text-sm text-red-600 dark:text-red-400" role="alert">
                {{ blogStore.listError.moreMyPosts }}
            </p>
            <BaseButton variant="secondary" :disabled="isLoadingMore || blogStore.isLoading.myPosts"
                @click="blogStore.fetchMoreMyPosts">
                {{ isLoadingMore ? 'Carregando...' : blogStore.listError.moreMyPosts ? 'Tentar de novo' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </div>
</template>
