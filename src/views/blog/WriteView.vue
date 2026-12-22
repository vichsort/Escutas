<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PostForm from '@/components/blog/PostForm.vue'

const route = useRoute()

const postFormRef = ref(null)
const formKey = ref(0)

// As rotas de criar e de editar dividem esta tela: outro post recomeça o formulário,
// mas a URL que muda no primeiro salvamento é do mesmo post e mantém o editor como está
watch(() => route.params.id, (id) => {
    if ((id || null) !== postFormRef.value?.savedPostId) formKey.value++
})
</script>

<template>
    <PostForm ref="postFormRef" :key="formKey" :post-id="route.params.id || null" />
</template>
