import 'katex/dist/katex.min.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Automatically reload once if a stale cached HTML tab requests an old Vite chunk after redeploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const key = 'potential-atlas-chunk-reloaded';
  try {
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
