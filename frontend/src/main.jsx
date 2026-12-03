import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

if (typeof document !== 'undefined') {
  try {
    const savedTheme = localStorage.getItem('safalpath-theme');
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  } catch { /* ignore */ }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);