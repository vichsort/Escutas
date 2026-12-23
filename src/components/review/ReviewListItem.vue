<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { TIER_CONFIG } from '@/constants/review_constants'
import { Disc, Lock } from 'lucide-vue-next'
import { formatShortDate } from '@/utils/formatters'
import { getUserAvatar, getUserName } from '@/utils/users'
import AuthorLink from '@/components/users/AuthorLink.vue'

const props = defineProps({
  review: {
    type: Object,
    required: true
  },
  viewMode: {
    type: String,
    default: 'grid',
    validator: (v) => ['grid', 'list'].includes(v)
  },
  // Na página do álbum: mostra quem escreveu no lugar do álbum, que é o mesmo em todas
  showAuthor: {
    type: Boolean,
    default: false
  },
  // No feed: o álbum, quem escreveu e um trecho do texto
  showAlbumAndAuthor: {
    type: Boolean,
    default: false
  }
})

const router = useRouter()

const tierStyle = computed(() => TIER_CONFIG[props.review.tier] ?? null)

const handleClick = (event) => {
  // O nome do autor e, no feed, o do álbum têm o próprio link
  if (event.target.closest('a')) return
  router.push({ name: 'review-details', params: { id: props.review.id } })
}
</script>

<template>
  <div
    @click="handleClick"
    class="group relative cursor-pointer transition-all duration-300 bg-surfaceLight dark:bg-surfaceDark hover:bg-gray-50 dark:hover:bg-gray-800"
    :class="[
      viewMode === 'grid'
        ? 'flex flex-col p-4 rounded-xl border border-transparent hover:border-white/10 shadow-sm hover:shadow-md'
        : 'flex flex-row items-center p-3 rounded-lg border border-transparent hover:border-white/10 gap-4'
    ]"
  >
    <img
      v-if="showAuthor"
      :src="getUserAvatar(review.author)"
      :alt="getUserName(review.author)"
      class="w-10 h-10 rounded-full object-cover flex-shrink-0"
    />

    <!-- Capa -->
    <div
      v-else
      class="relative overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0"
      :class="[
        viewMode === 'grid' ? 'w-full aspect-square rounded-lg mb-3' : 'w-14 h-14 rounded-md'
      ]"
    >
      <img
        v-if="review.cover_url"
        :src="review.cover_url"
        :alt="review.album_name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div v-else class="w-full h-full flex items-center justify-center">
        <Disc class="text-gray-400 dark:text-gray-600" :size="32" />
      </div>

      <!-- Tier badge sobre a capa (grid) -->
      <div
        v-if="tierStyle && viewMode === 'grid'"
        class="absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-lg"
        :style="{ backgroundColor: tierStyle.bg, color: tierStyle.text }"
      >
        {{ review.tier }}
      </div>
    </div>

    <!-- Info: quem escreveu -->
    <div v-if="showAuthor" class="flex flex-col flex-1 min-w-0">
      <div class="flex flex-wrap items-center gap-x-2 text-sm min-w-0">
        <AuthorLink :author="review.author" class="font-bold text-gray-900 dark:text-white truncate" />
        <span class="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">{{ formatShortDate(review.created_at) }}</span>
        <span
          v-if="review.is_private"
          class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 flex-shrink-0"
          title="Só você vê esta review, e ela não entra na média da comunidade"
        >
          <Lock :size="12" />
          Privada
        </span>
      </div>
      <p v-if="review.review_text" class="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 break-words">
        {{ review.review_text }}
      </p>
    </div>

    <!-- Info: o álbum -->
    <div v-else class="flex flex-col min-w-0" :class="{ 'flex-1 justify-center': viewMode === 'list' }">
      <h3
        class="font-bold text-gray-900 dark:text-white truncate"
        :class="[viewMode === 'grid' ? 'text-base mb-0.5' : 'text-sm mb-0.5']"
      >
        <RouterLink v-if="showAlbumAndAuthor" :to="{ name: 'album', params: { id: review.spotify_album_id } }"
          class="hover:underline">{{ review.album_name }}</RouterLink>
        <template v-else>{{ review.album_name }}</template>
      </h3>

      <span class="text-sm text-gray-500 dark:text-gray-400 truncate">
        {{ review.artist_name }}
      </span>

      <template v-if="showAlbumAndAuthor">
        <span class="text-xs text-gray-500 dark:text-gray-400 truncate">
          por <AuthorLink :author="review.author" class="font-bold text-gray-900 dark:text-white" />
          · {{ formatShortDate(review.created_at) }}
        </span>
        <p v-if="review.review_text" class="mt-1 text-sm text-gray-600 dark:text-gray-300 line-clamp-2 break-words">
          {{ review.review_text }}
        </p>
      </template>
    </div>

    <!-- Tier + score (list) -->
    <div v-if="viewMode === 'list'" class="ml-auto flex items-center gap-3 pr-2 flex-shrink-0">
      <span
        v-if="tierStyle"
        class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black"
        :style="{ backgroundColor: tierStyle.bg, color: tierStyle.text }"
      >
        {{ review.tier }}
      </span>
      <span class="text-sm font-bold text-primary tabular-nums">
        {{ review.average_score?.toFixed(1) }}
      </span>
    </div>
  </div>
</template>