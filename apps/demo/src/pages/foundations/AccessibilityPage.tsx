import { Badge, Input } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

export function AccessibilityPage() {
  return (
    <ComponentPage
      title="Accessibility"
      desc="Keyboard first, labelled, and calm for people who turn motion off. These behaviors are built in and covered by tests."
      badges={
        <>
          <Badge tone="navy">keyboard</Badge>
          <Badge tone="grey">screen readers</Badge>
          <Badge tone="grey">reduced motion</Badge>
        </>
      }
      importCode={`<Input label="Email" error="Enter a valid email" />`}
      preview={
        <div className="w-full max-w-sm">
          <Input label="Email" placeholder="you@example.com" error="Enter a valid email" />
        </div>
      }
      previewNote="The label is tied to the field and the error sets aria-invalid. Tab into it to see the focus ring."
      variants={[
        {
          id: 'focus',
          title: 'Visible focus',
          desc: 'Fields show the navy focus ring token. Do not remove it. Every control is reachable with Tab in a sensible order.',
          code: `<input className="outline-none focus:shadow-ot-ring" />`,
          demo: <span className="text-sm text-ot-muted">Press Tab on this page and watch the ring.</span>,
        },
        {
          id: 'overlays',
          title: 'Dialogs and overlays',
          desc: 'Modal traps Tab inside the dialog and puts focus back on the trigger when it closes. Escape closes it. A Popover inside a Modal closes first on the first Escape. ConfirmDialog is an alertdialog and starts on Cancel so Enter never destroys by accident.',
          code: `<ConfirmDialog tone="danger" title="Delete project?" ... />`,
          demo: <span className="text-sm text-ot-muted">See Modal, Popover and ConfirmDialog.</span>,
        },
        {
          id: 'labels',
          title: 'Names and status',
          desc: 'Form fields render a real label tied by id. Errors set aria-invalid. Alert uses role alert and Spinner uses role status with a label. Icon-only buttons need an aria-label.',
          code: `<Button aria-label="Close" icon={<X size={16} />} />`,
          demo: <span className="text-sm text-ot-muted">Icon-only controls always get a name.</span>,
        },
        {
          id: 'motion',
          title: 'Reduced motion',
          desc: 'When the system asks for less motion the duration tokens become 0ms, so animations and the theme reveal play instantly.',
          code: `@media (prefers-reduced-motion: reduce) { /* handled in tokens.css */ }`,
          demo: <span className="text-sm text-ot-muted">Nothing to configure.</span>,
        },
      ]}
      propsRows={[
        { name: 'Tab / Shift+Tab', type: 'keyboard', defaultValue: '-', desc: 'Moves through controls. Trapped inside an open Modal.' },
        { name: 'Escape', type: 'keyboard', defaultValue: '-', desc: 'Closes the top overlay and restores focus.' },
        { name: 'Arrow keys, Home, End', type: 'keyboard', defaultValue: '-', desc: 'Move between Tabs and skip disabled ones.' },
        { name: 'aria-invalid', type: 'attribute', defaultValue: '-', desc: 'Set on fields that have an error.' },
      ]}
      propsNote="Behaviors are asserted in the library tests with Testing Library."
      rules={[
        'Every control needs an accessible name. Prefer a visible label.',
        'Do not signal state by color alone. Pair it with an icon or text.',
        'Keep body text contrast at 4.5:1 or better, in both themes.',
      ]}
      prev={{ to: '/foundations/theme-customization', label: 'Theme customization' }}
      next={{ to: '/foundations/localization', label: 'Localization' }}
    />
  );
}
