# Migrating to 2.0

2.0 is a small major: four breaking changes, each with a one-line fix. Everything else in the 1.4 line keeps working. (`@omega-os/ui` had not been published to npm before 2.0, so this guide is for code that tracks the repository.)

## 1. `Table`: `onSort` and `onFilter` are gone

They were deprecated in the 1.x line in favour of the `on...Change` names that every other component uses.

```diff
-<Table onSort={(key, dir) => ...} onFilter={(q) => ...} />
+<Table onSortChange={(key, dir) => ...} onFilterChange={(q) => ...} />
```

## 2. `Combobox`: `onChange` can receive `null`

`Combobox` now has a way to clear (`clearable`), and `onChange` reports it as `null`, the same as `DatePicker` and `TimePicker`. A handler typed `(value: string) => void` no longer type-checks.

```diff
-<Combobox onChange={(value: string) => setFruit(value)} />
+<Combobox onChange={(value: string | null) => setFruit(value)} />
```

Without `clearable` the value is never `null`, so only the type needs updating.

## 3. Visible `label` props accept a `ReactNode`

`Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimePicker`, `OtpInput` and `Slider` took `label?: string`. They now take a `ReactNode`, like `Input` and `NumberInput`. Nothing to change if you pass a string. If you read these types, for example `ComponentProps<typeof Slider>['label']`, expect `ReactNode`.

The accessible name is the label's text. For `Slider` and `OtpInput` it is now linked with `aria-labelledby` instead of copying the string into `aria-label`, so the visible and the announced name cannot drift apart.

## 4. `onSelect` gets the item as a second argument

`Sidebar`, `SubmenuBar`, `TreeView` and `GraphViewer` called `onSelect(id)`; `Treemap` called it with a label and `WordCloud` with a text. They now also pass the item as a second argument. A handler that takes only the first argument keeps working at runtime and in types. It breaks only code that asserts the exact argument list, for example `expect(fn).toHaveBeenCalledWith('id')` in a test: use `toHaveBeenCalledWith('id', expect.anything())`.

| Component | Call |
|-----------|------|
| `Sidebar`, `SubmenuBar`, `TreeView`, `GraphViewer` | `onSelect(id, item)` |
| `Treemap` | `onSelect(label, datum)` |
| `WordCloud` | `onSelect(text, word)` |
| `Heatmap` | `onSelect(cell)` (unchanged: a cell has no id) |
| `Dropdown`, `ContextMenu`, `CommandPalette` items | `onSelect()` (unchanged: a per-item closure) |

## What did not change, on purpose

- `Button variant="danger"`, `Alert tone`, `ConfirmDialog tone` and the menu `danger` flag keep their names. `variant` is a visual style, `tone` is a status colour, and renaming them would be churn.
- Invisible `label` props on `Tabs`, `Stepper`, `ToggleGroup` and similar stay. They are the accessible name; pass `aria-label` instead if you prefer, and it wins.
- `Switch.onChange(checked)` versus the event on `Checkbox` and `Radio`. Use `onCheckedChange(checked)` on `Checkbox` and `Radio` when you want the same shape.
