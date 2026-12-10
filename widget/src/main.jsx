import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

function mountWidget() {
  let rootElement = document.getElementById('jk-chatbot-root');
  if (!rootElement) {
    rootElement = document.createElement('div');
    rootElement.id = 'jk-chatbot-root';
    document.body.appendChild(rootElement);
  }

  if (rootElement.dataset.jkMounted === 'true') {
    return;
  }
  rootElement.dataset.jkMounted = 'true';

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountWidget, { once: true });
} else {
  mountWidget();
}
