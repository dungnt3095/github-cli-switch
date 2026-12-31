import '@xterm/xterm/css/xterm.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { UpdateGate } from './components/update/UpdateGate';
import { I18nProvider } from './i18n/I18nProvider';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <UpdateGate>
        <App />
      </UpdateGate>
    </I18nProvider>
  </StrictMode>,
);
