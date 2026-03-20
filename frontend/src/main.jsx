import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// ─── System theme detection ───────────────────────────────────────────────────
// Run before React mounts so there is zero flash of wrong theme

const applyTheme = (isDark) => {
  if (isDark) {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  } else {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  }
};

// 1. Read the device preference immediately
const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');
applyTheme(darkMQ.matches);

// 2. Watch for changes while the app is open (e.g. user changes OS theme)
darkMQ.addEventListener('change', (e) => applyTheme(e.matches));

// ─── React mount ─────────────────────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);