import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { useIsMobile } from '../hooks/useIsMobile';
import { physicalStore, onlineStore } from '../../test/storeFixtures';

jest.mock('../hooks/useIsMobile', () => ({ useIsMobile: jest.fn() }));
jest.mock('../config/app', () => ({
  appConfig: jest.requireActual('../config/initiative').getAppConfig('bonusvalore', false),
}));

describe('Bonus Valore catalog', () => {
  beforeEach(() => {
    jest.mocked(useIsMobile).mockReturnValue(false);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [physicalStore, onlineStore] });
  });

  it.each([false, true])('shows the correct copy and online details with mobile=%s', async (mobile) => {
    jest.mocked(useIsMobile).mockReturnValue(mobile);
    render(<MemoryRouter><App /></MemoryRouter>);
    await screen.findByText(physicalStore.franchiseName);
    expect(fetch).toHaveBeenCalledWith(
      '/bonusvalore/lista-punti-vendita/data/pos_export_6b080982eb902584cac87ba1.json',
      { cache: 'no-store' },
    );
    expect(screen.getByRole('heading', { name: 'Cerca un punto vendita' })).toBeVisible();
    expect(screen.getByText(/Puoi usare il tuo Bonus Valore/)).toBeVisible();
    expect(screen.getByText('Hai la Carta Giovani Nazionale?')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Scopri di più' })).toHaveAttribute('href', 'https://io.italia.it');
    expect(screen.getByText(/Il Bonus Valore è realizzato tramite/)).toBeVisible();
    expect(screen.queryByText(/Elettrodomestici|Decoder/i)).not.toBeInTheDocument();
    expect(screen.getByText('Elementi per pagina')).toBeVisible();
    if (mobile) {
      expect(screen.getByText('Via Roma, 10')).toBeVisible();
      expect(screen.getByText('Milano')).toBeVisible();
      expect(screen.getByRole('button', { name: 'Mostra contatti' })).toBeVisible();
    } else {
      expect(screen.getByRole('combobox', { name: 'Nome esercente' })).toBeVisible();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Online' }));
    expect(screen.getByText(onlineStore.franchiseName)).toBeVisible();
    expect(screen.queryByText('URL')).not.toBeInTheDocument();
    expect(screen.queryByText(onlineStore.website!)).not.toBeInTheDocument();
    expect(screen.getByText('Elementi per pagina')).toBeVisible();
    const visit = screen.getByRole('button', { name: 'Visita il sito' });
    if (!mobile) {
      expect(visit).toHaveStyle({
        fontWeight: '700',
        fontSize: '16px',
        lineHeight: '21px',
        letterSpacing: '0.3px',
        color: '#0B3EE3',
      });
    }
    fireEvent.click(visit);
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByRole('link')).toHaveAttribute('href', onlineStore.website);
    expect(dialog.getByRole('button', { name: 'Vai al sito' })).toBeInTheDocument();
  });
});
