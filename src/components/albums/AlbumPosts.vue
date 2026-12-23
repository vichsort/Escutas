<script setup>
import { ref, watch } from 'vue'
import { BookOpen } from 'lucide-vue-next'
import { useBlogStore } from '@/stores/blog_store'
import BlogPostItem from '@/components/blog/BlogPostItem.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    albumId: { type: String, required: true }
})

const PER_PAGE = 5

const blogStore = useBlogStore()

const posts = ref([])
const pagination = ref({ page: 0, total: 0, has_next: false })
const isLoading = ref(false)
const error = ref(null)

// Muda a cada álbum: a resposta de um que já saiu da tela é descartada
let request = 0

const loadMore = async () => {
    const current = request
    const page = pagination.value.page + 1
    isLoading.value = true
    error.value = null
    try {
        const data = await blogStore.fetchPostsMentioning({ albumId: props.albumId }, page, PER_PAGE)
        if (current !== request) return
        // Um post publicado nesse meio-tempo empurra para cá um que já está na lista
        const shown = new Set(posts.value.map(post => post.id))
        posts.value = [...posts.value, ...data.items.filter(post => !shown.has(post.id))]
        pagination.value = { page, total: data.total, has_next: page < data.pages }
    } catch (err) {
        console.error('Erro ao listar os posts sobre o disco:', err)
        if (current === request) error.value = 'Falha ao carregar os posts sobre este disco.'
    } finally {
        if (current === request) isLoading.value = false
    }
}

watch(() => props.albumId, () => {
    request++
    posts.value = []
    pagination.value = { page: 0, total: 0, has_next: false }
    loadMore()
}, { immediate: true })
</script>

<template>
    <section class="space-y-4">
        <div class="flex items-center gap-2">
            <BookOpen :size="16" class="text-gray-400" />
            <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                Posts sobre este disco
            </h2>
            <span v-if="pagination.page" class="text-xs text-gray-500 dark:text-gray-400">({{ pagination.total }})</span>
        </div>

        <div v-if="posts.length" class="space-y-2">
            <BlogPostItem v-for="post in posts" :key="post.id" :post="post" view-mode="list" show-author />
        </div>

        <p v-else-if="!error" class="text-sm text-gray-500 dark:text-gray-400 italic">
            {{ isLoading ? 'Carregando...' : 'Ninguém escreveu sobre este disco ainda.' }}
        </p>

        <p v-if="error" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ error }}</p>

        <div v-if="error || pagination.has_next" class="flex justify-center">
            <BaseButton variant="secondary" :disabled="isLoading" @click="loadMore">
                {{ isLoading ? 'Carregando...' : error ? 'Tentar de novo' : 'Carregar Mais' }}
            </BaseButton>
        </div>
    </section>
</template>
