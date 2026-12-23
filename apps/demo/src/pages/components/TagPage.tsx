import { useState } from 'react';
import { Badge, Tag, TagInput } from '@omega-os/ui';
import { Bookmark } from 'lucide-react';
import { ComponentPage } from '../ComponentPage.js';

function InputDemo({ max, error }: { max?: number; error?: string }) {
  const [tags, setTags] = useState(['design', 'tokens']);
  return (
    <div className="w-full max-w-md">
      <TagInput
        label="Topics"
        value={tags}
        onChange={setTags}
        max={max}
        error={error && tags.length < 3 ? error : undefined}
        helper={max ? `Up to ${max} tags.` : 'Press Enter or comma to add. Backspace removes the last.'}
      />
    </div>
  );
}

export function TagPage() {
  const [chips, setChips] = useState(['Active', 'Pinned', 'Reviewed']);
  return (
    <ComponentPage
      title="Tag"
      desc="Removable pill for filters and labels, plus TagInput for entering several values in one field."
      badges={
        <>
          <Badge tone="navy">removable</Badge>
          <Badge tone="grey">TagInput</Badge>
          <Badge tone="grey">keyboard</Badge>
        </>
      }
      importCode={`import { Tag, TagInput } from '@omega-os/ui';

<Tag onRemove={() => remove('Active')}>Active</Tag>

<TagInput label="Topics" value={tags} onChange={setTags} />`}
      preview={<InputDemo />}
      variants={[
        {
          id: 'tag',
          title: 'Tag',
          desc: 'Same tones as Badge. Add onRemove to show the remove button.',
          code: `<Tag tone="info" onRemove={() => {}}>Active</Tag>
<Tag icon={<Bookmark size={12} />}>Pinned</Tag>`,
          demo: (
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <Tag key={c} tone="info" onRemove={() => setChips((v) => v.filter((x) => x !== c))}>
                  {c}
                </Tag>
              ))}
              <Tag icon={<Bookmark size={12} />}>Static</Tag>
            </div>
          ),
        },
        {
          id: 'max',
          title: 'Limit',
          desc: 'max stops adding once reached. Existing tags can still be removed.',
          code: `<TagInput label="Topics" value={tags} onChange={setTags} max={3} />`,
          demo: <InputDemo max={3} />,
        },
        {
          id: 'error',
          title: 'Error',
          desc: 'Error text replaces the helper and turns the border maroon.',
          code: `<TagInput label="Topics" value={tags} onChange={setTags} error="Add at least three topics." />`,
          demo: <InputDemo error="Add at least three topics." />,
        },
      ]}
      propsRows={[
        { name: 'tone', type: "'navy' | 'grey' | 'info' | 'warning' | 'success' | 'danger'", defaultValue: "'grey'", desc: 'Tag color, same as Badge.' },
        { name: 'icon', type: 'ReactNode', defaultValue: '-', desc: 'Leading 12px icon.' },
        { name: 'onRemove', type: '() => void', defaultValue: '-', desc: 'Shows the remove button when set.' },
        { name: 'removeLabel', type: 'string', defaultValue: "'Remove <text>'", desc: 'Accessible name of the remove button for non-string children.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Tag text.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes.' },
        { name: 'value', type: 'string[]', defaultValue: '-', desc: 'TagInput: current tags. Controlled.' },
        { name: 'onChange', type: '(value: string[]) => void', defaultValue: '-', desc: 'TagInput: fired on add and remove.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'TagInput: field label.' },
        { name: 'helper', type: 'ReactNode', defaultValue: '-', desc: 'TagInput: muted help text. Hidden when error is set.' },
        { name: 'error', type: 'ReactNode', defaultValue: '-', desc: 'TagInput: error text.' },
        { name: 'placeholder', type: 'string', defaultValue: "'Add a tag'", desc: 'TagInput: shown while empty.' },
        { name: 'max', type: 'number', defaultValue: '-', desc: 'TagInput: maximum tag count.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'TagInput: disables input and removal.' },
      ]}
      propsNote="Tag and TagInput share this page. Rows marked TagInput apply to TagInput only."
      a11y={[
        'Each remove button is named "Remove <tag>".',
        'TagInput labels, helper and error are tied to the input with aria-describedby.',
        'Enter or comma adds, Backspace on an empty field removes the last tag, pasted comma lists are split.',
      ]}
      rules={[
        'Tags are values the user controls. Read-only status is Badge.',
        'Trim, skip empties and ignore duplicates, which TagInput already does.',
        'Keep tag text short. Long text belongs in a field, not a pill.',
      ]}
      prev={{ to: '/components/tabs', label: 'Tabs' }}
      next={{ to: '/components/timeline', label: 'Timeline' }}
    />
  );
}
