# Headless Date Picker

A Date Picker component built with TypeScript where the core logic is entirely decoupled from the UI framework.

## Architecture

The project is split into two parts:

**The Logic Engine (`src/engine/`)**: Pure TypeScript class with zero dependencies. It can be used with any framework or in a plain HTML page.

**The Implementation (`src/components/DatePicker.vue`)**: Vue 3 wrapper that bridges the Engine's state with Vue's reactivity system using `ref`. No logic lives in the component itself.

### State flow
The Engine is the single source of truth. Vue never mutates the Engine's internal state directly.

### Engine state properties

| Property | Type | Description |
|---|---|---|
| `today` | `Temporal.PlainDate` | Fixed reference to the current date. Used to highlight today in the grid. |
| `currentMonth` | `Temporal.PlainYearMonth` | The month currently visible in the calendar. Updated on navigation. |
| `selectedDate` | `Temporal.PlainDate \| null` | The date chosen by the user. Null if no date has been selected yet. |
| `focusedDate` | `Temporal.PlainDate \| null` | The date currently focused via keyboard navigation. Moves independently of the selected date. |

The component has two reactive refs that mirror the Engine's state:

- `grid`: updated by calling `engine.getCalendarGrid()` after any navigation or selection. Contains the full array of `CalendarDay` objects that Vue renders.
- `selectedDateStr`: a string representation of `selectedDate`, used to format the value displayed in the text input.

## Temporal API: Observations

The `Temporal API` offers a much better way to manage dates than the legacy `Date` object for this use case:

- **`Temporal.PlainDate`** represents a calendar date without time or timezone. With `Date`, you constantly fight timezone offsets that shift days unexpectedly.
- **`Temporal.PlainYearMonth`** maps perfectly the currently visible month in a calendar.
- **Methods are explicit and readable** - `date.add({ days: 7 })` is clearer than `new Date(date.getTime() + 7 * 86400000)`.
- **`Temporal.PlainDate.compare(a, b)`** provides a clearer way to compare dates without converting to timestamps.

## Keyboard Support

| Key | Action |
|-----|--------|
| `Click` / `Focus` on input | Opens the calendar |
| `Escape` | Closes the calendar |
| `Arrow keys` | Move focus between days |
| `Enter` | Select focused day |

## Theming

All visual values are CSS Custom Properties defined in `src/assets/date-picker.css`. You can apply a custom theme by overriding those variables:

```css
:root {
  --dp-primary: #7c3aed;
  --dp-bg: #ffffff;
  --dp-text: #1e293b;
  ...
}
```

## Project Setup

### Requirements

- Node.js v22+
- npm v9+

### Install

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```