import { Badge, Container } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const SIZES = [
  { size: 'sm', px: '576px' },
  { size: 'md', px: '768px' },
  { size: 'lg', px: '1024px' },
  { size: 'xl', px: '1280px' },
] as const;

export function ContainerPage() {
  return (
    <ComponentPage
      title="Container"
      desc="Centers content, caps its width, and adds side padding that grows with the screen."
      badges={
        <>
          <Badge tone="navy">sm / md / lg / xl</Badge>
          <Badge tone="grey">responsive padding</Badge>
        </>
      }
      importCode={`import { Container } from '@omega-os/ui';

<Container size="md" as="main">
  <h1>Settings</h1>
</Container>`}
      preview={
        <div className="grid w-full gap-2 rounded-ot-md border border-dashed border-ot-border p-2">
          {SIZES.map((s) => (
            <Container key={s.size} size={s.size} padded={false}>
              <div className="rounded-ot-sm bg-navy px-3 py-1.5 text-xs font-bold text-white">
                {s.size} · max {s.px}
              </div>
            </Container>
          ))}
        </div>
      }
      previewNote="Each bar is a Container. Narrow the window to see them shrink to the available width."
      variants={[
        {
          id: 'page',
          title: 'Page wrapper',
          desc: 'The usual use: one Container per page section, so content lines up at every width.',
          code: `<Container size="lg" as="main">
  <Stack gap={6}>...</Stack>
</Container>`,
          demo: <span className="text-sm text-ot-muted">Pair it with Stack for the vertical rhythm.</span>,
        },
        {
          id: 'nested',
          title: 'Nested, without double padding',
          desc: 'Turn padded off on an inner Container so the padding is not applied twice.',
          code: `<Container size="xl">
  <Container size="md" padded={false}>...</Container>
</Container>`,
          demo: <span className="text-sm text-ot-muted">Only the outer one pads.</span>,
        },
      ]}
      propsRows={[
        { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", defaultValue: "'lg'", desc: 'Max width: 576, 768, 1024, 1280 or none.' },
        { name: 'padded', type: 'boolean', defaultValue: 'true', desc: 'Side padding, 16px growing to 24px from md.' },
        { name: 'as', type: "'div' | 'main' | 'section' | ...", defaultValue: "'div'", desc: 'Element to render.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Page content.' },
      ]}
      propsNote="Native element attributes pass through, including className."
      rules={[
        'Use one Container per section rather than a width on every child.',
        'Never nest two padded Containers.',
        'Use as="main" once per page for the main content.',
      ]}
      prev={{ to: '/components/stack', label: 'Stack' }}
      next={{ to: '/hooks/use-theme', label: 'useTheme' }}
    />
  );
}
