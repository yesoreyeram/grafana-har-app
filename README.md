# Grafana HAR File Viewer App

A Grafana app plugin for viewing and analyzing HTTP Archive (HAR) files.

## Features

- **Drag & Drop Upload**: Upload HAR files by dragging and dropping or clicking to browse
- **Request Summary**: View total requests, size, time, and domain counts at a glance
- **Breakdown Statistics**: See method, status code, and content type distributions
- **Request Table**: Sortable and filterable table of all HTTP requests
- **Timeline Waterfall**: Visual timeline showing request timing with color-coded phases
- **Request Details**: Click any request to view:
  - General info (URL, method, status, IP, content type)
  - Request and response headers
  - Query parameters
  - Request and response bodies (with JSON formatting)
  - Timing breakdown (blocked, DNS, connect, SSL, send, wait, receive)

## Getting Started

### Prerequisites

- Grafana 10.0 or later
- Node.js 20 or later

### Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the plugin:
   ```bash
   npm run build
   ```

3. For development with watch mode:
   ```bash
   npm run dev
   ```

### Installation

1. Build the plugin using `npm run build`
2. Copy the `dist` folder to your Grafana plugins directory
3. Restart Grafana
4. Enable the plugin in Grafana's plugin configuration

## What is a HAR file?

HAR (HTTP Archive) is a JSON-based format for recording browser network activity. You can export HAR files from:

- **Chrome**: DevTools → Network tab → Export HAR
- **Firefox**: DevTools → Network tab → Save All As HAR
- **Safari**: DevTools → Network tab → Export
- **Edge**: DevTools → Network tab → Export HAR

## License

Apache-2.0