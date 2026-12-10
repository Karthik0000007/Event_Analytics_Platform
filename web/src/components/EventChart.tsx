import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import type { TimelinePoint, TypeCount } from '../types';
import { useT } from '../i18n';
import { formatBucket } from '../utils/formatters';
import { groupTopTypes, MAX_SLICE_LABELS, shortLabel, TOP_TYPES } from '../utils/chart';

/* ── Color palette ──────────────────────────────────── */

const COLORS = [
  '#6366f1', '#22d3ee', '#f59e0b', '#ef4444', '#10b981',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#3b82f6',
];

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
};

/* ── Timeline chart ─────────────────────────────────── */

interface TimelineChartProps {
  data: TimelinePoint[];
  height?: number;
}

export const TimelineChart: React.FC<TimelineChartProps> = ({ data, height = 300 }) => {
  const { t, lang } = useT();
  // The API returns one point per hour. Windows longer than a day also show the date.
  const formatted = data.map((d) => ({ ...d, label: formatBucket(d.bucket, lang, data.length > 24) }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      {/* Right margin: the last hour label ("22:00") sits on the edge and would be cut off. */}
      <AreaChart data={formatted} margin={{ top: 5, right: 24, bottom: 5, left: 0 }}>
        <defs>
          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="label" stroke="var(--text-dim)" fontSize={12} />
        <YAxis stroke="var(--text-dim)" fontSize={12} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area
          type="monotone"
          dataKey="count"
          name={t('chart.events')}
          stroke="#6366f1"
          fillOpacity={1}
          fill="url(#colorCount)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

/* ── Type distribution (Pie) ────────────────────────── */

interface TypeChartProps {
  data: TypeCount[];
  height?: number;
}

/** Top types plus "Other". Labels are shortened; the tooltip shows the full name. */
function useGroupedTypes(data: TypeCount[]): TypeCount[] {
  const { t } = useT();
  return groupTopTypes(data, TOP_TYPES, t('chart.other'));
}

export const TypePieChart: React.FC<TypeChartProps> = ({ data, height = 300 }) => {
  const grouped = useGroupedTypes(data);
  // Outside slice labels collide when there are many slices; the legend is enough then.
  const showLabels = grouped.length <= MAX_SLICE_LABELS;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={grouped}
          dataKey="count"
          nameKey="event_type"
          cx="50%"
          cy="45%"
          outerRadius={showLabels ? 90 : 100}
          label={
            showLabels
              ? ({ event_type, percent }) => `${shortLabel(event_type)} (${(percent * 100).toFixed(0)}%)`
              : false
          }
        >
          {grouped.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend formatter={(value: string) => <span title={value}>{shortLabel(value)}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
};

/* ── Type distribution (Bar) ────────────────────────── */

export const TypeBarChart: React.FC<TypeChartProps> = ({ data, height = 300 }) => {
  const { t } = useT();
  const grouped = useGroupedTypes(data);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={grouped} layout="vertical" margin={{ left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis type="number" stroke="var(--text-dim)" fontSize={12} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="event_type"
          stroke="var(--text-dim)"
          fontSize={12}
          width={120}
          tickFormatter={(v: string) => shortLabel(v)}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="count" name={t('chart.events')} radius={[0, 6, 6, 0]}>
          {grouped.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
