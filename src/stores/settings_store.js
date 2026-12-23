import { defineStore } from 'pinia'
import { ref } from 'vue'
import meService from '@/services/me_service'
import { useAuthStore } from '@/stores/auth_store'
import { useDraftsStore } from '@/stores/drafts_store'
import { deleteAllCopies } from '@/utils/post_copies'

// Preferências da conta, guardadas na API. Tema e menu são do navegador: preferences_store.js
export const useSettingsStore = defineStore('settings', () => {
    const settings = ref(null) // nulo: ainda não carregou
    const isSaving = ref(false)

    let pending = null

    // Uma busca só, mesmo com várias telas pedindo; depois de uma falha, tenta de novo
    function ensureLoaded() {
        if (settings.value) return Promise.resolve(settings.value)
        pending ??= meService.getSettings()
            .then(data => (settings.value = data))
            .finally(() => { pending = null })
        return pending
    }

    async function update(changes) {
        isSaving.value = true
        try {
            settings.value = await meService.updateSettings(changes)
        } finally {
            isSaving.value = false
        }
    }

    // - - - Conta - - -

    // { display_name, custom_display_name, spotify_display_name, delete_confirmation }; nulo: não carregou
    const account = ref(null)

    async function loadAccount() {
        account.value = await meService.getAccount()
    }

    // Vazio volta ao nome do Spotify
    async function updateDisplayName(name) {
        account.value = await meService.updateAccount({ custom_display_name: name })
        useAuthStore().updateUser({ display_name: account.value.display_name })
    }

    const exportAccount = () => meService.exportAccount()

    // Sem volta: apaga na API, limpa os rascunhos deste navegador e encerra a sessão
    async function deleteAccount(confirmation) {
        const authStore = useAuthStore()
        const draftsStore = useDraftsStore()
        await meService.deleteAccount(confirmation)
        draftsStore.clearAccountDrafts()
        deleteAllCopies(authStore.user?.id)
        authStore.logout()
    }

    return {
        settings, isSaving, ensureLoaded, update,
        account, loadAccount, updateDisplayName, exportAccount, deleteAccount
    }
})
