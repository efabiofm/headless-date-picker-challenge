<script setup lang="ts">
import { ref } from 'vue'
import DatePicker from './components/DatePicker.vue'

const selectedValue = ref<string | null>(null)
</script>

<template>
  <div class="container">
    <h2>Date Picker</h2>
    <DatePicker v-model="selectedValue" />
    <p>Selected value: {{ selectedValue ?? 'None' }}</p>
  </div>
</template>

<style>
.container {
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>