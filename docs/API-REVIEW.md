# API review (open items)

An independent read of the public API (a fresh reviewer with no context from the authors, checking each claim against the code) found 15 issues. The ones that could be fixed without breaking anyone are done (see CHANGELOG). These remain, because fixing them changes behaviour or types that consumers may rely on. Per `VERSIONING.md` they need a deprecation period or a major release. Each is a decision for the maintainer, not a task.

| # | Item | Breaking? | Suggested path |
|---|------|-----------|----------------|
| 1 | `Switch.onChange(checked)` vs `Checkbox`/`Radio` `onChange(event)` | yes to unify | Done in part: `onCheckedChange` added to Checkbox and Radio. Decide whether to deprecate the event form. |
| 2, 3 | Most widgets accepted only `className`, no `id`, `data-*`, `aria-*`, ref or handlers | done (refs partly) | Switch and Slider forward ref and attributes to their control; Card, Badge, Alert, EmptyState, Progress, Combobox, MultiSelect, NumberInput, Rating, OtpInput, the pickers, Tabs and Accordion forward attributes to their root; the eight custom form controls take `name`. Still open: refs on the composite controls (they have no single obvious element to point at). |
| 4 | `onSelect` has three shapes: no argument (Dropdown, ContextMenu, CommandPalette), an id (Sidebar, SubmenuBar, TreeView, GraphViewer), the object or a label (Heatmap, Treemap, WordCloud) | yes | Pass the id plus the item as a second argument everywhere, documented as one rule. |
| 5 | Vocabulary: `onSort`/`onFilter` vs `on...Change`; `Accordion` cannot be controlled | done | `onOpenChange` on Modal and Drawer; `Accordion` `value`/`defaultValue`; `onSortChange`/`onFilterChange` added with `onSort`/`onFilter` deprecated (kept, to be removed in a major). |
| 6 | `Drawer` lacked Modal's `size`, `initialFocusRef` and `role` (added). Semantic colour is `tone` (Alert, ConfirmDialog), `variant="danger"` (Button), `danger` (menu items); Toast takes the tone as its first argument (`toast.show('success', …)`), so it has no `kind` prop to rename | partly | Drawer done. The remaining spread is a naming choice for a major. |
| 7 | `label` is `ReactNode` on some fields and `string` on others, and invisible (aria-label) on Tabs, Stepper, Sidebar, Carousel, ToggleGroup, SegmentedControl | no to widen | Widen the form fields to `ReactNode`. Document or rename the invisible ones. |
| 8 | Several controls have an optional `label` and no way to be named without one (DatePicker family, Combobox, MultiSelect) | no | Require `label` or `aria-label` through a union type. |
| 11 | `TableColumn.key` is `string`, so a typo in a key fails silently | done | Now `Extract<keyof T, string> \| (string & {})`: autocompletes, and other strings still work for `render` columns. A typo cannot be rejected without breaking custom keys. |
| 12 | Navbar, Sidebar and SubmenuBar items were buttons only | done | `href` renders a real link and `onClick` gets the event. `Button` has an anchor mode too (`href`). |
| 13 | Size and tone scales differ (Button sm/md/lg, CopyButton sm/md, Spinner and Pie take numbers; Badge has 6 tones, Alert 4, Progress 5) | no | Export shared `Size` and `Tone` types and add `size` to the form controls. |
| 14 | `Combobox` takes `value: string \| null` but `onChange(value: string)`: a clear cannot be reported | yes (callback param) | Make `onChange` `(value: string \| null)` in a major. |

Done from the review: `SortDir` and `LineSeries` exported; default accessible names (Tabs, Rating, Slider, CopyButton, Tag remove and add, ConfirmDialog buttons, Pagination Prev and Next) go through `MessagesProvider`; `Navbar` has `navLabel`; `className` on Modal and Drawer; AGENTS.md radius and theme rules now match the code.

Not done from the review: `Spinner` and `Progress` keep English default `label` props (they stay server components, so they cannot read the provider; translate them with the prop). `Tooltip` and `Dropdown` still have no `className`.
