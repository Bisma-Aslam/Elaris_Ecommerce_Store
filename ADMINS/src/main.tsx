
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initAnalytics } from './utils/analytics';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

initAnalytics();

createRoot(rootElement).render(<App />);
  