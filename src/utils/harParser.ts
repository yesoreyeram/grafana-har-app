import { HarFile, HarEntry, HarEntryRow, HarSummaryData } from '../types';

/**
 * Parse a HAR JSON string into a typed HarFile object.
 * Throws an error if the input is not valid JSON or not a valid HAR file.
 */
export function parseHarFile(content: string): HarFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Invalid JSON: The file does not contain valid JSON content.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Invalid HAR file: Expected a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;
  if (!obj.log || typeof obj.log !== 'object') {
    throw new Error('Invalid HAR file: Missing "log" property.');
  }

  const log = obj.log as Record<string, unknown>;
  if (!Array.isArray(log.entries)) {
    throw new Error('Invalid HAR file: Missing "log.entries" array.');
  }

  return parsed as HarFile;
}

/**
 * Extract the hostname from a URL string.
 */
function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/**
 * Extract the pathname from a URL string.
 */
function getPathname(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

/**
 * Compute the response size from a HAR entry. Uses bodySize if positive,
 * otherwise falls back to content.size.
 */
function getResponseSize(entry: HarEntry): number {
  if (entry.response.bodySize > 0) {
    return entry.response.bodySize;
  }
  return Math.max(0, entry.response.content.size || 0);
}

/**
 * Convert HAR entries to display rows with computed fields.
 */
export function entriesToRows(entries: HarEntry[]): HarEntryRow[] {
  if (entries.length === 0) {
    return [];
  }

  const firstStart = new Date(entries[0].startedDateTime).getTime();

  return entries.map((entry, index) => {
    const startTime = new Date(entry.startedDateTime).getTime();
    return {
      index,
      method: entry.request.method,
      url: entry.request.url,
      hostname: getHostname(entry.request.url),
      pathname: getPathname(entry.request.url),
      status: entry.response.status,
      statusText: entry.response.statusText,
      mimeType: entry.response.content.mimeType || '',
      size: getResponseSize(entry),
      time: entry.time,
      startedDateTime: entry.startedDateTime,
      startOffset: startTime - firstStart,
      timings: entry.timings,
      entry,
    };
  });
}

/**
 * Compute summary statistics from HAR entry rows.
 */
export function computeSummary(rows: HarEntryRow[]): HarSummaryData {
  const summary: HarSummaryData = {
    totalRequests: rows.length,
    totalSize: 0,
    totalTime: 0,
    methods: {},
    statusCodes: {},
    mimeTypes: {},
    domains: {},
  };

  for (const row of rows) {
    summary.totalSize += row.size;
    summary.totalTime = Math.max(summary.totalTime, row.startOffset + row.time);

    summary.methods[row.method] = (summary.methods[row.method] || 0) + 1;

    const statusGroup = `${Math.floor(row.status / 100)}xx`;
    summary.statusCodes[statusGroup] = (summary.statusCodes[statusGroup] || 0) + 1;

    const mimeCategory = categorizeMimeType(row.mimeType);
    summary.mimeTypes[mimeCategory] = (summary.mimeTypes[mimeCategory] || 0) + 1;

    summary.domains[row.hostname] = (summary.domains[row.hostname] || 0) + 1;
  }

  return summary;
}

/**
 * Categorize a MIME type into a human-readable category.
 */
function categorizeMimeType(mimeType: string): string {
  if (!mimeType) {
    return 'Other';
  }
  const lower = mimeType.toLowerCase();
  if (lower.includes('html')) {
    return 'HTML';
  }
  if (lower.includes('javascript') || lower.includes('ecmascript')) {
    return 'JavaScript';
  }
  if (lower.includes('css')) {
    return 'CSS';
  }
  if (lower.includes('json')) {
    return 'JSON';
  }
  if (lower.includes('xml')) {
    return 'XML';
  }
  if (lower.includes('image')) {
    return 'Image';
  }
  if (lower.includes('font') || lower.includes('woff') || lower.includes('ttf')) {
    return 'Font';
  }
  if (lower.includes('video') || lower.includes('audio')) {
    return 'Media';
  }
  return 'Other';
}

/**
 * Format bytes to a human-readable string.
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Format milliseconds to a human-readable string.
 */
export function formatDuration(ms: number): string {
  if (ms < 0) {
    return '0 ms';
  }
  if (ms < 1000) {
    return `${Math.round(ms)} ms`;
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)} s`;
  }
  return `${(ms / 60000).toFixed(2)} min`;
}

/**
 * Get a status color based on the HTTP status code.
 */
export function getStatusColor(status: number): string {
  if (status === 0) {
    return 'red';
  }
  if (status < 300) {
    return 'green';
  }
  if (status < 400) {
    return 'blue';
  }
  if (status < 500) {
    return 'orange';
  }
  return 'red';
}
