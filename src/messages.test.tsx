import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Alert } from './components/Alert.js';
import { Combobox } from './components/Combobox.js';
import { DatePicker } from './components/DatePicker.js';
import { NumberInput } from './components/NumberInput.js';
import { Pagination } from './components/Pagination.js';
import { defaultMessages, MessagesProvider, useMessages } from './messages.js';

describe('messages', () => {
  it('keeps the English defaults without a provider', () => {
    render(
      <div>
        <Alert tone="info" onClose={() => {}}>
          Hi
        </Alert>
        <NumberInput label="N" defaultValue={1} />
      </div>,
    );
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Increase' })).toBeInTheDocument();
    expect(useMessagesProbe()).toBe(defaultMessages);
  });

  it('translates built-in labels through the provider, leaving the rest English', async () => {
    const user = userEvent.setup();
    render(
      <MessagesProvider
        messages={{
          dismiss: 'Tutup',
          increase: 'Tambah',
          clearDate: 'Hapus tanggal',
          previousMonth: 'Bulan sebelumnya',
          noMatches: 'Tidak ada hasil.',
          page: (n) => `Halaman ${n}`,
          pagination: 'Paginasi',
        }}
      >
        <Alert tone="info" onClose={() => {}}>
          Hi
        </Alert>
        <NumberInput label="N" defaultValue={1} />
        <DatePicker label="Tanggal" defaultValue="2026-03-10" locale="id-ID" />
        <Combobox label="C" options={[{ value: 'a', label: 'A' }]} />
        <Pagination page={1} totalPages={3} onChange={() => {}} />
      </MessagesProvider>,
    );
    expect(screen.getByRole('button', { name: 'Tutup' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tambah' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hapus tanggal' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Paginasi' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Halaman 2' })).toBeInTheDocument();
    await user.click(screen.getByRole('textbox', { name: 'Tanggal' }));
    expect(screen.getByRole('button', { name: 'Bulan sebelumnya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeInTheDocument();
    await user.type(screen.getByRole('combobox', { name: 'C' }), 'zzz');
    expect(screen.getByText('Tidak ada hasil.')).toBeInTheDocument();
  });

  it('nested providers merge, the inner one winning', () => {
    function Show() {
      const m = useMessages();
      return <p>{`${m.dismiss}|${m.closeDialog}`}</p>;
    }
    render(
      <MessagesProvider messages={{ dismiss: 'A', closeDialog: 'A2' }}>
        <MessagesProvider messages={{ dismiss: 'B' }}>
          <Show />
        </MessagesProvider>
      </MessagesProvider>,
    );
    expect(screen.getByText('B|A2')).toBeInTheDocument();
  });
});

function useMessagesProbe() {
  let seen: unknown;
  function Probe() {
    seen = useMessages();
    return null;
  }
  render(<Probe />);
  return seen;
}
