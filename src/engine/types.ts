export interface CalendarDay {
  date: Temporal.PlainDate
  isCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  isFocused: boolean
}

export interface CalendarGrid {
  days: CalendarDay[]
  month: number
  year: number
  monthName: string
}

export interface DatePickerState {
  currentMonth: Temporal.PlainYearMonth
  selectedDate: Temporal.PlainDate | null
  focusedDate: Temporal.PlainDate | null
  today: Temporal.PlainDate
}

export interface DatePickerEngineOptions {
  initialDate?: Temporal.PlainDate
  locale?: string
}
