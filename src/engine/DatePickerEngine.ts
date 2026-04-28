import type { CalendarDay, CalendarGrid, DatePickerState, DatePickerEngineOptions } from './types'

export class DatePickerEngine {
  private state: DatePickerState
  private locale: string

  constructor(options: DatePickerEngineOptions = {}) {
    const today = Temporal.Now.plainDateISO()

    this.locale = options.locale ?? 'en-US'

    this.state = {
      today,
      selectedDate: null,
      focusedDate: today,
      currentMonth: today.toPlainYearMonth(),
    }
  }

  getState(): Readonly<DatePickerState> {
    return { ...this.state }
  }

  goToNextMonth(): void {
    this.state.currentMonth = this.state.currentMonth.add({ months: 1 })
  }

  goToPrevMonth(): void {
    this.state.currentMonth = this.state.currentMonth.subtract({ months: 1 })
  }

  goToNextYear(): void {
    this.state.currentMonth = this.state.currentMonth.add({ years: 1 })
  }

  goToPrevYear(): void {
    this.state.currentMonth = this.state.currentMonth.subtract({ years: 1 })
  }

  selectDate(date: Temporal.PlainDate): void {
    this.state.selectedDate = date
    this.state.currentMonth = date.toPlainYearMonth()
  }

  clearSelection(): void {
    this.state.selectedDate = null
  }

  getCalendarGrid(): CalendarGrid {
    const { currentMonth, selectedDate, today, focusedDate } = this.state
    const days: CalendarDay[] = []

    const firstDayOfMonth = currentMonth.toPlainDate({ day: 1 })

    // We need sunday index to be 0 instead of 7
    const rawDayOfWeek = firstDayOfMonth.dayOfWeek
    const startOffset = rawDayOfWeek === 7 ? 0 : rawDayOfWeek

    // Previous month days
    for (let i = startOffset; i >= 1; i--) {
      const date = firstDayOfMonth.subtract({ days: i })
      days.push(this.buildDay(date, false, today, selectedDate, focusedDate))
    }

    // Current month days
    for (let d = 1; d <= currentMonth.daysInMonth; d++) {
      const date = currentMonth.toPlainDate({ day: d })
      days.push(this.buildDay(date, true, today, selectedDate, focusedDate))
    }

    // Next month days
    const remaining = days.length % 7 === 0 ? 0 : 7 - (days.length % 7)
    const lastDay = currentMonth.toPlainDate({ day: currentMonth.daysInMonth })
    for (let i = 1; i <= remaining; i++) {
      const date = lastDay.add({ days: i })
      days.push(this.buildDay(date, false, today, selectedDate, focusedDate))
    }

    return {
      days,
      month: currentMonth.month,
      year: currentMonth.year,
      monthName: this.getMonthName(currentMonth),
    }
  }

  setFocusedDate(date: Temporal.PlainDate): void {
    this.state.focusedDate = date
    // If focused day is out of the visible month, navigate automatically
    this.state.currentMonth = date.toPlainYearMonth()
  }

  moveFocus(days: number): void {
    const current = this.state.focusedDate ?? this.state.today
    const next = current.add({ days })
    this.setFocusedDate(next)
  }

  private buildDay(
    date: Temporal.PlainDate,
    isCurrentMonth: boolean,
    today: Temporal.PlainDate,
    selectedDate: Temporal.PlainDate | null,
    focusedDate: Temporal.PlainDate | null,
  ): CalendarDay {
    return {
      date,
      isCurrentMonth,
      isToday: Temporal.PlainDate.compare(date, today) === 0,
      isSelected: selectedDate ? Temporal.PlainDate.compare(date, selectedDate) === 0 : false,
      isFocused: focusedDate ? Temporal.PlainDate.compare(date, focusedDate) === 0 : false,
    }
  }

  private getMonthName(month: Temporal.PlainYearMonth): string {
    return new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric' })
      .format(new Date(month.year, month.month - 1))
  }
}
