'use client';

import { useState } from 'react';
import { Button, Modal, Switch, Table, Tabs } from '@omega-os/ui';

export function ReportsTable() {
  return <Table columns={[{ key: 'name', header: 'Name' }]} rows={[{ id: '1', name: 'Quarterly' }]} keyOf={(r) => r.id} />;
}

export function Counter() {
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  return (
    <div className="grid gap-3">
      <Button onClick={() => setN(n + 1)}>Clicked {n} times</Button>
      <Switch checked={on} onChange={setOn} label="Notifications" />
      <Tabs tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} defaultValue="a" />
      <Button variant="secondary" onClick={() => setOpen(true)}>Open modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Client modal">Hello from the client.</Modal>
    </div>
  );
}
