<script setup>
defineProps(['modelValue', 'label', 'type', 'placeholder', 'maxlength', 'ariaLabel'])
defineEmits(['update:modelValue'])
</script>

<template>
    <div class="flex flex-col gap-1.5">
        <label v-if="label" class="text-sm font-medium ml-2 text-gray-700 dark:text-gray-300">
            {{ label }}
        </label>

        <div class="relative">
            <span v-if="$slots.prefix" class="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none">
                <slot name="prefix"></slot>
            </span>

            <input :type="type || 'text'" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)"
            :placeholder="placeholder" :maxlength="maxlength" :aria-label="ariaLabel" class="w-full py-3 pr-5 rounded-2xl 
             bg-gray-50 border border-transparent 
             text-gray-900 placeholder-gray-400
             focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 
             outline-none transition-all 
             
             dark:bg-gray-800 dark:text-white dark:placeholder-gray-500
             dark:focus:bg-gray-900 dark:focus:border-primary" :class="$slots.prefix ? 'pl-12' : 'pl-5'" />
        </div>
    </div>
</template>