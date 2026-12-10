import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { fetchDeadLetters } from '../services/api';
import type { DeadLetter, DeadLetterListResponse } from '../types';
import { formatDate, truncate } from '../utils/formatters';
import { useT } from '../i18n';

const PAGE_SIZE = 20;
const REFRESH_MS = 3000;

const KindBadge: React.FC<{ kind: string }> = ({ kind }) => {
  const { t } = useT();
  if (kind === 'permanent') return <StatusBadge status="error" label={t('dlq.permanent')} />;
  if (kind === 'transient') return <StatusBadge status="warning" label={t('dlq.transient')} />;
  return <StatusBadge status="info" label={kind || t('dlq.unknown')} />;
};

/**
 * Dead Letter Queue page.
 * Failed messages go to the Kafka topic events.dlq. The dlq-recorder service
 * stores them in Postgres, and this page reads them from GET /v1/dlq.
 * It refreshes every few seconds so new failures appear without a reload.
 */
const DLQ: React.FC = () => {
  const { t } = useT();
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<DeadLetterListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  const load = useCallback(() => {
    fetchDeadLetters(PAGE_SIZE, offset)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((err: Error) => setError(err.message));
  }, [offset]);

  useEffect(() => {
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const total = data?.total ?? 0;
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="page">
      <div className="page-header-row">
        <h2 className="page-title">{t('dlq.title')}</h2>
        <button className="btn btn--ghost" onClick={load} title={t('dlq.refreshNow')}>
          <RefreshCw size={14} /> {t('dlq.refresh')}
        </button>
      </div>

      <p className="dim mb-4">{t('dlq.intro', { seconds: REFRESH_MS / 1000 })}</p>

      {error && <div className="error-banner">{error}</div>}

      {!data && !error ? (
        <Loading />
      ) : total === 0 ? (
        <div className="card empty-state">{t('dlq.empty')}</div>
      ) : (
        <>
          <div className="table-info">
            {t('dlq.showing', { shown: data?.dead_letters.length ?? 0, total })}
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('dlq.failedAt')}</th>
                  <th>{t('dlq.eventKey')}</th>
                  <th>{t('dlq.errorKind')}</th>
                  <th>{t('dlq.message')}</th>
                  <th>{t('dlq.retries')}</th>
                </tr>
              </thead>
              <tbody>
                {data?.dead_letters.map((d) => (
                  <DeadLetterRow
                    key={d.id}
                    d={d}
                    open={openId === d.id}
                    onToggle={() => setOpenId(openId === d.id ? null : d.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="pagination">
              <button className="btn btn--ghost" disabled={page <= 1} onClick={() => setOffset(offset - PAGE_SIZE)}>
                <ChevronLeft size={16} /> {t('common.prev')}
              </button>
              <span className="pagination-info">
                {t('common.page', { page, pages })}
              </span>
              <button className="btn btn--ghost" disabled={page >= pages} onClick={() => setOffset(offset + PAGE_SIZE)}>
                {t('common.next')} <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface RowProps {
  d: DeadLetter;
  open: boolean;
  onToggle: () => void;
}

const DeadLetterRow: React.FC<RowProps> = ({ d, open, onToggle }) => {
  const { t, lang } = useT();
  return (
  <>
    <tr className="data-table-row" onClick={onToggle} title={t('dlq.rowHint')}>
      <td>{formatDate(d.failed_at, lang)}</td>
      <td className="mono">{d.original_key ? truncate(d.original_key, 13) : t('dlq.none')}</td>
      <td><KindBadge kind={d.error_kind} /></td>
      <td className="mono dim" title={d.error_message}>
        {truncate(d.error_message, 70)}
      </td>
      <td>{d.retry_count}</td>
    </tr>
    {open && (
      <tr>
        <td colSpan={5}>
          <div className="dim mb-2">
            {t('dlq.origin', { partition: d.kafka_partition, offset: d.kafka_offset })}
          </div>
          <pre className="json-viewer">{d.original_value || t('dlq.emptyValue')}</pre>
        </td>
      </tr>
    )}
  </>
  );
};

export default DLQ;
