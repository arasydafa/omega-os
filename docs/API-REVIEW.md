# API review

Status: closed for 2.0. Every item is either done, or decided and documented below. An independent read of the public API (a fresh reviewer with no context from the authors, checking each claim against the code) found 15 issues. The ones that could be fixed without breaking anyone are done (see CHANGELOG). These remain, because fixing them changes behaviour or types that consumers may rely on. Per `VERSIONING.md` they need a deprecation period or a major release. Each is a decision for the maintainer, not a task.

| # | Item | Breaking? | Suggested path |
|---|------|-----------|----------------|
| 1 | `Switch.onChange(checked)` vs `Checkbox`/`Radio` `onChange(event)` | decided, no change | `onCheckedChange(checked)` exists on Checkbox and Radio. The event form stays because form libraries (react-hook-form `register`) need it. |
| 2, 3 | Most widgets accepted only `className`, no `id`, `data-*`, `aria-*`, ref or handlers | done (refs partly) | Switch and Slider forward ref and attributes to their control; Card, Badge, Alert, EmptyState, Progress, Combobox, MultiSelect, NumberInput, Rating, OtpInput, the pickers, Tabs and Accordion forward attributes to their root; the eight custom form controls take `name`. Still open: refs on the composite controls (they have no single obvious element to point at). |
| 4 | `onSelect` has three shapes | done in 2.0 | The id-based ones now also pass the item as a second argument (Sidebar, SubmenuBar, TreeView, GraphViewer, Treemap, WordCloud). `Heatmap` keeps `onSelect(cell)` (a cell has no id) and menu items keep `onSelect()` (a per-item closure). |
| 5 | Vocabulary: `onSort`/`onFilter` vs `on...Change`; `Accordion` cannot be controlled | done | `onOpenChange` on Modal and Drawer; `Accordion` `value`/`defaultValue`; `onSortChange`/`onFilterChange` added, and `onSort`/`onFilter` removed in 2.0. |
| 6 | `Drawer` lacked Modal's `size`, `initialFocusRef` and `role` (added). Semantic colour is `tone` (Alert, ConfirmDialog), `variant="danger"` (Button), `danger` (menu items); Toast takes the tone as its first argument (`toast.show('success', …)`), so it has no `kind` prop to rename | partly | Drawer done. The remaining spread is a naming choice for a major. |
| 7 | `label` is `ReactNode` on some fields and `string` on others, and invisible on Tabs, Stepper, Sidebar and others | done in 2.0 | The visible-label fields are all `ReactNode`. The invisible ones stay `label` and a consumer `aria-label` now wins. |
| 8 | Controls with an optional `label` and no way to be named without one | done | `aria-label` and `aria-labelledby` reach the focusable element, and fall back to a translatable default name. Not enforced by the type system on purpose: a required union would break every unlabeled use, including inside `Field`. |
| 11 | `TableColumn.key` is `string`, so a typo in a key fails silently | done | Now `Extract<keyof T, string> \| (string & {})`: autocompletes, and other strings still work for `render` columns. A typo cannot be rejected without breaking custom keys. |
| 12 | Navbar, Sidebar and SubmenuBar items were buttons only | done | `href` renders a real link and `onClick` gets the event. `Button` has an anchor mode too (`href`). |
| 13 | Size and tone scales differ | decided, no change | `variant` is a visual style (Button), `tone` a status colour (Alert, Badge, Progress, ConfirmDialog). The tone lists differ because the components differ (Alert has no `grey`). `SegmentedControlSize` and `DrawerSize` are exported. A shared scale would add churn without helping a consumer. |
| 14 | `Combobox.onChange(value: string)` with a nullable `value` | done in 2.0 | `onChange(value: string \| null)` and a `clearable` button. |

Also done from the review: `SortDir` and `LineSeries` exported; default accessible names go through `MessagesProvider`; `Navbar` has `navLabel`; `className` on Modal, Drawer, Dropdown and Tooltip; AGENTS.md radius and theme rules match the code.

Left as they are: refs on the composite controls (no single element to point at); `Spinner` and `Progress` keep English default `label` props (they stay server components, so translate them with the prop).
