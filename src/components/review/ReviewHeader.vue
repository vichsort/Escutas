<script setup>
import { computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { ChevronLeft, Pencil, Trash2, Download, Lock, Unlock } from 'lucide-vue-next'
import { formatAlbumDuration, formatDuration, formatShortDate, getReleaseYear } from '@/utils/formatters'
import { getUserAvatar, getUserName } from '@/utils/users'
import { useAuthStore } from '@/stores/auth_store'
import AuthorLink from '@/components/users/AuthorLink.vue'
import BaseToggle from '@/components/ui/BaseToggle.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const authStore = useAuthStore()

const props = defineProps({
    album: { type: Object, required: true },
    // Na tela de leitura: data em que o álbum foi ouvido, no lugar do ano de lançamento
    listenedAt: { type: String, default: null },
    // Na tela de leitura: quem escreveu a review
    author: { type: Object, default: null },
    tracks: { type: Array, default: () => [] },
    // Sem valor (tela de leitura), o seletor de modo não aparece
    isLegacyMode: { type: Boolean, default: null },
    showToolbar: { type: Boolean, default: false },
    isOwner: { type: Boolean, default: false },
    isExporting: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false }
})

const emit = defineEmits(['update:isLegacyMode', 'edit', 'delete', 'export', 'toggle-privacy'])

const router = useRouter()

// Vazio quando a duração não é conhecida
const formattedDuration = computed(() => {
    if (props.album?.total_duration_ms) return formatDuration(props.album.total_duration_ms)
    return props.tracks.some(t => t.duration_ms) ? formatAlbumDuration(props.tracks) : ''
})
const dateLabel = computed(() => props.listenedAt
    ? `Ouvido em ${formatShortDate(props.listenedAt)}`
    : getReleaseYear(props.album?.release_date)
)

const modeOptions = [
    { label: 'Numérico', value: false },
    { label: 'Legado', value: true }
]
</script>

<template>
    <div class="flex flex-col gap-4 pb-8 border-b border-gray-200 dark:border-gray-800/50">

        <div class="flex items-center justify-between">
            <button @click="router.back()"
                class="flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors -ml-1">
                <ChevronLeft :size="18" />
                Voltar
            </button>

            <div v-if="showToolbar && isOwner" class="flex flex-wrap justify-end items-center gap-2">
                <BaseButton variant="secondary" @click="$emit('edit')" class="text-sm px-4 py-2">
                    <Pencil :size="16" />
                    Editar
                </BaseButton>

                <BaseButton variant="ghost" @click="$emit('export')" :disabled="isExporting" class="text-sm px-4 py-2">
                    <Download :size="16" />
                    {{ isExporting ? 'Exportando...' : 'Exportar' }}
                </BaseButton>

                <BaseButton variant="secondary" @click="$emit('toggle-privacy')" class="text-sm px-4 py-2">
                    <Lock v-if="!isPrivate" :size="16" />
                    <Unlock v-else :size="16" />
                    {{ isPrivate ? 'Pública' : 'Privada' }}
                </BaseButton>

                <BaseButton variant="danger" @click="$emit('delete')" class="text-sm px-4 py-2">
                    <Trash2 :size="16" />
                    Deletar
                </BaseButton>
            </div>
        </div>

        <span class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Álbum
        </span>

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1
                class="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tighter leading-none">
                <!-- Só na leitura: ao criar ou editar, um clique sem querer tiraria a pessoa da tela -->
                <RouterLink v-if="showToolbar && album?.id" :to="{ name: 'album', params: { id: album.id } }"
                    class="hover:underline">
                    {{ album.name }}
                </RouterLink>
                <template v-else>{{ album?.name }}</template>
            </h1>

            <div v-if="isLegacyMode !== null" class="md:pb-1 flex-shrink-0">
                <BaseToggle variant="text" :options="modeOptions" :model-value="isLegacyMode"
                    @update:model-value="emit('update:isLegacyMode', $event)" />
            </div>
        </div>

        <div class="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 flex-wrap mt-2">
            <img v-if="album?.cover_url" :src="album.cover_url" class="w-6 h-6 rounded-full object-cover shadow-sm mr-1"
                alt="Artist" />

            <!-- A página do artista exige login: para o visitante, o nome é só texto -->
            <RouterLink
                v-if="album?.spotify_artist_id && authStore.isAuthenticated"
                :to="{ name: 'artist', params: { id: album.spotify_artist_id } }"
                class="font-bold text-gray-900 dark:text-white hover:underline transition-colors"
            >
                {{ album?.artist }}
            </RouterLink>
            <span v-else class="font-bold text-gray-900 dark:text-white">
                {{ album?.artist }}
            </span>

            <span class="text-gray-400 dark:text-gray-600 mx-1">•</span>
            <span>{{ dateLabel }}</span>
            <span class="text-gray-400 dark:text-gray-600 mx-1">•</span>
            <span>{{ album?.total_tracks || tracks.length }} músicas{{ formattedDuration ? ',' : '' }}</span>
            <span v-if="formattedDuration" class="text-gray-500 dark:text-gray-400 font-normal ml-0.5">{{ formattedDuration }}</span>
        </div>

        <div v-if="author" class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <img :src="getUserAvatar(author)" :alt="getUserName(author)" class="w-6 h-6 rounded-full object-cover" />
            <span>Review por <AuthorLink :author="author" class="font-bold text-gray-900 dark:text-white" /></span>
        </div>

    </div>
</template>