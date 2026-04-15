import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2 } from '@grafana/ui';
import { HarSummaryData } from '../types';
import { formatBytes, formatDuration } from '../utils/harParser';

interface HarSummaryProps {
  summary: HarSummaryData;
  fileName: string;
}

export const HarSummary: React.FC<HarSummaryProps> = ({ summary, fileName }) => {
  const styles = useStyles2(getStyles);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{fileName}</h3>
      </div>
      <div className={styles.statsGrid}>
        <StatCard label="Total Requests" value={String(summary.totalRequests)} />
        <StatCard label="Total Size" value={formatBytes(summary.totalSize)} />
        <StatCard label="Total Time" value={formatDuration(summary.totalTime)} />
        <StatCard label="Domains" value={String(Object.keys(summary.domains).length)} />
      </div>
      <div className={styles.breakdownGrid}>
        <BreakdownCard title="Methods" data={summary.methods} />
        <BreakdownCard title="Status Codes" data={summary.statusCodes} />
        <BreakdownCard title="Content Types" data={summary.mimeTypes} />
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const styles = useStyles2(getStyles);
  return (
    <div className={styles.statCard}>
      <div className={styles.statValue}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
};

const BreakdownCard: React.FC<{ title: string; data: Record<string, number> }> = ({ title, data }) => {
  const styles = useStyles2(getStyles);
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);

  return (
    <div className={styles.breakdownCard}>
      <h5 className={styles.breakdownTitle}>{title}</h5>
      <div className={styles.breakdownList}>
        {entries.map(([key, count]) => (
          <div key={key} className={styles.breakdownItem}>
            <span className={styles.breakdownKey}>{key}</span>
            <span className={styles.breakdownCount}>{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    marginBottom: theme.spacing(2),
  }),
  header: css({
    marginBottom: theme.spacing(2),
  }),
  title: css({
    margin: 0,
    color: theme.colors.text.primary,
  }),
  statsGrid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2),
  }),
  statCard: css({
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.shape.radius.default,
    padding: theme.spacing(2),
    textAlign: 'center',
    border: `1px solid ${theme.colors.border.weak}`,
  }),
  statValue: css({
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.fontWeightBold,
    color: theme.colors.text.primary,
  }),
  statLabel: css({
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing(0.5),
  }),
  breakdownGrid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: theme.spacing(2),
  }),
  breakdownCard: css({
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.shape.radius.default,
    padding: theme.spacing(2),
    border: `1px solid ${theme.colors.border.weak}`,
  }),
  breakdownTitle: css({
    margin: `0 0 ${theme.spacing(1)} 0`,
    color: theme.colors.text.primary,
    fontSize: theme.typography.body.fontSize,
    fontWeight: theme.typography.fontWeightMedium,
  }),
  breakdownList: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
  }),
  breakdownItem: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: `${theme.spacing(0.25)} 0`,
  }),
  breakdownKey: css({
    color: theme.colors.text.primary,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  breakdownCount: css({
    color: theme.colors.text.secondary,
    fontSize: theme.typography.bodySmall.fontSize,
    fontWeight: theme.typography.fontWeightMedium,
    backgroundColor: theme.colors.background.canvas,
    padding: `${theme.spacing(0.25)} ${theme.spacing(1)}`,
    borderRadius: theme.shape.radius.pill,
  }),
});
