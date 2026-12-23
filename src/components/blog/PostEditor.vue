<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Mention from '@tiptap/extension-mention'
import { Bold, Italic, Link as LinkIcon, AtSign } from 'lucide-vue-next'
import { useMentionSuggestion } from '@/composables/useMentionSuggestion'
import { hasUnsafeScheme, normalizeUrl } from '@/utils/links'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Escreva seu post...' },
    onUpdate: { type: Function, default: null }
})

const mentionSuggestion = useMentionSuggestion()

// Nomes dos data-* combinados com a lista permitida de HTML da API
const dataAttribute = (name, htmlName) => ({
    default: null,
    parseHTML: element => element.getAttribute(htmlName),
    renderHTML: attributes => attributes[name] ? { [htmlName]: attributes[name] } : {}
})

const BlogMention = Mention.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            targetType: dataAttribute('targetType', 'data-target-type'),
            targetId: dataAttribute('targetId', 'data-target-id'),
            spotifyAlbumId: dataAttribute('spotifyAlbumId', 'data-spotify-album-id'),
            spotifyArtistId: dataAttribute('spotifyArtistId', 'data-spotify-artist-id')
        }
    }
})

const emit = defineEmits(['update:modelValue'])

// Campo do endereço, aberto pelo botão de link; null com ele fechado
const linkForm = ref(null) // { url, isEditing, error }
const linkFormRef = ref(null)

const editor = useEditor({
    content: props.modelValue,
    extensions: [
        // O link do kit sai: o configurado abaixo é o que vale
        StarterKit.configure({ link: false }),
        Placeholder.configure({
            placeholder: props.placeholder
        }),
        Link.configure({
            openOnClick: false,
            defaultProtocol: 'https',
            isAllowedUri: (url, { defaultValidate }) => defaultValidate(url) && !hasUnsafeScheme(url),
            HTMLAttributes: {
                class: 'text-primary underline cursor-pointer'
            }
        }),
        BlogMention.configure({
            HTMLAttributes: { class: 'mention-chip' },
            suggestion: mentionSuggestion
        })
    ],
    // Clicar de volta no texto desiste do link: a seleção que ele usaria já mudou
    onFocus: () => { linkForm.value = null },
    onUpdate: ({ editor }) => {
        emit('update:modelValue', editor.getHTML())
        props.onUpdate?.()
    }
})

const toggleBold = () => editor.value?.chain().focus().toggleBold().run()
const toggleItalic = () => editor.value?.chain().focus().toggleItalic().run()

const openLinkForm = async () => {
    if (linkForm.value) return closeLinkForm()
    if (!editor.value) return

    const isEditing = editor.value.isActive('link')
    // Com o cursor no meio de um link, a alteração vale para ele inteiro
    if (isEditing) editor.value.commands.extendMarkRange('link')
    linkForm.value = { url: editor.value.getAttributes('link').href ?? '', isEditing, error: null }

    await nextTick()
    linkFormRef.value?.querySelector('input')?.select()
}

const closeLinkForm = () => {
    linkForm.value = null
    editor.value?.commands.focus()
}

const applyLink = () => {
    const text = linkForm.value.url.trim()
    const href = normalizeUrl(text)
    if (!href) {
        linkForm.value.error = hasUnsafeScheme(text)
            ? 'Só são aceitos endereços da web (https://) ou de e-mail.'
            : 'Endereço inválido. Use algo como site.com ou https://site.com/pagina.'
        return
    }

    const chain = editor.value.chain().focus()
    if (editor.value.state.selection.empty && !linkForm.value.isEditing) {
        // Sem texto selecionado, o próprio endereço vira o texto do link
        chain.insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] }).unsetMark('link').run()
    } else {
        chain.setLink({ href }).run()
    }
    linkForm.value = null
}

const removeLink = () => {
    editor.value.chain().focus().extendMarkRange('link').unsetLink().run()
    linkForm.value = null
}

const triggerMention = () => {
    const { $to, to } = editor.value.state.selection
    const previous = $to.parent.textBetween(Math.max(0, $to.parentOffset - 1), $to.parentOffset, '', '\ufffc')
    // Colado a uma palavra, o @ seria um e-mail e não abriria a busca
    const text = previous && !/\s/.test(previous) ? ' @' : '@'

    editor.value.chain().focus().setTextSelection(to).command(({ tr }) => {
        tr.insertText(text)
        return true
    }).run()
}

watch(() => props.modelValue, (val) => {
    if (editor.value && editor.value.getHTML() !== val) {
        editor.value.commands.setContent(val, { emitUpdate: false })
    }
})

onBeforeUnmount(() => editor.value?.destroy())

defineExpose({ editor })
</script>

<template>
    <div
        class="flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-gray-50 dark:bg-gray-900 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">

        <!-- Toolbar -->
        <div
            class="flex items-center gap-1 px-3 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-surfaceDark">
            <button @click="toggleBold"
                :class="editor?.isActive('bold') ? 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                class="p-1.5 rounded-md transition-colors" title="Negrito" type="button">
                <Bold :size="16" />
            </button>

            <button @click="toggleItalic"
                :class="editor?.isActive('italic') ? 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                class="p-1.5 rounded-md transition-colors" title="Itálico" type="button">
                <Italic :size="16" />
            </button>

            <div class="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />

            <button @click="openLinkForm" :aria-expanded="!!linkForm" aria-label="Link"
                :class="editor?.isActive('link') ? 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
                class="p-1.5 rounded-md transition-colors" :title="editor?.isActive('link') ? 'Editar ou remover link' : 'Link'" type="button">
                <LinkIcon :size="16" />
            </button>

            <button @click="triggerMention"
                class="flex items-center gap-1.5 p-1.5 rounded-md text-sm transition-colors text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-40"
                :disabled="editor?.isActive('codeBlock')"
                title="Mencionar um artista, álbum, faixa ou review" type="button">
                <AtSign :size="16" />
                Mencionar
            </button>
        </div>

        <!-- Endereço do link -->
        <div v-if="linkForm" ref="linkFormRef" @keydown.esc.stop.prevent="closeLinkForm"
            class="space-y-2 px-3 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-surfaceDark">
            <div class="flex flex-wrap items-center gap-2">
                <BaseInput v-model="linkForm.url" class="flex-1 min-w-[12rem]" aria-label="Endereço do link"
                    placeholder="site.com ou https://site.com/pagina" @keydown.enter.prevent="applyLink"
                    @update:model-value="linkForm.error = null" />
                <BaseButton type="button" class="!px-4 !py-2 text-sm" @click="applyLink">Aplicar</BaseButton>
                <BaseButton v-if="linkForm.isEditing" type="button" variant="ghost"
                    class="!px-4 !py-2 text-sm !text-red-600 dark:!text-red-400" @click="removeLink">
                    Remover link
                </BaseButton>
                <BaseButton type="button" variant="ghost" class="!px-4 !py-2 text-sm" @click="closeLinkForm">
                    Cancelar
                </BaseButton>
            </div>
            <p v-if="linkForm.error" role="alert" class="px-2 text-sm text-red-600 dark:text-red-400">
                {{ linkForm.error }}
            </p>
        </div>

        <!-- Área de escrita -->
        <EditorContent :editor="editor"
            class="prose prose-sm sm:prose-base dark:prose-invert max-w-none break-words px-5 py-4 min-h-[240px] focus:outline-none" />

    </div>
</template>

<style>
.tiptap p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #9ca3af;
    pointer-events: none;
    height: 0;
}

.tiptap:focus {
    outline: none;
}
</style>