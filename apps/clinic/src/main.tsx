import './styles/global.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AuthGate } from './app/AuthGate';
import { ToastProvider } from './components/Toasts';
import { DataProvider } from './data/DataProvider';
import { I18nProvider } from './i18n/I18nProvider';

const root = document.getElementById('root');
if (!root) throw new Error('#root missing');

createRoot(root).render(
  <StrictMode>
    <I18nProvider>
      <DataProvider>
        <ToastProvider>
          <AuthGate />
        </ToastProvider>
      </DataProvider>
    </I18nProvider>
  </StrictMode>,
);
