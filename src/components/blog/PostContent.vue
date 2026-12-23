<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMentionRoute } from '@/composables/useMentionRoute'
import { useAuthStore } from '@/stores/auth_store'
import { normalizeUrl } from '@/utils/links'

const props = defineProps({
    // Já limpo pela API (html_util.py)
    html: { type: String, required: true },
    mentions: { type: Array, default: () => [] }
})

const router = useRouter()
const authStore = useAuthStore()
const { getMentionRoute } = useMentionRoute()
const root = ref(null)

// A menção é gravada como <span>. Vira um <a> de verdade, para o teclado e para abrir em outra aba
const linkMentions = () => {
    for (const span of root.value.querySelectorAll('span[data-target-id]')) {
        const { targetType, targetId, spotifyAlbumId } = span.dataset
        const saved = props.mentions.find(m => m.target_type === targetType && m.target_id === targetId)
        const target = getMentionRoute({
            target_type: targetType,
            target_id: targetId,
            spotify_album_id: spotifyAlbumId || saved?.spotify_album_id
        })
        if (!target) continue

        const link = document.createElement('a')
        link.className = 'mention-chip'
        link.href = router.resolve(target).href
        link.dataset.internal = ''
        link.append(...span.childNodes)
        span.replaceWith(link)
    }
}

// Post de antes do campo de link: "google.com" foi gravado sem https:// e abriria dentro do site
const fixIncompleteLinks = () => {
    for (const link of root.value.querySelectorAll('a[href]:not([data-internal])')) {
        const href = link.getAttribute('href')
        if (/^[/#?]/.test(href)) continue
        const url = normalizeUrl(href)
        if (url) link.setAttribute('href', url)
    }
}

watch([root, () => props.html, () => authStore.isAuthenticated], () => {
    if (!root.value) return
    linkMentions()
    fixIncompleteLinks()
}, { flush: 'post' })

const handleClick = (event) => {
    const link = event.target.closest('a[data-internal]')
    // Com Ctrl, Shift ou o botão do meio, o navegador abre a outra aba sozinho
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    router.push(link.getAttribute('href'))
}
</script>

<template>
    <!-- A key refaz o HTML original quando a pessoa entra ou sai: as menções com link mudam -->
    <div ref="root" :key="String(authStore.isAuthenticated)" @click="handleClick"
        class="prose prose-sm sm:prose-base dark:prose-invert max-w-none break-words" v-html="html" />
</template>
