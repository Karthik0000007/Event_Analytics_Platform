import React, { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Send, AlertTriangle } from 'lucide-react';
import EventTable from '../components/EventTable';
import Filters from '../components/Filters';
import Loading from '../components/Loading';
import Toast, { useToast } from '../components/Toast';
import { useApi } from '../hooks/useApi';
import { ApiError, fetchEvents, fetchTypeCounts, sendBadEvent, sendTestEvent } from '../services/api';
import { errorKey, useT } from '../i18n';
import type { AcceptedResponse, EventFilters } from '../types';

const PAGE_SIZE = 25;
// The consumer usually stores an event well within a second. Wait a little, then reload.
const RELOAD_AFTER_MS = 1500;

const Events: React.FC = () => {
  const [filters, setFilters] = useState<EventFilters>({
    limit: PAGE_SIZE,
    offset: 0,
  });
  const [sending, setSending] = useState(false);
  const { toast, show, hide } = useToast();
  const { t, lang } = useT();

  // A translated message when the API sent a known error code, else the API's English text.
  const errorText = (err: unknown) => {
    const key = err instanceof ApiError ? errorKey(err.code) : null;
    return key ? t(key) : (err as Error).message;
  };

  const { data, loading, error, refetch } = useApi(() => fetchEvents(filters), [filters]);

  const { data: typeCounts } = useApi(() => fetchTypeCounts(), []);
  const typeOptions = typeCounts?.map((t) => t.event_type) ?? [];

  const total = data?.total ?? 0;
  const currentPage = Math.floor((filters.offset ?? 0) / PAGE_SIZE) + 1;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const goPage = useCallback((page: number) => {
    setFilters((f) => ({ ...f, offset: (page - 1) * PAGE_SIZE }));
  }, []);

  const send = async (kind: 'good' | 'bad') => {
    setSending(true);
    try {
      const res: AcceptedResponse = kind === 'good' ? await sendTestEvent(lang) : await sendBadEvent();
      const id = res.event_id.slice(0, 8);
      show({ kind: 'success', text: t(kind === 'good' ? 'events.accepted' : 'events.badAccepted', { id }) });
      setTimeout(refetch, RELOAD_AFTER_MS);
    } catch (err) {
      show({ kind: 'error', text: t('events.sendFailed', { message: errorText(err) }) });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header-row">
        <h2 className="page-title">{t('nav.events')}</h2>
        <div className="button-row">
          <button className="btn btn--primary" disabled={sending} onClick={() => send('good')}>
            <Send size={14} /> {t('events.sendTest')}
          </button>
          <button className="btn btn--danger" disabled={sending} onClick={() => send('bad')}>
            <AlertTriangle size={14} /> {t('events.sendBad')}
          </button>
        </div>
      </div>

      <Filters filters={filters} onChange={setFilters} typeOptions={typeOptions} />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="table-info">
            {t('events.showing', { shown: data?.events.length ?? 0, total })}
          </div>
          <EventTable events={data?.events ?? []} />

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn--ghost"
                disabled={currentPage <= 1}
                onClick={() => goPage(currentPage - 1)}
              >
                <ChevronLeft size={16} /> {t('common.prev')}
              </button>
              <span className="pagination-info">
                {t('common.page', { page: currentPage, pages: totalPages })}
              </span>
              <button
                className="btn btn--ghost"
                disabled={currentPage >= totalPages}
                onClick={() => goPage(currentPage + 1)}
              >
                {t('common.next')} <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      <Toast toast={toast} onClose={hide} />
    </div>
  );
};

export default Events;
