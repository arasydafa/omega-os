import { Badge, Stack } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const Box = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-ot-sm bg-navy px-3 py-1.5 text-xs font-bold text-white">{children}</span>
);

export function StackPage() {
  return (
    <ComponentPage
      title="Stack"
      desc="One-direction layout with a gap from the spacing scale. It replaces most hand-written flex and gap classes."
      badges={
        <>
          <Badge tone="navy">column or row</Badge>
          <Badge tone="grey">gap 0 to 8</Badge>
        </>
      }
      importCode={`import { Stack } from '@omega-os/ui';

<Stack gap={3}>
  <Field />
  <Field />
  <Button>Save</Button>
</Stack>`}
      preview={
        <Stack gap={4} className="w-full">
          <Stack direction="row" gap={2} wrap>
            <Box>One</Box>
            <Box>Two</Box>
            <Box>Three</Box>
          </Stack>
          <Stack gap={1}>
            <Box>Column</Box>
            <Box>gap 1</Box>
          </Stack>
        </Stack>
      }
      variants={[
        {
          id: 'row',
          title: 'Row with alignment',
          desc: 'Use direction row, then align and justify. Add wrap so items drop to the next line on a narrow screen.',
          code: `<Stack direction="row" align="center" justify="between" wrap>
  <h3>Title</h3>
  <Button size="sm">Action</Button>
</Stack>`,
          demo: (
            <Stack direction="row" align="center" justify="between" wrap className="w-full">
              <span className="text-sm font-bold">Title</span>
              <Box>Action</Box>
            </Stack>
          ),
        },
        {
          id: 'gaps',
          title: 'Gap steps',
          desc: 'The gap is a step on the spacing scale: 1 is 4px, 2 is 8px, 3 is 12px, 4 is 16px, 6 is 24px, 8 is 32px.',
          code: `<Stack direction="row" gap={6}>...</Stack>`,
          demo: (
            <Stack direction="row" gap={6}>
              <Box>gap 6</Box>
              <Box>24px</Box>
            </Stack>
          ),
        },
        {
          id: 'semantic',
          title: 'Semantic element',
          desc: 'Render a list or a nav instead of a div. Native attributes pass through.',
          code: `<Stack as="ul" gap={2} aria-label="Steps">
  <li>Install</li>
  <li>Configure</li>
</Stack>`,
          demo: (
            <Stack as="ul" gap={1} aria-label="Steps" className="list-disc pl-5 text-sm text-ot-muted">
              <li>Install</li>
              <li>Configure</li>
            </Stack>
          ),
        },
      ]}
      propsRows={[
        { name: 'direction', type: "'column' | 'row'", defaultValue: "'column'", desc: 'Main axis.' },
        { name: 'gap', type: '0 | 1 | 2 | 3 | 4 | 6 | 8', defaultValue: '4', desc: 'Space between children, from the spacing scale.' },
        { name: 'align', type: "'start' | 'center' | 'end' | 'stretch'", defaultValue: "'stretch'", desc: 'Cross-axis alignment.' },
        { name: 'justify', type: "'start' | 'center' | 'end' | 'between'", defaultValue: "'start'", desc: 'Main-axis distribution.' },
        { name: 'wrap', type: 'boolean', defaultValue: 'false', desc: 'Let children wrap onto new lines.' },
        { name: 'as', type: "'div' | 'section' | 'ul' | 'ol' | 'nav' | ...", defaultValue: "'div'", desc: 'Element to render.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Content to lay out.' },
      ]}
      propsNote="Native element attributes pass through, including className and aria props."
      rules={[
        'Use gap on the Stack instead of margins on each child.',
        'Pick a gap by the relationship: smaller for related items, larger between groups.',
        'Use as="ul" or as="nav" when the content is a list or navigation.',
      ]}
      prev={{ to: '/components', label: 'Components' }}
      next={{ to: '/components/container', label: 'Container' }}
    />
  );
}
