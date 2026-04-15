import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, TabsBar, Tab, useTheme2, ClipboardButton } from '@grafana/ui';
import { HarEntryRow } from '../types';
import { formatBytes, formatDuration, getStatusColor } from '../utils/harParser';

interface HarEntryDetailProps {
  row: HarEntryRow;
  onClose: () => void;
}

export const HarEntryDetail: React.FC<HarEntryDetailProps> = ({ row, onClose }) => {
  const styles = useStyles2(getStyles);
  const theme = useTheme2();
  const [activeTab, setActiveTab] = React.useState('general');

  const entry = row.entry;
  const tabs = [
    { label: 'General', value: 'general' },
    { label: 'Request Headers', value: 'requestHeaders' },
    { label: 'Response Headers', value: 'responseHeaders' },
    { label: 'Query Params', value: 'queryParams' },
    { label: 'Request Body', value: 'requestBody' },
    { label: 'Response Body', value: 'responseBody' },
    { label: 'Timings', value: 'timings' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <span className={styles.methodBadge}>{row.method}</span>
          <span
            style={{ color: theme.visualization.getColorByName(getStatusColor(row.status)) }}
            className={styles.statusBadge}
          >
            {row.status} {row.statusText}
          </span>
          <span className={styles.url} title={row.url}>
            {row.url}
          </span>
        </div>
        <button className={styles.closeButton} onClick={onClose} aria-label="Close details">
          ✕
        </button>
      </div>

      <TabsBar>
        {tabs.map((tab) => (
          <Tab key={tab.value} label={tab.label} active={activeTab === tab.value} onChangeTab={() => setActiveTab(tab.value)} />
        ))}
      </TabsBar>

      <div className={styles.tabContent}>
        {activeTab === 'general' && (
          <div className={styles.detailGrid}>
            <DetailRow label="URL" value={row.url} />
            <DetailRow label="Method" value={row.method} />
            <DetailRow label="Status" value={`${row.status} ${row.statusText}`} />
            <DetailRow label="HTTP Version" value={entry.request.httpVersion} />
            <DetailRow label="Server IP" value={entry.serverIPAddress || 'N/A'} />
            <DetailRow label="Response Size" value={formatBytes(row.size)} />
            <DetailRow label="Total Time" value={formatDuration(row.time)} />
            <DetailRow label="Content Type" value={row.mimeType} />
            <DetailRow label="Started" value={row.startedDateTime} />
          </div>
        )}

        {activeTab === 'requestHeaders' && (
          <HeadersTable headers={entry.request.headers} />
        )}

        {activeTab === 'responseHeaders' && (
          <HeadersTable headers={entry.response.headers} />
        )}

        {activeTab === 'queryParams' && (
          <div>
            {entry.request.queryString.length > 0 ? (
              <table className={styles.headersTable}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.request.queryString.map((qs, i) => (
                    <tr key={i}>
                      <td className={styles.headerName}>{qs.name}</td>
                      <td className={styles.headerValue}>{qs.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className={styles.empty}>No query parameters</p>
            )}
          </div>
        )}

        {activeTab === 'requestBody' && (
          <div>
            {entry.request.postData?.text ? (
              <div>
                <div className={styles.bodyMeta}>
                  <span>MIME Type: {entry.request.postData.mimeType}</span>
                  <ClipboardButton getText={() => entry.request.postData?.text || ''} icon="copy">
                    Copy
                  </ClipboardButton>
                </div>
                <pre className={styles.codeBlock}>{formatBody(entry.request.postData.text, entry.request.postData.mimeType)}</pre>
              </div>
            ) : (
              <p className={styles.empty}>No request body</p>
            )}
          </div>
        )}

        {activeTab === 'responseBody' && (
          <div>
            {entry.response.content.text ? (
              <div>
                <div className={styles.bodyMeta}>
                  <span>MIME Type: {entry.response.content.mimeType}</span>
                  <span>Size: {formatBytes(entry.response.content.size)}</span>
                  <ClipboardButton getText={() => entry.response.content.text || ''} icon="copy">
                    Copy
                  </ClipboardButton>
                </div>
                <pre className={styles.codeBlock}>{formatBody(entry.response.content.text, entry.response.content.mimeType)}</pre>
              </div>
            ) : (
              <p className={styles.empty}>No response body available</p>
            )}
          </div>
        )}

        {activeTab === 'timings' && (
          <TimingsView timings={entry.timings} totalTime={row.time} />
        )}
      </div>
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const styles = useStyles2(getStyles);
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value}</span>
    </div>
  );
};

const HeadersTable: React.FC<{ headers: Array<{ name: string; value: string }> }> = ({ headers }) => {
  const styles = useStyles2(getStyles);
  if (headers.length === 0) {
    return <p className={styles.empty}>No headers</p>;
  }
  return (
    <table className={styles.headersTable}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        {headers.map((h, i) => (
          <tr key={i}>
            <td className={styles.headerName}>{h.name}</td>
            <td className={styles.headerValue}>{h.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const TimingsView: React.FC<{ timings: HarEntryRow['timings']; totalTime: number }> = ({ timings, totalTime }) => {
  const styles = useStyles2(getStyles);
  const timingEntries = [
    { label: 'Blocked', value: timings.blocked, color: '#a8a8a8' },
    { label: 'DNS', value: timings.dns, color: '#009688' },
    { label: 'Connect', value: timings.connect, color: '#ff9800' },
    { label: 'SSL', value: timings.ssl, color: '#e91e63' },
    { label: 'Send', value: timings.send, color: '#4caf50' },
    { label: 'Wait (TTFB)', value: timings.wait, color: '#9c27b0' },
    { label: 'Receive', value: timings.receive, color: '#2196f3' },
  ];

  return (
    <div className={styles.timingsContainer}>
      {timingEntries.map((t) => {
        const val = Math.max(0, t.value ?? -1);
        if (t.value === undefined || t.value < 0) {
          return null;
        }
        const pct = totalTime > 0 ? (val / totalTime) * 100 : 0;
        return (
          <div key={t.label} className={styles.timingRow}>
            <span className={styles.timingLabel}>{t.label}</span>
            <div className={styles.timingBarContainer}>
              <div
                className={styles.timingBar}
                style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: t.color }}
              />
            </div>
            <span className={styles.timingValue}>{formatDuration(val)}</span>
          </div>
        );
      })}
      <div className={styles.timingRow}>
        <span className={styles.timingLabel}>
          <strong>Total</strong>
        </span>
        <div className={styles.timingBarContainer} />
        <span className={styles.timingValue}>
          <strong>{formatDuration(totalTime)}</strong>
        </span>
      </div>
    </div>
  );
};

function formatBody(text: string, mimeType: string): string {
  if (mimeType.includes('json')) {
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text;
    }
  }
  return text;
}

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    backgroundColor: theme.colors.background.primary,
    border: `1px solid ${theme.colors.border.weak}`,
    borderRadius: theme.shape.radius.default,
    overflow: 'hidden',
  }),
  header: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(1.5),
    backgroundColor: theme.colors.background.secondary,
    borderBottom: `1px solid ${theme.colors.border.weak}`,
    gap: theme.spacing(1),
  }),
  headerInfo: css({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    overflow: 'hidden',
    flex: 1,
  }),
  methodBadge: css({
    fontWeight: theme.typography.fontWeightBold,
    fontFamily: theme.typography.fontFamilyMonospace,
    padding: `${theme.spacing(0.25)} ${theme.spacing(0.5)}`,
    backgroundColor: theme.colors.background.canvas,
    borderRadius: theme.shape.radius.default,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  statusBadge: css({
    fontWeight: theme.typography.fontWeightBold,
    fontFamily: theme.typography.fontFamilyMonospace,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  url: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: theme.colors.text.secondary,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  closeButton: css({
    background: 'none',
    border: 'none',
    color: theme.colors.text.secondary,
    cursor: 'pointer',
    padding: theme.spacing(0.5),
    fontSize: '16px',
    '&:hover': {
      color: theme.colors.text.primary,
    },
  }),
  tabContent: css({
    padding: theme.spacing(2),
    maxHeight: '400px',
    overflow: 'auto',
  }),
  detailGrid: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
  }),
  detailRow: css({
    display: 'flex',
    gap: theme.spacing(2),
    padding: `${theme.spacing(0.5)} 0`,
    borderBottom: `1px solid ${theme.colors.border.weak}`,
  }),
  detailLabel: css({
    width: '140px',
    flexShrink: 0,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeightMedium,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  detailValue: css({
    color: theme.colors.text.primary,
    wordBreak: 'break-all',
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  headersTable: css({
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: theme.typography.bodySmall.fontSize,
    '& th, & td': {
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      borderBottom: `1px solid ${theme.colors.border.weak}`,
      textAlign: 'left',
    },
    '& th': {
      backgroundColor: theme.colors.background.secondary,
      fontWeight: theme.typography.fontWeightMedium,
    },
  }),
  headerName: css({
    fontWeight: theme.typography.fontWeightMedium,
    fontFamily: theme.typography.fontFamilyMonospace,
    whiteSpace: 'nowrap',
    color: theme.colors.text.primary,
  }),
  headerValue: css({
    wordBreak: 'break-all',
    color: theme.colors.text.secondary,
  }),
  bodyMeta: css({
    display: 'flex',
    gap: theme.spacing(2),
    alignItems: 'center',
    marginBottom: theme.spacing(1),
    color: theme.colors.text.secondary,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
  codeBlock: css({
    backgroundColor: theme.colors.background.canvas,
    padding: theme.spacing(1),
    borderRadius: theme.shape.radius.default,
    overflow: 'auto',
    maxHeight: '300px',
    fontSize: '12px',
    fontFamily: theme.typography.fontFamilyMonospace,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
    margin: 0,
  }),
  empty: css({
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  }),
  timingsContainer: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.75),
  }),
  timingRow: css({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
  }),
  timingLabel: css({
    width: '100px',
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.text.primary,
    flexShrink: 0,
  }),
  timingBarContainer: css({
    flex: 1,
    height: '12px',
    backgroundColor: theme.colors.background.canvas,
    borderRadius: '2px',
    overflow: 'hidden',
  }),
  timingBar: css({
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  }),
  timingValue: css({
    width: '80px',
    textAlign: 'right',
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.text.secondary,
    flexShrink: 0,
  }),
});
