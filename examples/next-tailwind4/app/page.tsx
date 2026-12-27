import { Alert, Badge, Button, Card, Container, Stack } from '@omega-os/ui';
import { Counter, ReportsTable } from './counter';

// A server component. Badge, Alert, Card, Button and Stack render on the server. Anything that takes a
// function prop (Table's keyOf, onClick handlers) must be used from a client component, like ./counter.
export default function Page() {
  return (
    <Container>
      <Stack gap={4}>
        <h1 className="text-2xl font-bold">Server rendered</h1>
        <Badge tone="navy">navy</Badge>
        <Alert tone="info" title="Heads up">Rendered on the server with Tailwind 4 classes.</Alert>
        <Card>
          <ReportsTable />
        </Card>
        <Button>Server button</Button>
        <Counter />
      </Stack>
    </Container>
  );
}
