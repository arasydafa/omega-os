import { Badge, VisuallyHidden } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';


export function VisuallyHiddenPage() {
  return (
    <ComponentPage
      title="VisuallyHidden"
      desc="Content that screen readers announce but sighted users do not see. Use it for context that an icon or layout already gives visually."
      badges={
        <>
          <Badge tone="navy">screen readers</Badge>
          <Badge tone="grey">sr-only</Badge>
        </>
      }
      importCode={`import { VisuallyHidden } from '@omega-os/ui';

<button>
  <Trash2 aria-hidden />
  <VisuallyHidden>Delete project</VisuallyHidden>
</button>`}
      preview={<p className="text-sm text-ot-muted">
          Inspect this paragraph: the next sentence is in the page but invisible.
          <VisuallyHidden>Screen readers hear this sentence.</VisuallyHidden>
        </p>}
      variants={[
        {
          id: 'icon-button',
          title: 'Icon-only control',
          desc: 'Give an icon button a text name without changing how it looks.',
          code: `<button type="button">
  <X size={16} aria-hidden />
  <VisuallyHidden>Close</VisuallyHidden>
</button>`,
          demo: (
            <button type="button" className="grid h-8 w-8 place-items-center rounded-ot-sm border border-ot-border text-ot-text">
              <span aria-hidden>x</span>
              <VisuallyHidden>Close</VisuallyHidden>
            </button>
          ),
        },
      ]}
      propsRows={[
        { name: 'children', type: "ReactNode", defaultValue: "-", desc: "Text for assistive technology." },
        { name: 'as', type: "'span' | 'div' | 'p'", defaultValue: "'span'", desc: "Element to render." },
      ]}
      propsNote="Renders the sr-only utility, so Tailwind must include the library files in content."
      rules={[
        'Prefer visible text. Hide only what is redundant visually.',
        'Do not hide interactive elements: they stay focusable.',
        'Hidden text still counts for search tools and translation, so keep it accurate.',
      ]}
      prev={{ to: '/components/divider', label: 'Divider' }}
      next={{ to: '/components', label: 'Components' }}
    />
  );
}
