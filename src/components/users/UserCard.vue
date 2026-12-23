<script setup>
import BaseEntityCard from '@/components/ui/BaseEntityCard.vue'
import { getUserAvatar, getUserName } from '@/utils/users'

defineProps({
    user: { type: Object, required: true }
})

defineEmits(['click'])
</script>

<template>
    <BaseEntityCard :title="getUserName(user)" :image-url="getUserAvatar(user)" :is-round="true"
        @click="$emit('click', user)" />
</template>
