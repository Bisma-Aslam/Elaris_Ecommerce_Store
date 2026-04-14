import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initAnalytics } from './utils/analytics';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element not found');
}

initAnalytics();

if (container.hasChildNodes()) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}
