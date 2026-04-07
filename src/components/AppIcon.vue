<template>
  <span
    class="material-symbols-rounded"
    :style="{ fontSize: size, color: color }"
  >
    {{ name }}
  </span>
</template>

<script setup>
defineProps({
  name: String,
  size: {
    type: String,
    default: '20px'
  },
  color: {
    type: String,
    default: 'inherit'
  }
})
</script>