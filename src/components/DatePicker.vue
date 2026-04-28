<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { DatePickerEngine } from '../engine/DatePickerEngine'
import type { CalendarGrid } from '../engine/types'

interface Props {
  modelValue?: string | null
  locale?: string
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  locale: 'en-US',
  placeholder: 'Select a date',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
}>()

const engine = new DatePickerEngine({
  locale: props.locale,
})

const isOpen = ref(false)
const grid = ref<CalendarGrid>(engine.getCalendarGrid())
const selectedDateStr = ref<string | null>(engine.getState().selectedDate?.toString() ?? null)
const focusedDateStr = ref<string | null>(engine.getState().focusedDate?.toString() ?? null)
const inputRef = ref<HTMLInputElement | null>(null)
const popoverRef = ref<HTMLDivElement | null>(null)

const inputValue = computed(() => {
  if (!selectedDateStr.value) return ''
  const date = Temporal.PlainDate.from(selectedDateStr.value)
  return new Intl.DateTimeFormat(props.locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date.year, date.month - 1, date.day))
})

const weekDays = (() => {
  // Creates the calendar header
  const baseDate = Temporal.PlainDate.from('2026-01-04') // sunday
  return Array.from({ length: 7 }, (_, i) => {
    const date = baseDate.add({ days: i })
    return new Intl.DateTimeFormat(props.locale, { weekday: 'short' })
      .format(new Date(date.year, date.month - 1, date.day))
  })
})()

// Helpers
function refreshGrid() {
  grid.value = engine.getCalendarGrid()
  focusedDateStr.value = engine.getState().focusedDate?.toString() ?? null
}

function syncSelection() {
  const state = engine.getState()
  selectedDateStr.value = state.selectedDate?.toString() ?? null
  emit('update:modelValue', selectedDateStr.value)
}

// Handlers
function openPopover() {
  isOpen.value = true
  nextTick(() => {
    const focused = popoverRef.value?.querySelector<HTMLButtonElement>('.dp-day--focused')
    focused?.focus()
  })
}

function closePopover() {
  isOpen.value = false
}

function onSelectDay(date: Temporal.PlainDate) {
  engine.selectDate(date)
  syncSelection()
  refreshGrid()
  closePopover()
}

function onPrevMonth() {
  engine.goToPrevMonth()
  refreshGrid()
}

function onNextMonth() {
  engine.goToNextMonth()
  refreshGrid()
}

function onPrevYear() {
  engine.goToPrevYear()
  refreshGrid()
}

function onNextYear() {
  engine.goToNextYear()
  refreshGrid()
}

function onGridKeydown(e: KeyboardEvent) {
  if (!isOpen.value) return

  const keyMap: Record<string, () => void> = {
    ArrowRight: () => engine.moveFocus(1),
    ArrowLeft:  () => engine.moveFocus(-1),
    ArrowDown:  () => engine.moveFocus(7),
    ArrowUp:    () => engine.moveFocus(-7),
    Escape:     () => closePopover(),
    Enter: () => {
      const focused = engine.getState().focusedDate
      if (focused) onSelectDay(focused)
    },
  }

  if (keyMap[e.key]) {
    e.preventDefault()
    keyMap[e.key]()
    refreshGrid()
  }
}

function onClickOutside(e: MouseEvent) {
  const target = e.target as Node
  if (
    popoverRef.value &&
    !popoverRef.value.contains(target) &&
    inputRef.value &&
    !inputRef.value.contains(target)
  ) {
    closePopover()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', onClickOutside)
})
</script>

<template>
  <div class="dp-wrapper">
    <!-- Input -->
    <div class="dp-input-wrapper">
      <input
        ref="inputRef"
        class="dp-input"
        :value="inputValue"
        :placeholder="placeholder"
        readonly
        @click="openPopover"
        @focus="openPopover"
      />
      <span class="dp-input-icon" @click="openPopover">📅</span>
    </div>

    <!-- Popover -->
    <div v-if="isOpen" ref="popoverRef" class="dp-popover">
      <div class="dp-header">
        <button class="dp-nav-btn" @click="onPrevYear" title="Previous year">«</button>
        <span class="dp-header-label">{{ grid.year }}</span>
        <button class="dp-nav-btn" @click="onNextYear" title="Next year">»</button>
      </div>

      <div class="dp-header">
        <button class="dp-nav-btn" @click="onPrevMonth" title="Previous month">‹</button>
        <span class="dp-header-label">{{ grid.monthName }}</span>
        <button class="dp-nav-btn" @click="onNextMonth" title="Next month">›</button>
      </div>

      <div class="dp-weekdays">
        <span v-for="day in weekDays" :key="day" class="dp-weekday">
          {{ day }}
        </span>
      </div>

      <div class="dp-grid" @keydown.stop="onGridKeydown">
        <button
          v-for="(day, index) in grid.days"
          :key="index"
          class="dp-day"
          :class="{
            'dp-day--outside': !day.isCurrentMonth,
            'dp-day--today': day.isToday,
            'dp-day--selected': day.isSelected,
            'dp-day--focused': day.isFocused,
          }"
          @click="onSelectDay(day.date)"
        >
          {{ day.date.day }}
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
.dp-wrapper {
  position: relative;
  display: inline-block;
}

.dp-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: fit-content;
}

.dp-input {
  height: var(--dp-input-height);
  padding: var(--dp-input-padding);
  padding-right: 36px;
  border: 1px solid var(--dp-input-border);
  border-radius: var(--dp-input-radius);
  font-size: var(--dp-font-size-md);
  color: var(--dp-text);
  background: var(--dp-bg);
  cursor: pointer;
  outline: none;
  width: 220px;
}

.dp-input:focus {
  border-color: var(--dp-primary);
}

.dp-input-icon {
  position: absolute;
  right: 10px;
  cursor: pointer;
  font-size: var(--dp-font-size-lg);
}

.dp-popover {
  position: absolute;
  top: calc(var(--dp-input-height) + 6px);
  left: 0;
  width: var(--dp-popover-width);
  background: var(--dp-bg);
  border: 1px solid var(--dp-border);
  border-radius: var(--dp-border-radius);
  box-shadow: var(--dp-shadow);
  padding: var(--dp-popover-padding);
  z-index: 100;
}

.dp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.dp-header-label {
  font-size: var(--dp-font-size-md);
  font-weight: 600;
  color: var(--dp-text);
  text-transform: capitalize;
}

.dp-nav-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--dp-text-muted);
  font-size: var(--dp-font-size-lg);
  padding: 2px 6px;
  border-radius: 4px;
}

.dp-nav-btn:hover {
  background: var(--dp-day-hover-bg);
  color: var(--dp-text);
}

.dp-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 4px;
}

.dp-weekday {
  text-align: center;
  font-size: var(--dp-font-size-sm);
  color: var(--dp-text-muted);
  font-weight: 600;
  text-transform: capitalize;
  padding: 4px 0;
}

.dp-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.dp-day {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  width: 100%;
  border: none;
  background: none;
  border-radius: var(--dp-day-radius);
  font-size: var(--dp-font-size-sm);
  color: var(--dp-text);
  cursor: pointer;
}

.dp-day:hover:not(:disabled) {
  background: var(--dp-day-hover-bg);
}

.dp-day--outside {
  color: var(--dp-text-muted);
}

.dp-day--today {
  border: 2px solid var(--dp-today-border);
  font-weight: 700;
}

.dp-day--selected {
  background: var(--dp-selected-bg);
  color: var(--dp-selected-text);
  font-weight: 700;
}

.dp-day--selected:hover {
  background: var(--dp-primary-hover);
}

.dp-day--focused:not(.dp-day--selected) {
  outline: 2px solid var(--dp-primary);
  outline-offset: -2px;
}
</style>
