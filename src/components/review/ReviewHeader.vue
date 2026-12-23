<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Pencil, Trash2, Download, Lock, Unlock } from 'lucide-vue-next'
import { formatAlbumDuration, formatDuration, formatShortDate, getReleaseYear } from '@/utils/formatters'
import { getUserAvatar, getUserName } from '@/utils/users'
import ArtistLinks from '@/components/artists/ArtistLinks.vue'
import AuthorLink from '@/components/users/AuthorLink.vue'
import BaseToggle from '@/components/ui/BaseToggle.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import BackButton from '@/components/ui/BackButton.vue'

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
    <div class="flex flex-col gap-4 pb-8 border-b border-line">

        <div class="flex items-center justify-between">
            <BackButton />

            <div v-if="showToolbar && isOwner" class="flex flex-wrap justify-end items-center gap-2">
                <BaseButton variant="secondary" @click="$emit('edit')" size="sm">
                    <Pencil :size="16" />
                    Editar
                </BaseButton>

                <BaseButton variant="ghost" @click="$emit('export')" :disabled="isExporting" size="sm">
                    <Download :size="16" />
                    {{ isExporting ? 'Exportando...' : 'Exportar' }}
                </BaseButton>

                <BaseButton variant="secondary" @click="$emit('toggle-privacy')" size="sm">
                    <Lock v-if="!isPrivate" :size="16" />
                    <Unlock v-else :size="16" />
                    {{ isPrivate ? 'Tornar pública' : 'Tornar privada' }}
                </BaseButton>

                <BaseButton variant="danger" @click="$emit('delete')" size="sm">
                    <Trash2 :size="16" />
                    Deletar
                </BaseButton>
            </div>
        </div>

        <SectionTitle as="span">
            Álbum
        </SectionTitle>

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <PageTitle size="hero">
                <!-- Só na leitura: ao criar ou editar, um clique sem querer tiraria a pessoa da tela -->
                <RouterLink v-if="showToolbar && album?.id" :to="{ name: 'album', params: { id: album.id } }"
                    class="hover:underline">
                    {{ album.name }}
                </RouterLink>
                <template v-else>{{ album?.name }}</template>
            </PageTitle>

            <div v-if="isLegacyMode !== null" class="md:pb-1 flex-shrink-0">
                <BaseToggle variant="text" :options="modeOptions" :model-value="isLegacyMode"
                    @update:model-value="emit('update:isLegacyMode', $event)" />
            </div>
        </div>

        <div class="flex items-center gap-1.5 text-sm font-medium text-ink-soft flex-wrap mt-2">
            <img v-if="album?.cover_url" :src="album.cover_url" class="w-6 h-6 rounded-full object-cover shadow-card mr-1"
                alt="Artist" />

            <ArtistLinks :album="album" link-class="font-bold text-ink" />

            <span class="text-ink-faint mx-1">•</span>
            <!-- Álbum fora do Spotify não tem ano -->
            <template v-if="dateLabel">
                <span>{{ dateLabel }}</span>
                <span class="text-ink-faint mx-1">•</span>
            </template>
            <span>{{ album?.total_tracks || tracks.length }} músicas{{ formattedDuration ? ',' : '' }}</span>
            <span v-if="formattedDuration" class="text-ink-muted font-normal ml-0.5">{{ formattedDuration }}</span>
        </div>

        <div v-if="author" class="flex items-center gap-2 text-sm text-ink-muted">
            <img :src="getUserAvatar(author)" :alt="getUserName(author)" class="w-6 h-6 rounded-full object-cover" />
            <span>Review por <AuthorLink :author="author" class="font-bold text-ink" /></span>
        </div>

    </div>
</template>