import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, type Lang } from '../i18n';
import Dashboard from './Dashboard';

vi.mock('../services/api', () => ({
  fetchSummary: () =>
    Promise.resolve({ total_events: 12, today_events: 5, event_types: 2, top_types: ['購入'], timezone: 'Asia/Tokyo' }),
  fetchEvents: () =>
    Promise.resolve({
      events: [
        {
          event_id: '550e8400-e29b-41d4-a716-446655440000',
          event_type: '購入',
          payload: { 商品: '抹茶ラテ' },
          received_at: '2026-12-09T16:00:00Z', // 01:00 JST
        },
      ],
      total: 1,
      limit: 10,
      offset: 0,
    }),
  fetchTimeline: () => Promise.resolve([{ bucket: '2026-12-09T16:00:00Z', count: 1 }]),
  fetchTypeCounts: () => Promise.resolve([{ event_type: '購入', count: 12 }]),
}));

function renderIn(lang: Lang) {
  return render(
    <I18nProvider initialLang={lang}>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </I18nProvider>,
  );
}

describe('Dashboard', () => {
  it('renders in Japanese with the time zone on the Today card', async () => {
    renderIn('ja');
    expect(await screen.findByText('イベント総数')).toBeTruthy();
    expect(screen.getByText('本日 (JST)')).toBeTruthy();
    expect(screen.getByText('最近のイベント')).toBeTruthy();
    // The event at 01:00 JST is shown with its Japanese date and type.
    expect(screen.getByText('2026/12/10 01:00')).toBeTruthy();
    expect(screen.getAllByText('購入').length).toBeGreaterThan(0);
    expect(document.documentElement.lang).toBe('ja');
  });

  it('renders in English', async () => {
    renderIn('en');
    expect(await screen.findByText('Total Events')).toBeTruthy();
    expect(screen.getByText('Today (JST)')).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
  });
});
