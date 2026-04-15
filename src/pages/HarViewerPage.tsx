import React, { useState, useCallback } from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Alert, Button, Icon } from '@grafana/ui';
import { HarDropZone } from '../components/HarDropZone';
import { HarSummary } from '../components/HarSummary';
import { HarTable } from '../components/HarTable';
import { HarEntryDetail } from '../components/HarEntryDetail';
import { parseHarFile, entriesToRows, computeSummary } from '../utils/harParser';
import { HarEntryRow } from '../types';

export const HarViewerPage: React.FC = () => {
  const styles = useStyles2(getStyles);
  const [rows, setRows] = useState<HarEntryRow[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<HarEntryRow | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleFileLoaded = useCallback((content: string, name: string) => {
    setError(null);
    setSelectedEntry(null);
    setSelectedIndex(null);

    try {
      const harFile = parseHarFile(content);
      const entryRows = entriesToRows(harFile.log.entries);
      setRows(entryRows);
      setFileName(name);
      setIsLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse HAR file');
      setRows([]);
      setFileName('');
      setIsLoaded(false);
    }
  }, []);

  const handleSelectEntry = useCallback((entry: HarEntryRow) => {
    setSelectedEntry(entry);
    setSelectedIndex(entry.index);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedEntry(null);
    setSelectedIndex(null);
  }, []);

  const handleReset = useCallback(() => {
    setRows([]);
    setFileName('');
    setError(null);
    setSelectedEntry(null);
    setSelectedIndex(null);
    setIsLoaded(false);
  }, []);

  const summary = rows.length > 0 ? computeSummary(rows) : null;

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>
          <Icon name="file-alt" className={styles.titleIcon} />
          HAR File Viewer
        </h2>
        {isLoaded && (
          <Button variant="secondary" size="sm" icon="upload" onClick={handleReset}>
            Load Another File
          </Button>
        )}
      </div>

      {error && (
        <Alert title="Error loading HAR file" severity="error">
          {error}
        </Alert>
      )}

      {!isLoaded && <HarDropZone onFileLoaded={handleFileLoaded} />}

      {isLoaded && summary && (
        <div className={styles.content}>
          <HarSummary summary={summary} fileName={fileName} />

          <HarTable rows={rows} onSelectEntry={handleSelectEntry} selectedIndex={selectedIndex} />

          {selectedEntry && <HarEntryDetail row={selectedEntry} onClose={handleCloseDetail} />}
        </div>
      )}
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    padding: theme.spacing(3),
    maxWidth: '1400px',
  }),
  pageHeader: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing(3),
  }),
  pageTitle: css({
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    color: theme.colors.text.primary,
  }),
  titleIcon: css({
    color: theme.colors.text.secondary,
  }),
  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(3),
  }),
});
