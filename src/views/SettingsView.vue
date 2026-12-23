<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import { Download, ExternalLink, Loader2, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth_store'
import { usePreferencesStore } from '@/stores/preferences_store'
import { useSettingsStore } from '@/stores/settings_store'
import { useToast } from '@/composables/useToast'
import { getUserAvatar, getUserName } from '@/utils/users'
import { LEGACY_OPTIONS } from '@/constants/review_constants'
import { MAX_SCORE, getScoreError } from '@/utils/review_scores'
import { downloadJson } from '@/utils/download_json'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import BaseToggle from '@/components/ui/BaseToggle.vue'
import ReviewModeToggle from '@/components/review/ReviewModeToggle.vue'
import DeleteAccountModal from '@/components/auth/DeleteAccountModal.vue'
import LogoutModal from '@/components/auth/LogoutModal.vue'

const NAME_MAX_LENGTH = 50 // DISPLAY_NAME_MAX_LENGTH na API

const authStore = useAuthStore()
const preferencesStore = usePreferencesStore()
const settingsStore = useSettingsStore()
const { toastError, toastSuccess } = useToast()

const isLogoutModalOpen = ref(false)
const loadError = ref(null)

const settings = computed(() => settingsStore.settings)

const themeOptions = [
    { label: 'Claro', value: 'light' },
    { label: 'Escuro', value: 'dark' },
    { label: 'Sistema', value: 'auto' }
]

const load = async () => {
    loadError.value = null
    try {
        await settingsStore.ensureLoaded()
    } catch (e) {
        loadError.value = e.response?.data?.message || 'Não foi possível carregar suas preferências.'
    }
}

// - - - Reviews: nada é gravado antes do Salvar - - -

const canonicalOptions = [
    { label: 'Desligado', value: 'off' },
    { label: 'Inteligente', value: 'smart' },
    { label: 'Ligado', value: 'on' }
]

const CANONICAL_DESCRIPTIONS = {
    off: 'Todas as faixas começam ligadas, inclusive demos, remixes e versões ao vivo.',
    smart: 'Começam desligadas as faixas com um dos termos abaixo entre parênteses, entre colchetes ou depois de ' +
        'um traço. Se isso desligaria o disco inteiro, como num álbum ao vivo, todas ficam ligadas.',
    on: 'Começam desligadas todas as faixas com um dos termos abaixo entre parênteses, entre colchetes ou depois ' +
        'de um traço, mesmo que seja o disco inteiro.'
}

const form = ref(null)
const numericScoreError = ref(null)

watch(settings, (saved) => {
    form.value = saved ? { ...saved } : null
    numericScoreError.value = null
}, { immediate: true })

const isLegacy = computed(() => form.value?.default_rating_mode === 'legacy')

// Só o que mudou. A nota do modo que não está na tela fica como estava
const changes = computed(() => {
    if (!form.value) return {}
    const hiddenScore = isLegacy.value ? 'default_numeric_score' : 'default_legacy_score'
    return Object.fromEntries(Object.entries(form.value)
        .filter(([key, value]) => key !== hiddenScore && key !== 'ignored_track_terms' && value !== settings.value[key]))
})
const hasChanges = computed(() => Object.keys(changes.value).length > 0)

const save = async () => {
    if (!hasChanges.value || settingsStore.isSaving) return
    numericScoreError.value = isLegacy.value ? null : getScoreError(form.value.default_numeric_score)
    if (numericScoreError.value) return
    try {
        await settingsStore.update(changes.value)
        toastSuccess('Preferências salvas.')
    } catch (e) {
        // O 429 já aparece no toast do api_service
        if (e.response?.status !== 429) toastError(e.response?.data?.message || 'Não foi possível salvar.')
    }
}

const FIELD_CLASS = 'w-32 h-10 flex-shrink-0 text-base text-right font-bold rounded px-3 outline-none transition-colors border ' +
    'bg-surfaceLight text-gray-900 focus:ring-1 focus:border-primary focus:ring-primary ' +
    'dark:bg-surfaceDark dark:text-white border-gray-200 dark:border-gray-800'

// - - - Conta - - -

const account = computed(() => settingsStore.account)
const accountError = ref(null)
const nameDraft = ref('')
const nameError = ref(null)
const isSavingName = ref(false)
const isExporting = ref(false)
const isDeleteModalOpen = ref(false)

const isNameChanged = computed(() => nameDraft.value.trim() !== (account.value?.custom_display_name || ''))

const loadAccount = async () => {
    accountError.value = null
    try {
        await settingsStore.loadAccount()
        nameDraft.value = account.value.custom_display_name || ''
    } catch (e) {
        accountError.value = e.response?.data?.message || 'Não foi possível carregar sua conta.'
    }
}

const saveName = async (name) => {
    if (isSavingName.value) return
    isSavingName.value = true
    nameError.value = null
    try {
        await settingsStore.updateDisplayName(name)
        nameDraft.value = account.value.custom_display_name || ''
        toastSuccess('Nome salvo.')
    } catch (e) {
        if (e.response?.status !== 429) nameError.value = e.response?.data?.message || 'Não foi possível salvar o nome.'
    } finally {
        isSavingName.value = false
    }
}

const exportData = async () => {
    if (isExporting.value) return
    isExporting.value = true
    try {
        downloadJson(await settingsStore.exportAccount(), 'escutas-meus-dados.json')
    } catch (e) {
        if (e.response?.status !== 429) toastError('Não foi possível exportar seus dados. Tente de novo.')
    } finally {
        isExporting.value = false
    }
}

// - - - Sair sem salvar - - -

const isLeaveModalOpen = ref(false)
let answerLeave = null

const hasUnsavedChanges = () => hasChanges.value || (!!account.value && isNameChanged.value)

const closeLeaveModal = (shouldLeave) => {
    isLeaveModalOpen.value = false
    answerLeave?.(shouldLeave)
    answerLeave = null
}

onBeforeRouteLeave(() => {
    if (!hasUnsavedChanges()) return
    // Outra navegação com a pergunta aberta: a anterior fica cancelada
    answerLeave?.(false)
    isLeaveModalOpen.value = true
    return new Promise((resolve) => { answerLeave = resolve })
})

// Fechar ou recarregar a aba. Sem token, a sessão acabou (logout, conta excluída ou 401) e não há o que salvar
useEventListener(window, 'beforeunload', (event) => {
    if (hasUnsavedChanges() && localStorage.getItem('escutas_token')) event.preventDefault()
})

onMounted(() => {
    load()
    loadAccount()
})
</script>

<template>
    <div class="max-w-2xl mx-auto px-4 py-10 space-y-10">

        <h1 class="text-3xl font-black tracking-tighter text-gray-900 dark:text-white">Configurações</h1>

        <section class="space-y-5">
            <div>
                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Reviews</h2>
                <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Como uma review nova começa. Dá para mudar em cada uma, e as que já existem ficam como estão.
                </p>
            </div>

            <div v-if="loadError" class="flex flex-wrap items-center gap-3">
                <p class="text-sm text-red-500">{{ loadError }}</p>
                <BaseButton variant="secondary" class="text-sm px-4 py-2" @click="load">Tentar de novo</BaseButton>
            </div>
            <p v-else-if="!form" class="text-sm text-gray-400">Carregando...</p>

            <form v-else novalidate @submit.prevent="save">
                <fieldset :disabled="settingsStore.isSaving" class="space-y-5 min-w-0">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span class="text-sm font-medium text-gray-900 dark:text-white">Modo de nota</span>
                        <div class="w-full sm:w-64">
                            <ReviewModeToggle :model-value="isLegacy"
                                @update:model-value="form.default_rating_mode = $event ? 'legacy' : 'numeric'" />
                        </div>
                    </div>

                    <div v-if="!isLegacy" class="flex items-center justify-between gap-6">
                        <div>
                            <label for="numeric-score" class="text-sm font-medium text-gray-900 dark:text-white">
                                Nota inicial
                            </label>
                            <p class="text-sm text-gray-500 dark:text-gray-400">De 0 a {{ MAX_SCORE }}.</p>
                            <p v-if="numericScoreError" class="text-sm text-red-600 dark:text-red-400" role="alert">
                                {{ numericScoreError }}
                            </p>
                        </div>
                        <input id="numeric-score" v-model.number="form.default_numeric_score" type="number" min="0" :max="MAX_SCORE" step="0.5"
                            :aria-invalid="!!numericScoreError" :class="FIELD_CLASS" @input="numericScoreError = null" />
                    </div>

                    <div v-else class="flex items-center justify-between gap-6">
                        <label for="legacy-score" class="text-sm font-medium text-gray-900 dark:text-white">
                            Nota inicial
                        </label>
                        <select id="legacy-score" v-model="form.default_legacy_score" :class="FIELD_CLASS"
                            class="appearance-none cursor-pointer" style="text-align-last: right;">
                            <option v-for="opt in LEGACY_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                        </select>
                    </div>

                    <div class="space-y-3">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <p id="canonical-label" class="text-sm font-medium text-gray-900 dark:text-white">
                                Só faixas canônicas
                            </p>
                            <div class="w-full sm:w-80" role="group" aria-labelledby="canonical-label">
                                <BaseToggle v-model="form.canonical_tracks_mode" variant="text" :options="canonicalOptions" />
                            </div>
                        </div>
                        <p class="text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
                            {{ CANONICAL_DESCRIPTIONS[form.canonical_tracks_mode] }}
                            Você pode mudar cada uma na review.
                        </p>
                        <ul v-if="form.canonical_tracks_mode !== 'off'" class="flex flex-wrap gap-1.5"
                            aria-label="Termos que desligam uma faixa">
                            <li v-for="term in form.ignored_track_terms" :key="term"
                                class="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300">
                                {{ term }}
                            </li>
                        </ul>
                    </div>

                    <div class="flex items-center justify-between gap-6">
                        <div>
                            <p class="text-sm font-medium text-gray-900 dark:text-white">Começar como privada</p>
                            <p class="text-sm text-gray-500 dark:text-gray-400">Só você vê uma review privada.</p>
                        </div>
                        <BaseToggle variant="switch" aria-label="Começar como privada"
                            v-model="form.default_review_private" />
                    </div>

                    <div class="flex items-center justify-end gap-4">
                        <p v-if="hasChanges" class="text-sm text-gray-500 dark:text-gray-400" role="status">
                            Alterações ainda não salvas.
                        </p>
                        <BaseButton type="submit" :disabled="settingsStore.isSaving || !hasChanges"
                            class="text-sm !text-black disabled:opacity-50 disabled:pointer-events-none">
                            <Loader2 v-if="settingsStore.isSaving" :size="16" class="animate-spin" />
                            Salvar
                        </BaseButton>
                    </div>
                </fieldset>
            </form>
        </section>

        <section class="space-y-5 pt-8 border-t border-gray-200 dark:border-gray-800/50">
            <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Aparência</h2>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">Tema</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Vale só neste navegador.</p>
                </div>
                <div class="w-full sm:w-64">
                    <BaseToggle variant="text" :options="themeOptions" :model-value="preferencesStore.theme"
                        @update:model-value="preferencesStore.theme = $event" />
                </div>
            </div>
        </section>

        <section class="space-y-5 pt-8 border-t border-gray-200 dark:border-gray-800/50">
            <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Conta</h2>

            <div class="flex items-center gap-4">
                <img :src="getUserAvatar(authStore.user)" alt="" class="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                <div class="min-w-0">
                    <p class="font-bold truncate text-gray-900 dark:text-white">{{ getUserName(authStore.user) }}</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        A foto vem do Spotify e é atualizada quando você entra.
                    </p>
                </div>
            </div>

            <div v-if="accountError" class="flex flex-wrap items-center gap-3">
                <p class="text-sm text-red-500">{{ accountError }}</p>
                <BaseButton variant="secondary" class="text-sm px-4 py-2" @click="loadAccount">Tentar de novo</BaseButton>
            </div>
            <form v-else-if="account" class="space-y-2" @submit.prevent="saveName(nameDraft)">
                <p class="text-sm font-medium text-gray-900 dark:text-white">Nome de exibição</p>
                <div class="flex flex-col sm:flex-row gap-3">
                    <BaseInput v-model="nameDraft" :maxlength="NAME_MAX_LENGTH" aria-label="Nome de exibição"
                        :placeholder="account.spotify_display_name || 'Seu nome'" class="flex-1 min-w-0" />
                    <BaseButton type="submit" :disabled="isSavingName || !isNameChanged"
                        class="text-sm !text-black disabled:opacity-50 disabled:pointer-events-none">
                        <Loader2 v-if="isSavingName" :size="16" class="animate-spin" />
                        Salvar
                    </BaseButton>
                </div>
                <p v-if="nameError" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ nameError }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    É o nome que todos veem. Em branco, vale o do Spotify<template v-if="account.spotify_display_name">:
                        {{ account.spotify_display_name }}</template>.
                    <button v-if="account.custom_display_name" type="button" :disabled="isSavingName"
                        class="underline hover:text-gray-900 dark:hover:text-white" @click="saveName(null)">
                        Usar o do Spotify
                    </button>
                </p>
            </form>
            <p v-else class="text-sm text-gray-400">Carregando...</p>

            <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
                <div class="min-w-0">
                    <p class="text-sm font-medium text-gray-900 dark:text-white">Exportar meus dados</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        Um arquivo JSON com reviews, posts, comentários e tudo o que você guardou aqui.
                    </p>
                </div>
                <BaseButton variant="secondary" class="shrink-0 text-sm px-4 py-2 disabled:opacity-50" :disabled="isExporting"
                    @click="exportData">
                    <Loader2 v-if="isExporting" :size="16" class="animate-spin" />
                    <Download v-else :size="16" />
                    {{ isExporting ? 'Exportando...' : 'Exportar' }}
                </BaseButton>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-4">
                <a href="https://www.spotify.com/account/apps/" target="_blank" rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:underline">
                    Gerenciar acesso no Spotify
                    <ExternalLink :size="14" />
                </a>

                <BaseButton variant="danger" class="text-sm px-4 py-2" @click="isLogoutModalOpen = true">
                    <LogOut :size="16" />
                    Sair
                </BaseButton>
            </div>
        </section>

        <section class="space-y-4 pt-8 border-t border-gray-200 dark:border-gray-800/50">
            <h2 class="text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400">Excluir conta</h2>
            <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Apaga sua conta e tudo o que você guardou no Escutas. Não dá para desfazer.
                </p>
                <BaseButton variant="danger" class="shrink-0 text-sm px-4 py-2 disabled:opacity-50" :disabled="!account"
                    @click="isDeleteModalOpen = true">
                    Excluir conta
                </BaseButton>
            </div>
        </section>

        <DeleteAccountModal v-if="isDeleteModalOpen" :confirmation="account.delete_confirmation"
            @close="isDeleteModalOpen = false" />
        <ConfirmModal :is-open="isLeaveModalOpen" title="Sair sem salvar?"
            description="Há alterações nas configurações que ainda não foram salvas. Se você sair agora, elas serão perdidas."
            confirm-label="Sair sem salvar" cancel-label="Continuar editando" variant="danger"
            @close="closeLeaveModal(false)" @confirm="closeLeaveModal(true)" />
        <LogoutModal :is-open="isLogoutModalOpen" @close="isLogoutModalOpen = false" @confirm="authStore.logout()" />
    </div>
</template>
