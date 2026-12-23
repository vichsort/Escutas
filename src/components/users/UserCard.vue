<script setup>
import BaseEntityCard from '@/components/ui/BaseEntityCard.vue'
import { getUserAvatar, getUserName } from '@/utils/users'

defineProps({
    user: { type: Object, required: true },
    subtitle: { type: String, default: '' },
    isClickable: { type: Boolean, default: true }
})

defineEmits(['click'])
</script>

<template>
    <BaseEntityCard :title="getUserName(user)" :subtitle="subtitle" :is-clickable="isClickable" :image-url="getUserAvatar(user)" :is-round="true"
        @click="$emit('click', user)" />
</template>
