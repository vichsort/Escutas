import { VueRenderer } from '@tiptap/vue-3'
import { PluginKey } from '@tiptap/pm/state'
import tippy from 'tippy.js'
import BlogMentionDropdown from '@/components/blog/BlogMentionDropdown.vue'
import searchService from '@/services/search_service'

const SEARCH_DELAY = 300

export function useMentionSuggestion() {
    const pluginKey = new PluginKey('blogMention')
    let searchTimeout = null
    // Encerra a busca em andamento; null quando não há nenhuma
    let finishSearch = null

    // A resposta pode chegar com o menu já fechado ou o editor destruído
    const isActive = (editor) => !editor.isDestroyed && !!pluginKey.getState(editor.state)?.active

    return {
        char: '@',
        minLength: 1,
        pluginKey,

        // Devolve null quando não houve busca, ou ela falhou ou foi descartada, que é diferente de não ter resultado
        items: ({ query, editor }) => {
            clearTimeout(searchTimeout)
            finishSearch?.(null)
            if (!query || query.length < 2) return null

            return new Promise((resolve) => {
                // Depois de encerrada, a resposta atrasada desta busca não tem mais efeito
                const finish = (items) => {
                    if (finishSearch === finish) finishSearch = null
                    resolve(items)
                }
                finishSearch = finish

                searchTimeout = setTimeout(async () => {
                    if (!isActive(editor)) return finish(null)
                    try {
                        finish((await searchService.quickSearch(query)) ?? [])
                    } catch {
                        finish(null)
                    }
                }, SEARCH_DELAY)
            })
        },

        render: () => {
            let component
            let popup

            const close = () => {
                popup?.destroy()
                component?.destroy()
                popup = component = null
            }

            // O tiptap avisa também quando uma busca descartada termina, e com a lista vazia:
            // enquanto houver outra em andamento, o menu fica como está
            const show = (props) => {
                if (finishSearch || !isActive(props.editor)) return
                if (!props.items) return close()

                if (component) {
                    component.updateProps(props)
                    popup.setProps({ getReferenceClientRect: props.clientRect })
                    return
                }

                component = new VueRenderer(BlogMentionDropdown, {
                    props,
                    editor: props.editor
                })

                popup = tippy('body', {
                    getReferenceClientRect: props.clientRect,
                    appendTo: () => document.body,
                    content: component.element,
                    showOnCreate: true,
                    interactive: true,
                    trigger: 'manual',
                    placement: 'bottom-start',
                    arrow: false,
                    theme: 'mention',
                })[0]
            }

            return {
                onStart: show,

                // Escolher um item durante a espera troca todo o texto já digitado
                onBeforeUpdate: ({ command }) => component?.updateProps({ command }),

                onUpdate: show,

                onKeyDown: (props) => {
                    if (props.event.key === 'Escape') {
                        popup?.hide()
                        return true
                    }
                    return component?.ref?.onKeyDown(props) ?? false
                },

                onExit: close
            }
        }
    }
}
