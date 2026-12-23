<script setup>
import BlogPostItem from '@/components/blog/BlogPostItem.vue'

defineProps({
    posts: { type: Array, required: true },
    viewMode: { type: String, default: 'grid' },
    showAuthor: { type: Boolean, default: false }
})
</script>

<template>
    <div
        :class="viewMode === 'grid'
            ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'
            : 'space-y-2'"
    >
        <BlogPostItem
            v-for="post in posts"
            :key="post.id"
            :post="post"
            :view-mode="viewMode"
            :show-author="showAuthor"
        />
    </div>
</template>
