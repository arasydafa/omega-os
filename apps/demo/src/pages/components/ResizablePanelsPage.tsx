import { Badge, ResizablePanels } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const pane = (text: string) => <div className="p-3 text-[13px]">{text}</div>;

export function ResizablePanelsPage() {
  return (
    <ComponentPage
      title="ResizablePanels"
      desc="Two or more panels split by draggable handles. Handles also work from the keyboard."
      badges={
        <>
          <Badge tone="navy">drag or arrow keys</Badge>
          <Badge tone="grey">horizontal and vertical</Badge>
          <Badge tone="grey">min sizes</Badge>
        </>
      }
      importCode={`import { ResizablePanels } from '@omega-os/ui';

<ResizablePanels
  handleLabel="Resize sidebar and editor"
  defaultSizes={[30, 70]}
  panels={[
    { id: 'side', content: <Sidebar />, minSize: 15 },
    { id: 'main', content: <Editor /> },
  ]}
/>`}
      preview={
        <div className="h-[200px]">
          <ResizablePanels
            className="h-full"
            handleLabel="Resize sidebar and editor"
            defaultSizes={[30, 70]}
            panels={[
              { id: 'side', content: pane('Sidebar'), minSize: 15 },
              { id: 'main', content: pane('Editor') },
            ]}
          />
        </div>
      }
      variants={[
        {
          id: 'vertical',
          title: 'Vertical, three panels',
          desc: 'direction="vertical" stacks the panels. Each pair of neighbours gets its own handle.',
          code: `<ResizablePanels direction="vertical" panels={[{ id: 'a', content: … }, { id: 'b', content: … }, { id: 'c', content: … }]} />`,
          demo: (
            <div className="h-[260px]">
              <ResizablePanels
                className="h-full"
                direction="vertical"
                panels={[
                  { id: 'a', content: pane('Header') },
                  { id: 'b', content: pane('Body') },
                  { id: 'c', content: pane('Console') },
                ]}
              />
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'panels', type: '{ id: string; content: ReactNode; minSize?: number }[]', defaultValue: '-', desc: 'Panels in order. minSize is a percent of the container (default 10).' },
        { name: 'direction', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", desc: 'Side by side or stacked.' },
        { name: 'defaultSizes', type: 'number[]', defaultValue: 'equal', desc: 'Initial sizes in percent, one per panel.' },
        { name: 'onSizesChange', type: '(sizes: number[]) => void', defaultValue: '-', desc: 'Fired while dragging or using the keyboard.' },
        { name: 'handleLabel', type: 'string', defaultValue: "'Resize panels'", desc: 'Accessible name of the handles. With three or more panels a number is appended.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the container. Give it a height, e.g. h-full inside a sized parent.' },
      ]}
      doDont={{
        doTitle: 'Give it a size',
        doBody: 'The container fills its parent in the main direction. Set a height (or width) on the parent.',
        dontTitle: 'Hide content',
        dontBody: 'Panels scroll when cramped. Do not rely on resizing as the only way to read something.',
      }}
      a11y={[
        'Each handle is a focusable separator with aria-valuenow, aria-valuemin and aria-valuemax (size of the panel before it, in percent).',
        'Arrow keys move it by 2%, Shift plus an arrow by 10%. Home and End jump to the limits.',
        'Give the handles a descriptive handleLabel.',
      ]}
      rules={[
        'Sizes are percentages, so the layout adapts to the container. Saving the sizes is up to you (onSizesChange).',
        'Panels are uncontrolled: set defaultSizes once, and remount with a key to reset.',
        'Under dir="rtl" the first panel sits on the right and ArrowLeft grows it.',
      ]}
      prev={{ to: '/components/tabs', label: 'Tabs' }}
      next={{ to: '/components/tag', label: 'Tag' }}
    />
  );
}
