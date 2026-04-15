import { parseHarFile, entriesToRows, computeSummary, formatBytes, formatDuration, getStatusColor } from './harParser';

const sampleHar = JSON.stringify({
  log: {
    version: '1.2',
    creator: { name: 'test', version: '1.0' },
    entries: [
      {
        startedDateTime: '2024-01-01T00:00:00.000Z',
        time: 150,
        request: {
          method: 'GET',
          url: 'https://example.com/api/data?q=test',
          httpVersion: 'HTTP/2.0',
          cookies: [],
          headers: [{ name: 'Accept', value: 'application/json' }],
          queryString: [{ name: 'q', value: 'test' }],
          headersSize: 100,
          bodySize: 0,
        },
        response: {
          status: 200,
          statusText: 'OK',
          httpVersion: 'HTTP/2.0',
          cookies: [],
          headers: [{ name: 'Content-Type', value: 'application/json' }],
          content: { size: 1024, mimeType: 'application/json', text: '{"key":"value"}' },
          redirectURL: '',
          headersSize: 80,
          bodySize: 1024,
        },
        cache: {},
        timings: { blocked: 5, dns: 10, connect: 20, send: 1, wait: 100, receive: 14, ssl: 15 },
      },
      {
        startedDateTime: '2024-01-01T00:00:00.200Z',
        time: 50,
        request: {
          method: 'POST',
          url: 'https://api.example.com/submit',
          httpVersion: 'HTTP/2.0',
          cookies: [],
          headers: [],
          queryString: [],
          postData: { mimeType: 'application/json', text: '{"name":"test"}' },
          headersSize: 120,
          bodySize: 15,
        },
        response: {
          status: 404,
          statusText: 'Not Found',
          httpVersion: 'HTTP/2.0',
          cookies: [],
          headers: [],
          content: { size: 256, mimeType: 'text/html' },
          redirectURL: '',
          headersSize: 60,
          bodySize: -1,
        },
        cache: {},
        timings: { send: 1, wait: 40, receive: 9 },
      },
    ],
  },
});

describe('parseHarFile', () => {
  it('should parse valid HAR content', () => {
    const result = parseHarFile(sampleHar);
    expect(result.log.entries).toHaveLength(2);
    expect(result.log.version).toBe('1.2');
  });

  it('should throw on invalid JSON', () => {
    expect(() => parseHarFile('not json')).toThrow('Invalid JSON');
  });

  it('should throw on missing log property', () => {
    expect(() => parseHarFile('{}')).toThrow('Missing "log" property');
  });

  it('should throw on missing entries array', () => {
    expect(() => parseHarFile('{"log":{}}')).toThrow('Missing "log.entries" array');
  });

  it('should throw on non-object input', () => {
    expect(() => parseHarFile('"string"')).toThrow('Expected a JSON object');
  });
});

describe('entriesToRows', () => {
  it('should convert entries to rows with computed fields', () => {
    const har = parseHarFile(sampleHar);
    const rows = entriesToRows(har.log.entries);

    expect(rows).toHaveLength(2);
    expect(rows[0].method).toBe('GET');
    expect(rows[0].hostname).toBe('example.com');
    expect(rows[0].pathname).toBe('/api/data');
    expect(rows[0].status).toBe(200);
    expect(rows[0].size).toBe(1024);
    expect(rows[0].startOffset).toBe(0);

    expect(rows[1].method).toBe('POST');
    expect(rows[1].hostname).toBe('api.example.com');
    expect(rows[1].status).toBe(404);
    expect(rows[1].size).toBe(256); // falls back to content.size when bodySize is -1
    expect(rows[1].startOffset).toBe(200);
  });

  it('should return empty array for empty entries', () => {
    expect(entriesToRows([])).toEqual([]);
  });
});

describe('computeSummary', () => {
  it('should compute summary statistics', () => {
    const har = parseHarFile(sampleHar);
    const rows = entriesToRows(har.log.entries);
    const summary = computeSummary(rows);

    expect(summary.totalRequests).toBe(2);
    expect(summary.totalSize).toBe(1280);
    expect(summary.methods).toEqual({ GET: 1, POST: 1 });
    expect(summary.statusCodes).toEqual({ '2xx': 1, '4xx': 1 });
    expect(summary.mimeTypes).toEqual({ JSON: 1, HTML: 1 });
    expect(Object.keys(summary.domains)).toEqual(['example.com', 'api.example.com']);
  });
});

describe('formatBytes', () => {
  it('should format 0 bytes', () => {
    expect(formatBytes(0)).toBe('0 B');
  });

  it('should format bytes', () => {
    expect(formatBytes(500)).toBe('500 B');
  });

  it('should format kilobytes', () => {
    expect(formatBytes(1024)).toBe('1.0 KB');
  });

  it('should format megabytes', () => {
    expect(formatBytes(1048576)).toBe('1.0 MB');
  });
});

describe('formatDuration', () => {
  it('should format milliseconds', () => {
    expect(formatDuration(150)).toBe('150 ms');
  });

  it('should format seconds', () => {
    expect(formatDuration(2500)).toBe('2.50 s');
  });

  it('should format minutes', () => {
    expect(formatDuration(90000)).toBe('1.50 min');
  });

  it('should handle negative values', () => {
    expect(formatDuration(-5)).toBe('0 ms');
  });
});

describe('getStatusColor', () => {
  it('should return green for 2xx', () => {
    expect(getStatusColor(200)).toBe('green');
  });

  it('should return blue for 3xx', () => {
    expect(getStatusColor(301)).toBe('blue');
  });

  it('should return orange for 4xx', () => {
    expect(getStatusColor(404)).toBe('orange');
  });

  it('should return red for 5xx', () => {
    expect(getStatusColor(500)).toBe('red');
  });

  it('should return red for 0 status', () => {
    expect(getStatusColor(0)).toBe('red');
  });
});
