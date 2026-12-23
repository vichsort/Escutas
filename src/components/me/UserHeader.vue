<script setup>
import { computed } from 'vue'
import StreakBadge from '@/components/me/StreakBadge.vue'
import RankBadge from '@/components/me/RankBadge.vue'
import { getMonthYear } from '@/utils/formatters'
import { getUserAvatar, getUserName } from '@/utils/users'
import PageTitle from '@/components/ui/PageTitle.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'

const props = defineProps({
    profile: { type: Object, required: true },
    ranks: { type: Object, default: () => ({}) },
    isOwner: { type: Boolean, default: true }
})

const rankList = computed(() => Object.values(props.ranks))

const joinedYear = computed(() => {
    if (!props.profile.joined_at) return null
    return getMonthYear(props.profile.joined_at).year
})
</script>

<template>
    <div class="flex flex-col gap-4 pb-8 border-b border-line">

        <SectionTitle as="span">
            {{ isOwner ? 'Meu Perfil' : 'Perfil' }}
        </SectionTitle>

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">

            <!-- Esquerda: foto + nome + streak -->
            <div class="flex items-center gap-5">
                <img :src="getUserAvatar(profile)" :alt="getUserName(profile)"
                    class="w-16 h-16 rounded-full object-cover shadow-raised flex-shrink-0" />
                <div class="flex flex-col gap-1.5">
                    <PageTitle size="hero">
                        {{ getUserName(profile) }}
                    </PageTitle>
                    <div class="flex items-center gap-2">
                        <StreakBadge v-if="profile.current_streak > 0" :streak="profile.current_streak" />
                        <span v-if="joinedYear" class="text-xs text-ink-faint">
                            desde {{ joinedYear }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Direita: badges -->
            <div v-if="rankList.length" class="flex flex-wrap gap-2 md:pb-1">
                <RankBadge v-for="label in rankList" :key="label" :label="label" />
            </div>

        </div>

    </div>
</template>