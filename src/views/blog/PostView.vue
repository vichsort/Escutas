<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useBlogPost } from '@/composables/useBlogPost'
import { formatShortDate, getPostDate } from '@/utils/formatters'
import AuthorLink from '@/components/users/AuthorLink.vue'
import InteractionSection from '@/components/interactions/InteractionSection.vue'
import PostContent from '@/components/blog/PostContent.vue'
import BlogMentionChip from '@/components/blog/BlogMentionChip.vue'
import UnpublishModal from '@/components/blog/UnpublishModal.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BasePage from '@/components/ui/BasePage.vue'
import PageTitle from '@/components/ui/PageTitle.vue'

const route = useRoute()
const { post, isLoading, isActing, error, isOwner, fetchPost, handleDelete, handleTogglePublish, handleEdit } = useBlogPost()

const showDeleteModal = ref(false)
const showUnpublishModal = ref(false)

const isPublished = computed(() => post.value?.status === 'PUBLISHED')
// Até a busca começar, a store ainda tem o post da tela anterior
const isCurrentPost = computed(() => post.value?.slug === route.params.slug)

onMounted(() => fetchPost(route.params.slug))

const confirmDelete = async () => {
    await handleDelete()
    showDeleteModal.value = false
}

const confirmUnpublish = async () => {
    await handleTogglePublish()
    showUnpublishModal.value = false
}
</script>

<template>
    <BasePage size="narrow">

        <!-- Loading -->
        <div v-if="isLoading" class="space-y-4 animate-pulse">
            <div class="h-8 bg-fill rounded-tag w-3/4" />
            <div class="h-4 bg-fill rounded-tag w-1/4" />
            <div class="h-64 bg-fill rounded-tag" />
        </div>

        <!-- Erro ao abrir. A falha de uma ação sai no toast e mantém o post na tela -->
        <div v-else-if="error && !isCurrentPost" class="text-center py-20 text-ink-muted">
            {{ error }}
        </div>

        <!-- Conteúdo -->
        <template v-else-if="post">

            <!-- Capa -->
            <div v-if="post.cover_image_url"
                class="rounded-card overflow-hidden aspect-video bg-fill mb-8">
                <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover" />
            </div>

            <!-- Cabeçalho -->
            <div class="mb-6">
                <PageTitle class="mb-2">{{ post.title }}</PageTitle>
                <p class="text-sm text-ink-subtle">
                    <AuthorLink :author="post.author" /> · {{ formatShortDate(getPostDate(post)) }}
                    <template v-if="!isPublished"> · Rascunho, só você vê</template>
                </p>
            </div>

            <!-- Toolbar owner -->
            <div v-if="isOwner" class="flex flex-wrap items-center gap-2 mb-6">
                <BaseButton variant="ghost" size="sm" @click="handleEdit">Editar</BaseButton>
                <BaseButton v-if="isPublished" variant="ghost" size="sm" :disabled="isActing"
                    @click="showUnpublishModal = true">
                    Voltar para rascunho
                </BaseButton>
                <BaseButton v-else variant="ghost" size="sm" :disabled="isActing" @click="handleTogglePublish">
                    Publicar
                </BaseButton>
                <BaseButton variant="danger-ghost" size="sm" @click="showDeleteModal = true">
                    Excluir
                </BaseButton>
            </div>

            <!-- Corpo -->
            <PostContent :html="post.content" :mentions="post.mentions" />

            <!-- Menções -->
            <div v-if="post.mentions?.length" class="mt-8 pt-6 border-t border-line">
                <p class="text-xs font-medium text-ink-subtle uppercase tracking-wide mb-3">Menções</p>
                <div class="flex flex-wrap gap-2">
                    <BlogMentionChip v-for="mention in post.mentions" :key="mention.target_id" :mention="mention" />
                </div>
            </div>

            <InteractionSection v-if="isCurrentPost" target-type="POST" :target-id="post.id"
                class="mt-8" />

        </template>

        <!-- Modal de confirmação -->
        <ConfirmModal :is-open="showDeleteModal" :is-loading="isActing" title="Excluir post"
            description="Essa ação não pode ser desfeita. Deseja continuar?" confirm-label="Excluir" variant="danger"
            @confirm="confirmDelete" @close="showDeleteModal = false" />

        <UnpublishModal :is-open="showUnpublishModal" :is-loading="isActing" @confirm="confirmUnpublish"
            @close="showUnpublishModal = false" />

    </BasePage>
</template>