import { useState } from 'react';
import { Badge, Button, ConfirmDialog } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function DangerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
        tone="danger"
        title="Delete project?"
        confirmLabel="Delete"
      >
        This removes the project and its 14 reports. It cannot be undone.
      </ConfirmDialog>
    </>
  );
}

function AsyncDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Publish report
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 1500));
          setOpen(false);
        }}
        title="Publish report?"
        confirmLabel="Publish"
      >
        Everyone with the link can read it. The dialog stays open with a spinner until the request finishes.
      </ConfirmDialog>
    </>
  );
}

export function ConfirmDialogPage() {
  return (
    <ComponentPage
      title="ConfirmDialog"
      desc="Ask before an action that is hard to undo. Built on Modal, focus starts on Cancel, async confirms show a spinner."
      badges={
        <>
          <Badge tone="navy">alertdialog</Badge>
          <Badge tone="danger">destructive</Badge>
          <Badge tone="grey">async</Badge>
        </>
      }
      importCode={`import { ConfirmDialog } from '@omega-os/ui';

<ConfirmDialog
  open={open}
  onClose={() => setOpen(false)}
  onConfirm={deleteProject}
  tone="danger"
  title="Delete project?"
  confirmLabel="Delete"
>
  This removes the project and its reports. It cannot be undone.
</ConfirmDialog>`}
      preview={<DangerDemo />}
      variants={[
        {
          id: 'async',
          title: 'Async confirm',
          desc: 'Return a promise from onConfirm. The confirm button shows a spinner and the dialog cannot be dismissed until it settles.',
          code: `<ConfirmDialog
  open={open}
  onClose={close}
  onConfirm={async () => {
    await publish();
    close();
  }}
  title="Publish report?"
  confirmLabel="Publish"
>
  Everyone with the link can read it.
</ConfirmDialog>`,
          demo: <AsyncDemo />,
        },
      ]}
      propsRows={[
        { name: 'open', type: 'boolean', defaultValue: '-', desc: 'Controls visibility.' },
        { name: 'onClose', type: '() => void', defaultValue: '-', desc: 'Cancel, ESC, overlay click. Ignored while an async confirm runs.' },
        { name: 'onConfirm', type: '() => void | Promise<void>', defaultValue: '-', desc: 'Runs on confirm. A returned promise drives the loading state. You decide when to close.' },
        { name: 'title', type: 'ReactNode', defaultValue: '-', desc: 'Question as a short sentence ending in a question mark.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Consequence in plain words, including whether it can be undone.' },
        { name: 'confirmLabel', type: 'string', defaultValue: "'Confirm'", desc: 'Name the action: Delete, Publish, Discard. Avoid Yes and OK.' },
        { name: 'cancelLabel', type: 'string', defaultValue: "'Cancel'", desc: 'Dismiss label.' },
        { name: 'tone', type: "'primary' | 'danger'", defaultValue: "'primary'", desc: 'Danger uses maroon and is for destructive actions only.' },
        { name: 'icon', type: 'ReactNode', defaultValue: 'trash-2 / triangle-alert', desc: 'Leading title icon. Lucide only.' },
      ]}
      doDont={{
        doTitle: 'Name the action',
        doBody: 'Use a verb that matches the title: Delete project, Publish report.',
        dontTitle: 'Generic answers',
        dontBody: 'Yes and OK force the reader to re-read the question. Never confirm by default on Enter.',
      }}
      a11y={[
        'Announced as an alert dialog with the title as its name.',
        'Initial focus is Cancel so a stray Enter does not confirm.',
        'Focus is trapped, ESC cancels, and focus returns to the opener on close.',
      ]}
      rules={[
        'Use only for destructive or hard-to-reverse actions. Reversible actions get an undo toast instead.',
        'Danger tone pairs with a specific confirm label, never a bare Confirm.',
        'Anything with form fields is a Modal, not a ConfirmDialog.',
      ]}
      prev={{ to: '/components/command-palette', label: 'CommandPalette' }}
      next={{ to: '/components/copy-button', label: 'CopyButton' }}
    />
  );
}
