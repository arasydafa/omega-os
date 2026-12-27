import { Badge, MessagesProvider, NumberInput, defaultMessages } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const KEYS = Object.entries(defaultMessages).map(([key, value]) => ({
  key,
  value: typeof value === 'function' ? `${value.toString().replace(/\s+/g, ' ')}` : `'${value}'`,
}));

function KeyTable() {
  return (
    <div tabIndex={0} role="region" aria-label="Message keys" className="max-h-72 w-full overflow-auto rounded-ot-md border border-ot-border">
      <table className="w-full text-start font-mono text-xs">
        <thead className="sticky top-0 bg-ot-surface-2 text-ot-muted">
          <tr>
            <th className="px-3 py-2 font-semibold">key</th>
            <th className="px-3 py-2 font-semibold">default</th>
          </tr>
        </thead>
        <tbody>
          {KEYS.map((k) => (
            <tr key={k.key} className="border-t border-ot-border">
              <td className="px-3 py-1.5 text-ot-text">{k.key}</td>
              <td className="px-3 py-1.5 text-ot-muted">{k.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LocalizationPage() {
  return (
    <ComponentPage
      title="Localization"
      desc="Translate the built-in labels, such as close buttons, month navigation and “No matches”, with one provider."
      badges={
        <>
          <Badge tone="navy">MessagesProvider</Badge>
          <Badge tone="grey">English by default</Badge>
        </>
      }
      importCode={`import { MessagesProvider } from '@omega-os/ui';

<MessagesProvider messages={{ dismiss: 'Tutup', increase: 'Tambah' }}>
  <App />
</MessagesProvider>`}
      preview={
        <MessagesProvider messages={{ increase: 'Tambah', decrease: 'Kurangi' }}>
          <NumberInput label="Jumlah" defaultValue={2} className="w-48" />
        </MessagesProvider>
      }
      variants={[
        {
          id: 'partial',
          title: 'Translate only what you need',
          desc: 'Missing keys stay English. Nested providers merge, and the inner one wins. Entries that carry a value are functions.',
          code: `<MessagesProvider
  messages={{
    page: (n) => \`Halaman \${n}\`,
    noMatches: 'Tidak ada hasil.',
    previousMonth: 'Bulan sebelumnya',
  }}
>`,
          demo: <span className="text-sm text-ot-muted">Open the DatePicker or Pagination page to see the labels.</span>,
        },
        {
          id: 'keys',
          title: 'All keys',
          desc: 'The defaults, read from the library at runtime, so this list is always current.',
          code: `import { defaultMessages } from '@omega-os/ui';`,
          demo: <KeyTable />,
        },
      ]}
      propsRows={[
        { name: 'messages', type: 'Partial<Messages>', defaultValue: '-', desc: 'The entries to change. The rest keep their English default.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Your app, or the part of it to translate.' },
      ]}
      propsNote="Strings you can already pass as props (label, placeholder, title, empty-state text) are not in the provider. DatePicker month and weekday names follow its locale prop."
      rules={[
        'Wrap the app once, near the root. Keep the messages object stable (module scope or useMemo) so the context does not change every render.',
        'Right-to-left: set dir="rtl" on <html> (or any ancestor). Spacing, icons, arrow keys, the carousel, the switch and the resizable handles mirror. Charts, code and log viewers and the OTP digits stay start-to-right on purpose. The side props (Drawer side, Tooltip and Popover position, Table align) keep their physical meaning.',
        'Direction is read from the nearest dir attribute when a key is pressed, so there is no provider to set up.',
        'Chart empty states and some chart legend labels are still English only.',
      ]}
      a11y={[
        'These strings are the accessible names of icon-only buttons and groups, so translate every key you use, not just the visible ones.',
        'Set the lang attribute on the page to match your messages.',
      ]}
      prev={{ to: '/foundations/accessibility', label: 'Accessibility' }}
      next={{ to: '/components/accordion', label: 'Accordion' }}
    />
  );
}
