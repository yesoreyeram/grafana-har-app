import React, { useCallback, useState, useRef } from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Icon } from '@grafana/ui';

interface HarDropZoneProps {
  onFileLoaded: (content: string, fileName: string) => void;
}

export const HarDropZone: React.FC<HarDropZoneProps> = ({ onFileLoaded }) => {
  const styles = useStyles2(getStyles);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result;
        if (typeof content === 'string') {
          onFileLoaded(content, file.name);
        }
      };
      reader.readAsText(file);
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  return (
    <div
      className={`${styles.dropZone} ${isDragging ? styles.dropZoneActive : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".har,application/json"
        className={styles.hiddenInput}
        onChange={handleFileInput}
      />
      <div className={styles.content}>
        <Icon name="upload" size="xxxl" className={styles.icon} />
        <h4 className={styles.title}>Drop HAR file here or click to upload</h4>
        <p className={styles.subtitle}>Supports .har and .json files</p>
      </div>
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  dropZone: css({
    border: `2px dashed ${theme.colors.border.medium}`,
    borderRadius: theme.shape.radius.default,
    padding: theme.spacing(6),
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: theme.colors.background.secondary,
    '&:hover': {
      borderColor: theme.colors.primary.border,
      backgroundColor: theme.colors.action.hover,
    },
  }),
  dropZoneActive: css({
    borderColor: theme.colors.primary.main,
    backgroundColor: theme.colors.action.selected,
  }),
  hiddenInput: css({
    display: 'none',
  }),
  content: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.spacing(1),
  }),
  icon: css({
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing(1),
  }),
  title: css({
    color: theme.colors.text.primary,
    margin: 0,
  }),
  subtitle: css({
    color: theme.colors.text.secondary,
    margin: 0,
    fontSize: theme.typography.bodySmall.fontSize,
  }),
});
