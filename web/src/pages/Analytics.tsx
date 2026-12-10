import React, { useState } from 'react';
import { TimelineChart, TypeBarChart, TypePieChart } from '../components/EventChart';
import Loading from '../components/Loading';
import StatsCard from '../components/StatsCard';
import { useApi } from '../hooks/useApi';
import { fetchSummary, fetchTimeline, fetchTypeCounts } from '../services/api';
import { formatNumber } from '../utils/formatters';
import { todayTitle, useT } from '../i18n';
import { Activity, Layers, Clock } from 'lucide-react';

const HOUR_OPTIONS = [6, 12, 24, 48, 168];

const Analytics: React.FC = () => {
  const { t } = useT();
  const hourLabel = (h: number) =>
    h % 24 === 0 && h > 48 ? t('analytics.days', { n: h / 24 }) : t('analytics.hours', { n: h });
  const [hours, setHours] = useState(24);
  const { data: summary, loading: sLoad } = useApi(() => fetchSummary(), []);
  const { data: timeline, loading: tLoad } = useApi(
    () => fetchTimeline(hours),
    [hours],
  );
  const { data: typeCounts, loading: tcLoad } = useApi(
    () => fetchTypeCounts(),
    [],
  );

  if (sLoad && tLoad && tcLoad) return <Loading message={t('analytics.loading')} />;

  return (
    <div className="page">
      <h2 className="page-title">{t('nav.analytics')}</h2>

      {/* ── Summary Cards ────────────────────────────── */}
      <div className="stats-grid">
        <StatsCard
          title={t('stat.total')}
          value={formatNumber(summary?.total_events ?? 0)}
          icon={<Activity size={20} />}
          color="#6366f1"
        />
        <StatsCard
          title={t('stat.distinctTypes')}
          value={summary?.event_types ?? 0}
          icon={<Layers size={20} />}
          color="#22d3ee"
        />
        <StatsCard
          title={todayTitle(t('stat.today'), summary?.timezone)}
          value={formatNumber(summary?.today_events ?? 0)}
          icon={<Clock size={20} />}
          color="#f59e0b"
        />
      </div>

      {/* ── Timeline ─────────────────────────────────── */}
      <div className="card">
        <div className="card-header-row">
          <h3 className="card-title">{t('analytics.volume')}</h3>
          <div className="toggle-group">
            {HOUR_OPTIONS.map((h) => (
              <button
                key={h}
                className={`toggle-btn ${hours === h ? 'toggle-btn--active' : ''}`}
                onClick={() => setHours(h)}
              >
                {hourLabel(h)}
              </button>
            ))}
          </div>
        </div>
        {tLoad ? (
          <Loading />
        ) : timeline && timeline.length > 0 ? (
          <TimelineChart data={timeline} height={350} />
        ) : (
          <div className="empty-state">{t('analytics.noRange')}</div>
        )}
      </div>

      {/* ── Type distribution ────────────────────────── */}
      <div className="chart-grid">
        <div className="card">
          <h3 className="card-title">{t('analytics.distribution')}</h3>
          {tcLoad ? (
            <Loading />
          ) : typeCounts && typeCounts.length > 0 ? (
            <TypePieChart data={typeCounts} height={320} />
          ) : (
            <div className="empty-state">{t('analytics.noTypes')}</div>
          )}
        </div>
        <div className="card">
          <h3 className="card-title">{t('analytics.byType')}</h3>
          {tcLoad ? (
            <Loading />
          ) : typeCounts && typeCounts.length > 0 ? (
            <TypeBarChart data={typeCounts} height={320} />
          ) : (
            <div className="empty-state">{t('analytics.noTypes')}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
