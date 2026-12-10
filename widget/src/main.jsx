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

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

mountWidget();
