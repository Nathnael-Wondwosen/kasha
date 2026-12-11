import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fonts are bundled with the site (no Google Fonts request); see src/theme/fonts.js.
import './theme/fonts.js';
import { applyTheme, initPreviewBridge, readCachedTheme } from './theme/themeEngine.js';
import App from './App.jsx';
import './index.css';

// Paint with the last published theme straight away; SiteContext refreshes it from the API.
applyTheme(readCachedTheme());
initPreviewBridge();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
