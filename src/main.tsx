import React from 'react';
import { createRoot } from 'react-dom/client';
import '@ongov/ontario-design-system-component-library-react/theme.css';
import 'mapbox-gl/dist/mapbox-gl.css';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
