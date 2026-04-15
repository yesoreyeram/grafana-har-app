import { AppPlugin } from '@grafana/data';
import { HarViewerPage } from './pages/HarViewerPage';

export const plugin = new AppPlugin().addPage({
  title: 'HAR Viewer',
  icon: 'file-alt',
  body: HarViewerPage,
  id: 'har-viewer',
});
