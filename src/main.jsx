import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import { settleAddress } from './lib/route.js';

import './styles/base.css';
import './styles/header.css';
import './styles/navigation.css';
import './styles/section.css';
import './styles/panel.css';
import './styles/card.css';
import './styles/registry.css';

// A bare address such as / becomes /en/ before the first render.
settleAddress();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
