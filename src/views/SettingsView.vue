<script setup>
import { computed, onMounted, ref, watch } from 'vue'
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

const save = async (changes) => {
    try {
        await settingsStore.update(changes)
    } catch (e) {
        // O 429 já aparece no toast do api_service
        if (e.response?.status !== 429) toastError(e.response?.data?.message || 'Não foi possível salvar.')
    }
}

// Só grava ao sair do campo ou com Enter, e nunca uma nota inválida
const numericScore = ref('')
const numericScoreError = ref(null)

watch(() => settings.value?.default_numeric_score, (score) => { numericScore.value = score ?? '' }, { immediate: true })

const saveNumericScore = async () => {
    numericScoreError.value = getScoreError(numericScore.value)
    if (numericScoreError.value || numericScore.value === settings.value.default_numeric_score) return
    await save({ default_numeric_score: numericScore.value })
    numericScore.value = settings.value.default_numeric_score // se não gravou, volta ao que vale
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
            <p v-else-if="!settings" class="text-sm text-gray-400">Carregando...</p>

            <!-- Desabilitado enquanto salva: um ajuste por vez -->
            <fieldset v-else :disabled="settingsStore.isSaving" class="space-y-5 min-w-0">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span class="text-sm font-medium text-gray-900 dark:text-white">Modo de nota</span>
                    <div class="w-full sm:w-64">
                        <ReviewModeToggle :model-value="settings.default_rating_mode === 'legacy'"
                            @update:model-value="save({ default_rating_mode: $event ? 'legacy' : 'numeric' })" />
                    </div>
                </div>

                <div class="flex items-center justify-between gap-6">
                    <div>
                        <label for="numeric-score" class="text-sm font-medium text-gray-900 dark:text-white">
                            Nota inicial no numérico
                        </label>
                        <p class="text-sm text-gray-500 dark:text-gray-400">De 0 a {{ MAX_SCORE }}.</p>
                        <p v-if="numericScoreError" class="text-sm text-red-600 dark:text-red-400" role="alert">
                            {{ numericScoreError }}
                        </p>
                    </div>
                    <input id="numeric-score" v-model.number="numericScore" type="number" min="0" :max="MAX_SCORE" step="0.5"
                        :aria-invalid="!!numericScoreError" :class="FIELD_CLASS" @change="saveNumericScore" />
                </div>

                <div class="flex items-center justify-between gap-6">
                    <label for="legacy-score" class="text-sm font-medium text-gray-900 dark:text-white">
                        Nota inicial no legado
                    </label>
                    <select id="legacy-score" :value="settings.default_legacy_score" :class="FIELD_CLASS"
                        class="appearance-none cursor-pointer" style="text-align-last: right;"
                        @change="save({ default_legacy_score: Number($event.target.value) })">
                        <option v-for="opt in LEGACY_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                    </select>
                </div>

                <div class="space-y-3">
                    <div class="flex items-center justify-between gap-6">
                        <div>
                            <p class="text-sm font-medium text-gray-900 dark:text-white">Só faixas canônicas</p>
                            <p class="text-sm text-gray-500 dark:text-gray-400">
                                Já desliga as faixas que têm um destes termos entre parênteses, entre colchetes ou
                                depois de um traço. Você pode religar cada uma na review.
                            </p>
                        </div>
                        <BaseToggle variant="switch" aria-label="Só faixas canônicas"
                            :model-value="settings.auto_ignore_tracks"
                            @update:model-value="save({ auto_ignore_tracks: $event })" />
                    </div>
                    <ul class="flex flex-wrap gap-1.5" :class="{ 'opacity-50': !settings.auto_ignore_tracks }"
                        aria-label="Termos que desligam uma faixa">
                        <li v-for="term in settings.ignored_track_terms" :key="term"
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
                        :model-value="settings.default_review_private"
                        @update:model-value="save({ default_review_private: $event })" />
                </div>
            </fieldset>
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
        <LogoutModal :is-open="isLogoutModalOpen" @close="isLogoutModalOpen = false" @confirm="authStore.logout()" />
    </div>
</template>
