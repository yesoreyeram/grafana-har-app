import React, { useMemo, useState } from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Input, Select, Icon, useTheme2 } from '@grafana/ui';
import { HarEntryRow } from '../types';
import { formatBytes, formatDuration, getStatusColor } from '../utils/harParser';

interface HarTableProps {
  rows: HarEntryRow[];
  onSelectEntry: (entry: HarEntryRow) => void;
  selectedIndex: number | null;
}

type SortField = 'index' | 'method' | 'url' | 'status' | 'size' | 'time';
type SortDirection = 'asc' | 'desc';

const METHOD_OPTIONS = [
  { label: 'All Methods', value: '' },
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' },
  { label: 'PATCH', value: 'PATCH' },
  { label: 'OPTIONS', value: 'OPTIONS' },
  { label: 'HEAD', value: 'HEAD' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: '' },
  { label: '2xx Success', value: '2' },
  { label: '3xx Redirect', value: '3' },
  { label: '4xx Client Error', value: '4' },
  { label: '5xx Server Error', value: '5' },
];

export const HarTable: React.FC<HarTableProps> = ({ rows, onSelectEntry, selectedIndex }) => {
  const styles = useStyles2(getStyles);
  const theme = useTheme2();
  const [filterText, setFilterText] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('index');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const filteredAndSorted = useMemo(() => {
    let result = rows;

    // Apply URL filter
    if (filterText) {
      const lower = filterText.toLowerCase();
      result = result.filter((r) => r.url.toLowerCase().includes(lower));
    }

    // Apply method filter
    if (methodFilter) {
      result = result.filter((r) => r.method === methodFilter);
    }

    // Apply status filter
    if (statusFilter) {
      result = result.filter((r) => String(r.status).startsWith(statusFilter));
    }

    // Apply sorting
    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'index':
          cmp = a.index - b.index;
          break;
        case 'method':
          cmp = a.method.localeCompare(b.method);
          break;
        case 'url':
          cmp = a.url.localeCompare(b.url);
          break;
        case 'status':
          cmp = a.status - b.status;
          break;
        case 'size':
          cmp = a.size - b.size;
          break;
        case 'time':
          cmp = a.time - b.time;
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [rows, filterText, methodFilter, statusFilter, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) {
      return null;
    }
    return <Icon name={sortDirection === 'asc' ? 'arrow-up' : 'arrow-down'} size="sm" />;
  };

  const maxTime = useMemo(() => Math.max(...rows.map((r) => r.startOffset + r.time), 1), [rows]);

  return (
    <div className={styles.container}>
      <div className={styles.filters}>
        <div className={styles.filterItem}>
          <Input
            placeholder="Filter by URL..."
            value={filterText}
            onChange={(e) => setFilterText(e.currentTarget.value)}
            prefix={<Icon name="search" />}
          />
        </div>
        <div className={styles.filterItem}>
          <Select
            options={METHOD_OPTIONS}
            value={methodFilter}
            onChange={(v) => setMethodFilter(v.value || '')}
            placeholder="Method"
          />
        </div>
        <div className={styles.filterItem}>
          <Select
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(v) => setStatusFilter(v.value || '')}
            placeholder="Status"
          />
        </div>
        <div className={styles.filterCount}>{filteredAndSorted.length} / {rows.length} requests</div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.thNarrow} onClick={() => handleSort('index')}>
                # <SortIcon field="index" />
              </th>
              <th className={styles.thMethod} onClick={() => handleSort('method')}>
                Method <SortIcon field="method" />
              </th>
              <th className={styles.thUrl} onClick={() => handleSort('url')}>
                URL <SortIcon field="url" />
              </th>
              <th className={styles.thNarrow} onClick={() => handleSort('status')}>
                Status <SortIcon field="status" />
              </th>
              <th className={styles.thNarrow} onClick={() => handleSort('size')}>
                Size <SortIcon field="size" />
              </th>
              <th className={styles.thNarrow} onClick={() => handleSort('time')}>
                Time <SortIcon field="time" />
              </th>
              <th className={styles.thTimeline}>Timeline</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.map((row) => (
              <tr
                key={row.index}
                className={`${styles.row} ${selectedIndex === row.index ? styles.selectedRow : ''}`}
                onClick={() => onSelectEntry(row)}
              >
                <td className={styles.tdNarrow}>{row.index + 1}</td>
                <td className={styles.tdMethod}>
                  <span className={styles.methodBadge}>{row.method}</span>
                </td>
                <td className={styles.tdUrl} title={row.url}>
                  <div className={styles.urlContent}>
                    <span className={styles.hostname}>{row.hostname}</span>
                    <span className={styles.pathname}>{row.pathname}</span>
                  </div>
                </td>
                <td className={styles.tdNarrow}>
                  <span style={{ color: theme.visualization.getColorByName(getStatusColor(row.status)) }}>
                    {row.status}
                  </span>
                </td>
                <td className={styles.tdNarrow}>{formatBytes(row.size)}</td>
                <td className={styles.tdNarrow}>{formatDuration(row.time)}</td>
                <td className={styles.tdTimeline}>
                  <TimelineBar row={row} maxTime={maxTime} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TimelineBar: React.FC<{ row: HarEntryRow; maxTime: number }> = ({ row, maxTime }) => {
  const styles = useStyles2(getTimelineStyles);
  const left = (row.startOffset / maxTime) * 100;
  const width = Math.max((row.time / maxTime) * 100, 0.5);

  const timings = row.timings;
  const totalTiming = Math.max(
    (timings.blocked || 0) +
      (timings.dns || 0) +
      (timings.connect || 0) +
      timings.send +
      timings.wait +
      timings.receive,
    1
  );

  const segments = [
    { key: 'blocked', value: Math.max(0, timings.blocked || 0), color: '#a8a8a8' },
    { key: 'dns', value: Math.max(0, timings.dns || 0), color: '#009688' },
    { key: 'connect', value: Math.max(0, timings.connect || 0), color: '#ff9800' },
    { key: 'send', value: Math.max(0, timings.send), color: '#4caf50' },
    { key: 'wait', value: Math.max(0, timings.wait), color: '#9c27b0' },
    { key: 'receive', value: Math.max(0, timings.receive), color: '#2196f3' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.bar} style={{ left: `${left}%`, width: `${width}%` }}>
        {segments.map(
          (seg) =>
            seg.value > 0 && (
              <div
                key={seg.key}
                className={styles.segment}
                style={{
                  width: `${(seg.value / totalTiming) * 100}%`,
                  backgroundColor: seg.color,
                }}
                title={`${seg.key}: ${formatDuration(seg.value)}`}
              />
            )
        )}
      </div>
    </div>
  );
};

const getTimelineStyles = (theme: GrafanaTheme2) => ({
  container: css({
    position: 'relative',
    height: '16px',
    width: '100%',
    backgroundColor: theme.colors.background.canvas,
    borderRadius: '2px',
  }),
  bar: css({
    position: 'absolute',
    height: '100%',
    display: 'flex',
    borderRadius: '2px',
    overflow: 'hidden',
    minWidth: '2px',
  }),
  segment: css({
    height: '100%',
  }),
});

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
  }),
  filters: css({
    display: 'flex',
    gap: theme.spacing(1),
    alignItems: 'center',
    flexWrap: 'wrap',
  }),
  filterItem: css({
    minWidth: '180px',
  }),
  filterCount: css({
    marginLeft: 'auto',
    color: theme.colors.text.secondary,
    fontSize: theme.typography.bodySmall.fontSize,
    whiteSpace: 'nowrap',
  }),
  tableWrapper: css({
    overflow: 'auto',
    maxHeight: '600px',
    border: `1px solid ${theme.colors.border.weak}`,
    borderRadius: theme.shape.radius.default,
  }),
  table: css({
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: theme.typography.bodySmall.fontSize,
    '& th, & td': {
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      borderBottom: `1px solid ${theme.colors.border.weak}`,
    },
    '& th': {
      position: 'sticky',
      top: 0,
      backgroundColor: theme.colors.background.secondary,
      cursor: 'pointer',
      userSelect: 'none',
      whiteSpace: 'nowrap',
      fontWeight: theme.typography.fontWeightMedium,
      zIndex: 1,
      '&:hover': {
        backgroundColor: theme.colors.action.hover,
      },
    },
  }),
  thNarrow: css({
    width: '80px',
  }),
  thMethod: css({
    width: '80px',
  }),
  thUrl: css({
    minWidth: '300px',
  }),
  thTimeline: css({
    minWidth: '200px',
  }),
  row: css({
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: theme.colors.action.hover,
    },
  }),
  selectedRow: css({
    backgroundColor: theme.colors.action.selected,
    '&:hover': {
      backgroundColor: theme.colors.action.selected,
    },
  }),
  tdNarrow: css({
    whiteSpace: 'nowrap',
    textAlign: 'right',
  }),
  tdMethod: css({
    whiteSpace: 'nowrap',
  }),
  tdUrl: css({
    maxWidth: '400px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  }),
  tdTimeline: css({}),
  urlContent: css({
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  }),
  hostname: css({
    color: theme.colors.text.secondary,
    fontSize: '10px',
    lineHeight: 1.2,
  }),
  pathname: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  methodBadge: css({
    fontWeight: theme.typography.fontWeightBold,
    fontFamily: theme.typography.fontFamilyMonospace,
    fontSize: '11px',
  }),
});
